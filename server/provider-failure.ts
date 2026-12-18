import type { TurnEvent } from "./adapter";

const FAILURE = /\b(?:HTTP(?:\s+status)?\s*[:=]?\s*(?:40[12389]|429|5\d\d)|(?:API Error|status code|unexpected status)\s*:?\s*(?:40[12389]|429|5\d\d)|insufficient[_ ](?:quota|balance|credits)|quota[_ ]exceeded|balance.*(?:exhausted|insufficient)|credit balance.*(?:low|zero)|rate[_ ]limit|too many requests|usage[_ ]limit|out of (?:credits|quota)|service unavailable|no available channel|model_not_found|authentication_error|invalid[_ ]api[_ ]key|unauthorized|forbidden|overloaded|timed?\s*out|timeout|fetch failed|network error|connection (?:error|refused|reset)|ECONN\w+|ETIMEDOUT|ENOTFOUND|EAI_AGAIN|upstream.*(?:error|failed|unavailable))\b/i;

/** Only provider failures count; tool outputs and ordinary assistant prose never trigger a fork. */
export function providerFailure(turn: TurnEvent): boolean {
  if (turn.outcome.kind === "canceled") return false;
  if (turn.outcome.kind === "failed" && FAILURE.test(turn.outcome.error.message)) return true;
  if (turn.turnId === null) return false;
  for (const row of turn.timeline) {
    if (row.type === "error" && FAILURE.test(row.message)) return true;
    if (row.type === "assistant_message" && /^(?:API Error:|\[System Error\])/i.test(row.text.trim()) && FAILURE.test(row.text)) return true;
  }
  return false;
}
