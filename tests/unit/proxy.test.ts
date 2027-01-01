import { configureSync, resetSync } from "@logtape/logtape";
import { createLogRecorder } from "@logtape/testing/recorder";
import { NextRequest } from "next/server";

// --- Mocks ---

const mocks = vi.hoisted(() => ({
  nextResponseNext: vi.fn(),
  nextResponseRedirect: vi.fn()
}));

let middlewareCallback: (auth: ReturnType<typeof createMockAuth>, request: NextRequest) => Promise<unknown>;

vi.mock("@clerk/nextjs/server", () => ({
  clerkMiddleware: vi.fn((callback: typeof middlewareCallback) => {
    middlewareCallback = callback;
    return callback;
  }),
  createRouteMatcher: vi.fn((patterns: string[]) => {
    return (request: NextRequest) => {
      const url = new URL(request.url);
      return patterns.some((p) => {
        const regex = new RegExp("^" + p.replace("(.*)", ".*") + "$");
        return regex.test(url.pathname);
      });
    };
  })
}));

vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  NextResponse: {
    next: mocks.nextResponseNext,
    redirect: mocks.nextResponseRedirect
  }
}));

// --- Helpers ---

function createMockRequest(path: string): NextRequest {
  return new NextRequest(`http://localhost:3000${path}`, { headers: { "user-agent": "test-agent" } });
}

interface MockAuthOptions {
  sessionClaims?: CustomJwtSessionClaims | null;
  userId?: string | null;
}

function createMockAuth({ userId = null, sessionClaims = null }: MockAuthOptions = {}) {
  const authFn = vi.fn(async () => ({ sessionClaims, userId })) as ReturnType<typeof vi.fn> & {
    protect: ReturnType<typeof vi.fn>;
  };
  authFn.protect = vi.fn(async () => undefined);
  return authFn;
}

function createMockResponse() {
  const headers = new Map<string, string>();
  return {
    headers: {
      get: (key: string) => headers.get(key),
      set: vi.fn((key: string, value: string) => headers.set(key, value))
    },
    status: 200
  };
}

// --- Import proxy to trigger clerkMiddleware capture ---

beforeAll(async () => {
  await import("~/proxy");
});

// --- Tests ---

describe("proxy middleware", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(crypto, "randomUUID").mockReturnValue(
      "test-request-id" as `${string}-${string}-${string}-${string}-${string}`
    );

    const mockResponse = createMockResponse();
    mocks.nextResponseNext.mockReturnValue(mockResponse);
    mocks.nextResponseRedirect.mockReturnValue({ status: 302 });
  });

  describe("/account-issue page", () => {
    test("redirects unauthenticated user to /sign-in", async () => {
      const request = createMockRequest("/account-issue");
      const auth = createMockAuth({ userId: null });

      await middlewareCallback(auth, request);

      expect(mocks.nextResponseRedirect).toHaveBeenCalledWith(new URL("/sign-in", request.url));
    });

    test("redirects user with roles to /", async () => {
      const request = createMockRequest("/account-issue");
      const auth = createMockAuth({
        sessionClaims: { metadata: { roles: ["CONTRACTOR"] } },
        userId: "user-1"
      });

      await middlewareCallback(auth, request);

      expect(mocks.nextResponseRedirect).toHaveBeenCalledWith(new URL("/", request.url));
    });

    test("allows access for user without metadata", async () => {
      const request = createMockRequest("/account-issue");
      const auth = createMockAuth({
        sessionClaims: { metadata: undefined },
        userId: "user-1"
      });

      await middlewareCallback(auth, request);

      expect(mocks.nextResponseNext).toHaveBeenCalled();
      expect(mocks.nextResponseRedirect).not.toHaveBeenCalled();
    });

    test("allows access for user with empty roles array", async () => {
      const request = createMockRequest("/account-issue");
      const auth = createMockAuth({
        sessionClaims: { metadata: { roles: [] } },
        userId: "user-1"
      });

      await middlewareCallback(auth, request);

      expect(mocks.nextResponseNext).toHaveBeenCalled();
      expect(mocks.nextResponseRedirect).not.toHaveBeenCalled();
    });
  });

  describe("protected routes (e.g. /dashboard)", () => {
    test("calls auth.protect() for unauthenticated user", async () => {
      const request = createMockRequest("/dashboard");
      const auth = createMockAuth({ userId: null });

      await middlewareCallback(auth, request);

      expect(auth.protect).toHaveBeenCalled();
    });

    test("redirects authenticated user without roles to /account-issue", async () => {
      const request = createMockRequest("/dashboard");
      const auth = createMockAuth({
        sessionClaims: { metadata: { roles: [] } },
        userId: "user-1"
      });

      await middlewareCallback(auth, request);

      expect(auth.protect).toHaveBeenCalled();
      expect(mocks.nextResponseRedirect).toHaveBeenCalledWith(new URL("/account-issue", request.url));
    });

    test("allows authenticated user with roles", async () => {
      const request = createMockRequest("/dashboard");
      const auth = createMockAuth({
        sessionClaims: { metadata: { roles: ["CONTRACTOR"] } },
        userId: "user-1"
      });

      await middlewareCallback(auth, request);

      expect(auth.protect).toHaveBeenCalled();
      expect(mocks.nextResponseNext).toHaveBeenCalled();
      expect(mocks.nextResponseRedirect).not.toHaveBeenCalled();
    });
  });

  describe("public non-auth routes (e.g. /pricing)", () => {
    test("allows unauthenticated user", async () => {
      const request = createMockRequest("/pricing");
      const auth = createMockAuth({ userId: null });

      await middlewareCallback(auth, request);

      expect(auth.protect).not.toHaveBeenCalled();
      expect(mocks.nextResponseNext).toHaveBeenCalled();
      expect(mocks.nextResponseRedirect).not.toHaveBeenCalled();
    });

    test("redirects authenticated user without roles to /account-issue", async () => {
      const request = createMockRequest("/pricing");
      const auth = createMockAuth({
        sessionClaims: { metadata: { roles: [] } },
        userId: "user-1"
      });

      await middlewareCallback(auth, request);

      expect(mocks.nextResponseRedirect).toHaveBeenCalledWith(new URL("/account-issue", request.url));
    });

    test("allows authenticated user with roles", async () => {
      const request = createMockRequest("/pricing");
      const auth = createMockAuth({
        sessionClaims: { metadata: { roles: ["CONTRACTOR"] } },
        userId: "user-1"
      });

      await middlewareCallback(auth, request);

      expect(mocks.nextResponseNext).toHaveBeenCalled();
      expect(mocks.nextResponseRedirect).not.toHaveBeenCalled();
    });
  });

  describe("auth flow routes (/sign-in, /sign-up)", () => {
    test("does NOT redirect user without roles on /sign-in", async () => {
      const request = createMockRequest("/sign-in");
      const auth = createMockAuth({
        sessionClaims: { metadata: { roles: [] } },
        userId: "user-1"
      });

      await middlewareCallback(auth, request);

      expect(mocks.nextResponseNext).toHaveBeenCalled();
      expect(mocks.nextResponseRedirect).not.toHaveBeenCalled();
    });

    test("does NOT redirect user without roles on /sign-up", async () => {
      const request = createMockRequest("/sign-up");
      const auth = createMockAuth({
        sessionClaims: { metadata: { roles: [] } },
        userId: "user-1"
      });

      await middlewareCallback(auth, request);

      expect(mocks.nextResponseNext).toHaveBeenCalled();
      expect(mocks.nextResponseRedirect).not.toHaveBeenCalled();
    });
  });

  describe("response headers", () => {
    test("sets X-Request-ID header on successful response", async () => {
      const request = createMockRequest("/pricing");
      const auth = createMockAuth({
        sessionClaims: { metadata: { roles: ["CONTRACTOR"] } },
        userId: "user-1"
      });

      const mockResponse = createMockResponse();
      mocks.nextResponseNext.mockReturnValue(mockResponse);

      await middlewareCallback(auth, request);

      expect(mockResponse.headers.set).toHaveBeenCalledWith("X-Request-ID", "test-request-id");
    });
  });

  describe("forwarded request id", () => {
    test.each(["/status/abc", "/account-issue"])("forwards X-Request-ID to the handlers on %s", async (path) => {
      const auth = createMockAuth({ sessionClaims: { metadata: { roles: [] } }, userId: "user-1" });
      const request = createMockRequest(path);

      await middlewareCallback(auth, request);

      const init = mocks.nextResponseNext.mock.calls[0]?.[0] as { request: { headers: Headers } };
      expect(init.request.headers.get("x-request-id")).toBe("test-request-id");
    });
  });

  describe("incoming request log", () => {
    const recorder = createLogRecorder();

    beforeEach(() => {
      recorder.clear();
      configureSync({
        loggers: [
          { category: "app", sinks: ["recorder"] },
          { category: ["logtape", "meta"], sinks: [] }
        ],
        reset: true,
        sinks: { recorder: recorder.sink }
      });
    });

    afterEach(() => {
      resetSync();
    });

    test("logs the id, method, path and userAgent without the query string", async () => {
      await middlewareCallback(createMockAuth(), createMockRequest("/pricing?email=s3cr3t"));

      expect(recorder.records[0]?.properties).toEqual({
        method: "GET",
        path: "/pricing",
        requestId: "test-request-id",
        userAgent: "test-agent"
      });
      expect(JSON.stringify(recorder.records)).not.toContain("s3cr3t");
    });

    test("masks the public token of a guest status link", async () => {
      await middlewareCallback(createMockAuth(), createMockRequest("/status/s3cr3t"));

      expect(recorder.records[0]?.properties.path).toBe("/status/[token]");
      expect(JSON.stringify(recorder.records)).not.toContain("s3cr3t");
    });
  });
});
