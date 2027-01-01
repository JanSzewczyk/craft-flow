const mocks = vi.hoisted(() => ({
  clerkClient: vi.fn(),
  getProjectByPublicToken: vi.fn(),
  linkClientsByEmail: vi.fn(),
  setUserMetadata: vi.fn(),
  updateClient: vi.fn()
}));

vi.mock("@clerk/nextjs/server", () => ({ clerkClient: mocks.clerkClient }));
vi.mock("../api/set-user-metadata", () => ({ setUserMetadata: mocks.setUserMetadata }));
vi.mock("~/features/projects/server/db/queries", () => ({
  getProjectByPublicToken: mocks.getProjectByPublicToken
}));
vi.mock("~/features/crm/server/db/mutations", () => ({
  linkClientsByEmail: mocks.linkClientsByEmail,
  updateClient: mocks.updateClient
}));

import { ClerkServiceError } from "~/lib/clerk/errors";
import { SupabaseServiceError } from "~/lib/supabase/errors";

import { completeClientSignUp } from "./complete-client-sign-up";

const USER_ID = "user-client-1";
const PRIMARY_EMAIL = "client@example.com";

function makeClerkClient(email: string | null = PRIMARY_EMAIL) {
  return {
    users: {
      getUser: vi.fn().mockResolvedValue({
        primaryEmailAddress: email ? { emailAddress: email } : null
      })
    }
  };
}

beforeEach(() => {
  vi.resetAllMocks();
  mocks.clerkClient.mockResolvedValue(makeClerkClient());
  mocks.setUserMetadata.mockResolvedValue([null, undefined]);
  mocks.linkClientsByEmail.mockResolvedValue([null, undefined]);
  mocks.updateClient.mockResolvedValue([null, undefined]);
});

describe("completeClientSignUp", () => {
  describe("validation", () => {
    test("returns error when userId is empty string", async () => {
      const result = await completeClientSignUp({ inviteToken: null, userId: "" });
      expect(result).toEqual({ error: "Nieprawidłowy identyfikator użytkownika.", success: false });
      expect(mocks.clerkClient).not.toHaveBeenCalled();
    });
  });

  describe("missing primary email", () => {
    test("returns error when user has no primary email address", async () => {
      mocks.clerkClient.mockResolvedValue(makeClerkClient(null));
      const result = await completeClientSignUp({ inviteToken: null, userId: USER_ID });
      expect(result).toEqual({
        error: "Nie udało się dokończyć rejestracji. Brak adresu e-mail.",
        success: false
      });
      expect(mocks.setUserMetadata).not.toHaveBeenCalled();
    });
  });

  describe("setUserMetadata failure", () => {
    test("returns error when setting CLIENT role fails", async () => {
      mocks.setUserMetadata.mockResolvedValue([ClerkServiceError.unknown(), null]);
      const result = await completeClientSignUp({ inviteToken: null, userId: USER_ID });
      expect(result).toEqual({
        error: "Nie udało się dokończyć rejestracji. Spróbuj ponownie później.",
        success: false
      });
    });

    test("does not proceed to link clients when setUserMetadata fails", async () => {
      mocks.setUserMetadata.mockResolvedValue([ClerkServiceError.unknown(), null]);
      await completeClientSignUp({ inviteToken: null, userId: USER_ID });
      expect(mocks.linkClientsByEmail).not.toHaveBeenCalled();
    });
  });

  describe("without invite token", () => {
    test("returns success when inviteToken is null", async () => {
      const result = await completeClientSignUp({ inviteToken: null, userId: USER_ID });
      expect(result).toEqual({ data: true, success: true });
    });

    test("does not attempt to resolve project when inviteToken is null", async () => {
      await completeClientSignUp({ inviteToken: null, userId: USER_ID });
      expect(mocks.getProjectByPublicToken).not.toHaveBeenCalled();
      expect(mocks.updateClient).not.toHaveBeenCalled();
    });

    test("calls setUserMetadata with CLIENT role", async () => {
      await completeClientSignUp({ inviteToken: null, userId: USER_ID });
      expect(mocks.setUserMetadata).toHaveBeenCalledWith(USER_ID, { roles: ["CLIENT"] });
    });

    test("calls linkClientsByEmail with email and userId", async () => {
      await completeClientSignUp({ inviteToken: null, userId: USER_ID });
      expect(mocks.linkClientsByEmail).toHaveBeenCalledWith({
        clerkUserId: USER_ID,
        email: PRIMARY_EMAIL
      });
    });

    test("still returns success when linkClientsByEmail fails", async () => {
      mocks.linkClientsByEmail.mockResolvedValue([SupabaseServiceError.unknown(), null]);
      const result = await completeClientSignUp({ inviteToken: null, userId: USER_ID });
      expect(result).toEqual({ data: true, success: true });
    });
  });

  describe("with valid invite token — project found", () => {
    const TOKEN = "invite-token-abc";
    const CLIENT_ID = "client-42";

    beforeEach(() => {
      mocks.getProjectByPublicToken.mockResolvedValue([null, { clientId: CLIENT_ID, id: "proj-1" }]);
    });

    test("returns success", async () => {
      const result = await completeClientSignUp({ inviteToken: TOKEN, userId: USER_ID });
      expect(result).toEqual({ data: true, success: true });
    });

    test("calls getProjectByPublicToken with the token", async () => {
      await completeClientSignUp({ inviteToken: TOKEN, userId: USER_ID });
      expect(mocks.getProjectByPublicToken).toHaveBeenCalledWith({ token: TOKEN });
    });

    test("calls updateClient with clientId from project", async () => {
      await completeClientSignUp({ inviteToken: TOKEN, userId: USER_ID });
      expect(mocks.updateClient).toHaveBeenCalledWith({
        data: { clerkUserId: USER_ID, email: PRIMARY_EMAIL },
        id: CLIENT_ID
      });
    });

    test("still calls linkClientsByEmail after updateClient", async () => {
      await completeClientSignUp({ inviteToken: TOKEN, userId: USER_ID });
      expect(mocks.linkClientsByEmail).toHaveBeenCalledWith({
        clerkUserId: USER_ID,
        email: PRIMARY_EMAIL
      });
    });

    test("still returns success when updateClient fails — falls back to email linking", async () => {
      mocks.updateClient.mockResolvedValue([SupabaseServiceError.unknown(), null]);
      const result = await completeClientSignUp({ inviteToken: TOKEN, userId: USER_ID });
      expect(result).toEqual({ data: true, success: true });
      expect(mocks.linkClientsByEmail).toHaveBeenCalled();
    });
  });

  describe("with invalid invite token — project not found", () => {
    const TOKEN = "bad-token";

    beforeEach(() => {
      mocks.getProjectByPublicToken.mockResolvedValue([SupabaseServiceError.notFound("Project"), null]);
    });

    test("returns success despite token resolution failure", async () => {
      const result = await completeClientSignUp({ inviteToken: TOKEN, userId: USER_ID });
      expect(result).toEqual({ data: true, success: true });
    });

    test("does not call updateClient when project is not found", async () => {
      await completeClientSignUp({ inviteToken: TOKEN, userId: USER_ID });
      expect(mocks.updateClient).not.toHaveBeenCalled();
    });

    test("still calls linkClientsByEmail as fallback", async () => {
      await completeClientSignUp({ inviteToken: TOKEN, userId: USER_ID });
      expect(mocks.linkClientsByEmail).toHaveBeenCalledWith({
        clerkUserId: USER_ID,
        email: PRIMARY_EMAIL
      });
    });
  });
});
