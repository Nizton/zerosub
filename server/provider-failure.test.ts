import { describe, expect, it } from "vitest";
import { providerFailure } from "./provider-failure";
import type { AgentTimelineItem } from "./adapter";

describe("external API failures", () => {
  it.each(["API Error: 402 insufficient balance", "HTTP 429 Too many requests", "unexpected status 503 Service Unavailable", "fetch failed", "connect ETIMEDOUT", "No available channel for model", "API Error: 401 invalid_api_key"])("recognizes %s", (message) => {
    expect(providerFailure({ outcome: { kind: "failed", error: { message } }, timeline: [] })).toBe(true);
  });
  it("recognizes Claude's synthetic completed API error", () => {
    expect(providerFailure({ outcome: { kind: "completed" }, timeline: [{ type: "assistant_message", text: "API Error: 503 upstream unavailable" }] })).toBe(true);
  });
  it.each(["npm test failed", "TypeScript compilation failed", "Tests expected HTTP 503 but got 200"])("keeps project failures on the same agent: %s", (text) => {
    expect(providerFailure({ outcome: { kind: "completed" }, timeline: [{ type: "assistant_message", text }] })).toBe(false);
  });
  it("ignores tool output and canceled turns", () => {
    const timeline = [{ type: "tool_call", name: "Bash", status: "failed", detail: { type: "plain_text", text: "HTTP 503" } }] as AgentTimelineItem[];
    expect(providerFailure({ outcome: { kind: "completed" }, timeline })).toBe(false);
    expect(providerFailure({ outcome: { kind: "canceled", reason: "user" }, timeline: [{ type: "error", message: "API Error: 503" }] })).toBe(false);
  });
});
