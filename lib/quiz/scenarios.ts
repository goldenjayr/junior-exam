import type { QuizQuestion } from "./types.ts";

/** Case-study briefs shared by several consecutive questions (`scenario: "<key>"`). Invented, generic. */
export const scenarios: Record<string, { title: string; body: string }> = {
  "ticket-onsale": {
    title: "Concert on-sale",
    body:
      "A ticket site sells 50,000 seats for one concert. Sales open at 10:00, and about 2 million " +
      "people are expected in the first 10 minutes. A buyer who picks a seat holds it for 10 minutes " +
      "to pay, and unpaid seats go back on sale. Each seat may be sold only once, and the rest of " +
      "the site (search, accounts) must stay up.",
  },
  "webhook-delivery": {
    title: "Webhook delivery service",
    body:
      "When something happens (order paid, user invited), a SaaS product sends a webhook: an HTTPS " +
      "POST to a URL the customer registered. It sends about 50 million a day to thousands of " +
      "customers, and the daily peak is about 5× the average. Some customer endpoints answer in " +
      "50\u00a0ms, some take 20\u00a0seconds, and some are down for hours.",
  },
};

/** "part k of n" among the questions in this session; null unless the session has 2+ parts. */
export function scenarioPart(q: QuizQuestion, session: QuizQuestion[]): { k: number; n: number } | null {
  if (!q.scenario) return null;
  const ids = session.filter((x) => x.scenario === q.scenario).map((x) => x.id);
  return ids.length > 1 ? { k: ids.indexOf(q.id) + 1, n: ids.length } : null;
}
