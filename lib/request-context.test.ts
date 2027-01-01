import { AsyncLocalStorage } from "node:async_hooks";

import { configureSync, getLogger, resetSync } from "@logtape/logtape";
import { createLogRecorder } from "@logtape/testing/recorder";
import { withRequestContext } from "~/lib/request-context";

const mocks = vi.hoisted(() => ({ headers: vi.fn() }));

vi.mock("next/headers", () => ({ headers: mocks.headers }));
vi.unmock("~/lib/request-context");

const recorder = createLogRecorder();

describe("withRequestContext", () => {
  beforeEach(() => {
    recorder.clear();
    configureSync({
      contextLocalStorage: new AsyncLocalStorage<Record<string, unknown>>(),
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

  test("puts the forwarded request id on lines written inside, and returns the result", async () => {
    mocks.headers.mockResolvedValue(new Headers({ "x-request-id": "r1" }));

    const result = await withRequestContext(async () => {
      await Promise.resolve();
      getLogger(["app", "projects", "db"]).info("Project loaded");
      return "done";
    });

    expect(result).toBe("done");
    expect(recorder.records[0]?.properties).toEqual({ requestId: "r1" });
  });
});
