import { describe, expect, it } from "vitest";
import { formatSession } from "./session-counter";

describe("session counter", () => {
  it("formats seconds as a zero-padded hh:mm:ss tape counter", () => {
    expect(formatSession(0)).toBe("00:00:00");
    expect(formatSession(59)).toBe("00:00:59");
    expect(formatSession(3725)).toBe("01:02:05");
    expect(formatSession(36000)).toBe("10:00:00");
  });
});
