import { describe, expect, it } from "vitest";
import { monitoringOptions } from "@/lib/monitoring";

const DSN = "https://key@example.ingest.sentry.io/1";

describe("monitoringOptions", () => {
  it("is disabled without a DSN", () => {
    expect(monitoringOptions(undefined).enabled).toBe(false);
    expect(monitoringOptions("").enabled).toBe(false);
  });

  it("is enabled with a DSN", () => {
    expect(monitoringOptions(DSN)).toMatchObject({ dsn: DSN, enabled: true });
  });

  it("labels reports with the environment, development by default", () => {
    expect(monitoringOptions(DSN, "preview").environment).toBe("preview");
    expect(monitoringOptions(DSN, undefined).environment).toBe("development");
  });

  it("collects no personal or request data", () => {
    expect(monitoringOptions(DSN).dataCollection).toMatchObject({
      userInfo: false,
      cookies: false,
      httpHeaders: false,
      httpBodies: [],
      urlQueryParams: false,
      stackFrameVariables: false,
      databaseQueryData: false,
    });
  });

  it("removes the user and keeps the error and stack trace", () => {
    const exception = {
      values: [
        { type: "Error", value: "boom", stacktrace: { frames: [{ lineno: 1 }] } },
      ],
    };

    const sent = monitoringOptions(DSN).beforeSend({
      type: undefined,
      user: { email: "a@example.com", ip_address: "203.0.113.1" },
      exception,
    });

    expect(sent).not.toHaveProperty("user");
    expect(sent.exception).toEqual(exception);
  });

  it("does not turn on tracing or replay", () => {
    const options = monitoringOptions(DSN);

    expect(options).not.toHaveProperty("tracesSampleRate");
    expect(options).not.toHaveProperty("replaysSessionSampleRate");
  });
});

describe("monitoringOptions release", () => {
  it("carries the build version as the release", () => {
    expect(monitoringOptions(DSN, "production", "0.2.15").release).toBe("0.2.15");
  });

  it("leaves the release out for a local build", () => {
    expect(monitoringOptions(DSN, "development", "").release).toBeUndefined();
  });
});
