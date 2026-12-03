import type { QuizQuestion } from "./types.ts";

/** Case-study briefs shared by several consecutive questions (`scenario: "<key>"`). Invented, generic. */
export const scenarios: Record<string, { title: string; body: string }> = {
  "ticket-onsale": {
    title: "Concert on-sale",
    body:
      "A ticketing site sells 50,000 seats for one concert. Sales open at 10:00 and about 2 million " +
      "people are expected in the first 10 minutes. Every seat may be sold only once. A buyer gets " +
      "10 minutes to pay after choosing seats; unpaid seats go back on sale. The rest of the site " +
      "(search, other events, accounts) must stay up.",
  },
  "webhook-delivery": {
    title: "Webhook delivery service",
    body:
      "A SaaS product notifies customers' servers about events (order paid, user invited) by " +
      "sending an HTTPS POST to a URL each customer registers. Volume is 50 million events a day, " +
      "with a daily peak about 5× the average. Thousands of customers receive webhooks; some " +
      "endpoints answer in 50\u00a0ms, some take 20\u00a0seconds, and some are down for hours.",
  },
};

/** "part k of n" among the questions in this session; null unless the session has 2+ parts. */
export function scenarioPart(q: QuizQuestion, session: QuizQuestion[]): { k: number; n: number } | null {
  if (!q.scenario) return null;
  const ids = session.filter((x) => x.scenario === q.scenario).map((x) => x.id);
  return ids.length > 1 ? { k: ids.indexOf(q.id) + 1, n: ids.length } : null;
}
