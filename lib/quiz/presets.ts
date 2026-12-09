export const presetCategories = [
  "System design & platform",
  "Senior engineering",
  "Web security & auth",
  "JavaScript & TypeScript",
  "Frontend",
  "Backend & data",
  "AI & agents",
  "Mixed screens",
] as const;

export type PresetCategory = (typeof presetCategories)[number];

export type QuizPreset = {
  name: string;
  category: PresetCategory;
  description: string;
  ids: number[];
  suggestedMinutes?: number;
};

export const quizPresets: QuizPreset[] = [
  {
    name: "Senior Software Engineer",
    category: "Senior engineering",
    description:
      "Judgment across the stack, not system design: testing, security, incidents, concurrency, performance, code review, plus language and framework depth.",
    ids: [487, 488, 491, 492, 494, 495, 496, 499, 501, 504, 505, 507, 508, 509, 510, 512, 306, 52, 112, 115, 229, 251, 359, 409],
    suggestedMinutes: 40,
  },
  {
    name: "Senior Engineering Practice",
    category: "Senior engineering",
    description:
      "All 28 practice questions: tests that can fail, authorization and secrets, webhooks, incidents and postmortems, races, leaks, deploy safety, design docs, tech debt.",
    ids: [487, 488, 489, 490, 491, 492, 493, 494, 495, 496, 497, 498, 499, 500, 501, 502, 503, 504, 505, 506, 507, 508, 509, 510, 511, 512, 513, 514],
    suggestedMinutes: 45,
  },
  {
    name: "Web Security Basics",
    category: "Web security & auth",
    description:
      "XSS and escaping, CSRF and SameSite cookies, what CORS does and doesn't do, CSP, cookie flags, clickjacking, open redirects.",
    ids: [563, 564, 565, 566, 567, 568, 569, 570, 571, 572, 573, 574],
    suggestedMinutes: 20,
  },
  {
    name: "Sign-in & Auth Flows",
    category: "Web security & auth",
    description:
      "Authentication vs authorization, password storage, sessions vs JWTs, OAuth and OIDC with PKCE, refresh tokens, safe resets, brute force, MFA and passkeys.",
    ids: [575, 576, 577, 578, 579, 580, 581, 582, 583, 584, 585, 586],
    suggestedMinutes: 20,
  },
  {
    name: "Cloud Security",
    category: "Web security & auth",
    description:
      "The security half of Cloud Fundamentals: least-privilege IAM, private buckets and signed URLs, encryption at rest, secrets, short-lived CI credentials, SSRF, open database ports and leaked keys.",
    ids: [658, 659, 660, 661, 662, 663, 664, 666, 667],
    suggestedMinutes: 15,
  },
  {
    name: "Quick JS Screen",
    category: "JavaScript & TypeScript",
    description:
      "Core JavaScript fundamentals for a short junior phone/screen: types, arrays, equality, async basics.",
    ids: [1, 2, 6, 9, 12, 17, 19, 23, 24, 4, 26, 29],
    suggestedMinutes: 12,
  },
  {
    name: "JS Logic Trace",
    category: "JavaScript & TypeScript",
    description:
      "Junior–mid code-tracing: closures, this, references, TDZ, mutation, and event-loop order.",
    ids: [301, 302, 303, 304, 305, 306, 307, 308, 309, 310],
    suggestedMinutes: 15,
  },
  {
    name: "JS Event Loop",
    category: "JavaScript & TypeScript",
    description:
      "Microtask vs macrotask ordering: sync, Promises, queueMicrotask, and nested setTimeout.",
    ids: [303, 306, 308, 311, 312, 313],
    suggestedMinutes: 12,
  },
  {
    name: "JS Hotspots",
    category: "JavaScript & TypeScript",
    description:
      "Click the buggy line: const reassign, TDZ, null access, freeze, bad calls, await, and iterables.",
    ids: [304, 307, 309, 314, 315, 316, 317, 318],
    suggestedMinutes: 12,
  },
  {
    name: "TypeScript Essentials",
    category: "JavaScript & TypeScript",
    description:
      "Static typing, unions, utilities, narrowing, and common junior TS interview topics.",
    ids: [31, 32, 33, 34, 36, 38, 39, 42, 47, 49, 51, 55, 56, 57, 59],
    suggestedMinutes: 15,
  },
  {
    name: "TS Deep Dive",
    category: "JavaScript & TypeScript",
    description:
      "Diverse TS practice: hotspots, Pick/Omit, narrowing snippets, unknown handling, never/Record, and utilities.",
    ids: [319, 320, 321, 322, 323, 324, 325, 326, 327, 328, 329, 330],
    suggestedMinutes: 15,
  },
  {
    name: "React Essentials",
    category: "Frontend",
    description:
      "Hooks, lists, effects, immutability, and common junior React pitfalls.",
    ids: [91, 92, 93, 94, 95, 96, 99, 102, 107, 108, 111, 115, 116, 119],
    suggestedMinutes: 15,
  },
  {
    name: "Tailwind Sprint",
    category: "Frontend",
    description:
      "Utility-first layout, spacing, responsive prefixes, and variants.",
    ids: [61, 62, 63, 64, 66, 69, 72, 73, 77, 78, 79, 85],
    suggestedMinutes: 12,
  },
  {
    name: "CSS Fundamentals",
    category: "Frontend",
    description:
      "Box model, cascade, flex/grid, selectors, and responsive basics for juniors.",
    ids: [181, 182, 183, 184, 186, 189, 192, 193, 196, 197, 199, 203],
    suggestedMinutes: 12,
  },
  {
    name: "Node API Basics",
    category: "Backend & data",
    description:
      "Runtime basics, core modules, HTTP, env config, and Express-style pipeline thinking.",
    ids: [151, 152, 154, 156, 157, 159, 163, 165, 167, 170, 171, 175],
    suggestedMinutes: 15,
  },
  {
    name: "PostgreSQL Essentials",
    category: "Backend & data",
    description:
      "SELECT/JOIN/aggregates, keys, and junior Postgres pitfalls.",
    ids: [211, 212, 213, 214, 216, 219, 221, 222, 224, 226, 228, 230, 233],
    suggestedMinutes: 15,
  },
  {
    name: "Prisma Essentials",
    category: "Backend & data",
    description:
      "Schema modeling, relations, and Client CRUD/query args.",
    ids: [241, 242, 243, 244, 246, 249, 251, 252, 254, 256, 258, 260, 263],
    suggestedMinutes: 15,
  },
  {
    name: "Supabase & Postgres Security",
    category: "Backend & data",
    description:
      "Row Level Security, USING vs WITH CHECK, anon vs service_role keys, signup triggers, connection pooling and supabase-js gotchas.",
    ids: [641, 642, 643, 644, 645, 646, 647, 648, 649, 650, 651, 652, 653, 654, 655, 656, 657],
    suggestedMinutes: 25,
  },
  {
    name: "Python Essentials",
    category: "Backend & data",
    description:
      "Core Python types, control flow, and list/dict interview idioms.",
    ids: [271, 272, 273, 274, 276, 279, 281, 282, 284, 286, 288, 290, 293],
    suggestedMinutes: 15,
  },
  {
    name: "Data Layer Blitz",
    category: "Backend & data",
    description:
      "Mixed Postgres + Prisma for a short data-layer screen.",
    ids: [211, 214, 219, 224, 230, 241, 244, 249, 254, 260],
    suggestedMinutes: 20,
  },
  {
    name: "System Design Basics",
    category: "System design & platform",
    description:
      "Reverse proxies, load balancers, CDN, caching, and request-path fundamentals.",
    ids: [331, 332, 333, 334, 335, 337, 339, 340, 341, 342, 343, 344],
    suggestedMinutes: 15,
  },
  {
    name: "Data-Intensive Design",
    category: "System design & platform",
    description:
      "The 11 ideas from Designing Data-Intensive Applications: failure, safe rollouts, scaling, SQL vs NoSQL, ACID, indexes, LSM vs B-tree, special databases, and how services talk.",
    ids: [587, 588, 589, 590, 591, 592, 593, 594, 595, 596, 597, 598, 599, 600, 601, 602, 603, 604, 605, 606, 607, 608, 609, 610, 611, 612, 613, 614, 615, 616, 617, 618, 619, 620, 621, 622, 623, 624, 625, 626, 627, 628, 629, 630, 631, 632, 633, 634, 635, 636, 637, 638, 639, 640],
    suggestedMinutes: 55,
  },
  {
    name: "System Design Basics 2",
    category: "System design & platform",
    description:
      "More fundamentals for junior and mid: DNS, HTTP caching, stateless servers, scaling, cache-aside, indexes, queues, API design, realtime, availability math.",
    ids: [463, 464, 465, 466, 467, 468, 469, 470, 471, 472, 473, 474, 475, 476, 477, 478, 479, 480, 481, 482, 483, 484, 485, 486],
    suggestedMinutes: 30,
  },
  {
    name: "Senior System Design",
    category: "System design & platform",
    description:
      "Trade-offs and failure modes: timeouts, retries, breakers, rate limits, locks, replication, sharding, outbox and delivery guarantees.",
    ids: [424, 425, 427, 431, 432, 434, 435, 436, 438, 440, 441, 442, 445, 446, 448, 450, 451, 453],
    suggestedMinutes: 30,
  },
  {
    name: "Lead System Design",
    category: "System design & platform",
    description:
      "Judgment calls: fallbacks, load shedding, fail-open vs closed, API deprecation, tenant isolation and what to promise customers.",
    ids: [426, 429, 430, 433, 437, 444, 449, 452, 454, 459, 462],
    suggestedMinutes: 20,
  },
  {
    name: "System Design Case Studies",
    category: "System design & platform",
    description:
      "Two scenarios, four linked questions each: a concert on-sale and a webhook delivery service.",
    ids: [455, 456, 457, 458, 459, 460, 461, 462],
    suggestedMinutes: 15,
  },
  {
    name: "Back-of-envelope Estimates",
    category: "System design & platform",
    description:
      "System design sizing: peak traffic, storage and which component saturates first. Answers within a tolerance count.",
    ids: [438, 439, 440, 443, 460],
    suggestedMinutes: 10,
  },
  {
    name: "Next.js Architecture",
    category: "Frontend",
    description:
      "RSC vs client, proxy, route handlers, env boundaries, and caching basics.",
    ids: [349, 350, 351, 352, 353, 354, 356, 357, 358, 359, 360, 362],
    suggestedMinutes: 15,
  },
  {
    name: "DevOps Screen",
    category: "System design & platform",
    description:
      "CI/CD, containers, proxies, health checks, and blue-green/rolling intros.",
    ids: [365, 366, 367, 368, 369, 371, 372, 373, 374, 376, 378, 380],
    suggestedMinutes: 15,
  },
  {
    name: "Cloud Fundamentals",
    category: "System design & platform",
    description:
      "Shared responsibility, IAM and least privilege, private buckets and signed URLs, secrets, VPCs and security groups, SSRF and the metadata service, leaked keys, autoscaling, zones, cost and infrastructure as code.",
    ids: [658, 659, 660, 661, 662, 663, 664, 665, 666, 667, 668, 669, 670, 671, 672],
    suggestedMinutes: 25,
  },
  {
    name: "Platform Blitz",
    category: "System design & platform",
    description:
      "Mixed architecture, Next.js, and DevOps for a short platform screen.",
    ids: [331, 335, 340, 342, 349, 352, 357, 359, 365, 368, 371, 373],
    suggestedMinutes: 20,
  },
  {
    name: "Full Stack Blitz",
    category: "Mixed screens",
    description:
      "Mixed junior topics across JS, TS, React, HTML, CSS, Tailwind, Node, PostgreSQL, Prisma, Python, and platform basics.",
    ids: [
      1, 4, 9, 17, 23, // js
      31, 32, 39, 47, // ts
      61, 62, 69, // tailwind
      91, 92, 99, 107, // react
      121, 123, 132, // html
      181, 184, 192, // css
      151, 154, 167, // node
      211, 214, 241, 244, // postgres, prisma
      271, 274, 281, // python
      331, 349, 365, // platform
    ],
    suggestedMinutes: 25,
  },
  {
    name: "Rendering Strategies",
    category: "Frontend",
    description:
      "SSG, SSR, ISR, CSR, streaming, Server Components, edge, and cache layers — scenario-based.",
    ids: [381, 382, 383, 384, 385, 386, 387, 388, 389, 390, 391, 392],
    suggestedMinutes: 15,
  },
  {
    name: "UI/UX Judgment",
    category: "Frontend",
    description:
      "Hierarchy, UI states, tokens, accessibility, motion, forms, and perceived performance.",
    ids: [393, 394, 395, 396, 397, 398, 399, 400, 401, 402],
    suggestedMinutes: 12,
  },
  {
    name: "Reviewing Agent Code",
    category: "AI & agents",
    description:
      "Spot what's wrong in an agent's change: weakened or mocked tests, missing server checks, swallowed errors, made-up APIs and packages, unproven \"all tests pass\".",
    ids: [515, 516, 517, 518, 519, 520, 521, 522, 523, 524, 525, 526],
    suggestedMinutes: 20,
  },
  {
    name: "Directing Agents",
    category: "AI & agents",
    description:
      "Get good work from a coding agent: clear briefs, checkable \"done when\", sizing and planning, parallel work, context files, and when not to delegate.",
    ids: [527, 528, 529, 530, 531, 532, 533, 534, 535, 536, 537, 538],
    suggestedMinutes: 20,
  },
  {
    name: "Agent Guardrails & Security",
    category: "AI & agents",
    description:
      "Keep an agent with repo and shell access safe: enforced limits, Always/Ask/Never, least privilege, secrets, prompt injection, approval fatigue, CI as the gate.",
    ids: [539, 540, 541, 542, 543, 544, 545, 546, 547, 548, 549, 550],
    suggestedMinutes: 20,
  },
  {
    name: "Shipping LLM Features",
    category: "AI & agents",
    description:
      "Production LLM features: the model suggests and code decides, tool design, retries and deadlines, evals and judges, prompt versions, cost and latency, RAG.",
    ids: [551, 552, 553, 554, 555, 556, 557, 558, 559, 560, 561, 562],
    suggestedMinutes: 20,
  },
  {
    name: "AI Engineering Basics",
    category: "AI & agents",
    description:
      "Context windows, RAG, structured output, tool use, evals, prompt injection, and cost.",
    ids: [403, 404, 405, 406, 407, 408, 409, 410, 411, 412],
    suggestedMinutes: 12,
  },
  {
    name: "Agentic Workflow",
    category: "AI & agents",
    description:
      "Briefing agents, instruction files, small slices, definitions of done, and reviewing diffs.",
    ids: [413, 414, 415, 416, 417, 418, 419, 420, 421, 422],
    suggestedMinutes: 12,
  },
  {
    name: "Architect Blitz",
    category: "Mixed screens",
    description:
      "Mixed rendering, system design, UI/UX, AI, and agentic workflow — the modern builder's screen.",
    ids: [382, 385, 388, 392, 335, 340, 394, 398, 401, 404, 406, 408, 413, 418, 419],
    suggestedMinutes: 20,
  },
  {
    name: "Time Attack 10",
    category: "Mixed screens",
    description:
      "Ten varied easy/medium items meant to pair with a tight countdown.",
    ids: [1, 32, 62, 92, 122, 152, 211, 271, 181, 241],
    suggestedMinutes: 10,
  },
  {
    name: "Junior Knowledge Full",
    category: "Mixed screens",
    description:
      "Broad bank sweep: first 12 questions from each topic, including Python, for a longer knowledge check.",
    ids: [
      // javascript 1-12
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12,
      // typescript 31-42
      31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42,
      // tailwind 61-72
      61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72,
      // react 91-102
      91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102,
      // html 121-132
      121, 122, 123, 124, 125, 126, 127, 128, 129, 130, 131, 132,
      // css 181-192
      181, 182, 183, 184, 185, 186, 187, 188, 189, 190, 191, 192,
      // nodejs 151-162
      151, 152, 153, 154, 155, 156, 157, 158, 159, 160, 161, 162,
      // postgresql 211-222
      211, 212, 213, 214, 215, 216, 217, 218, 219, 220, 221, 222,
      // prisma 241-252
      241, 242, 243, 244, 245, 246, 247, 248, 249, 250, 251, 252,
      // python 271-282
      271, 272, 273, 274, 275, 276, 277, 278, 279, 280, 281, 282,
      // architecture 331-342
      331, 332, 333, 334, 335, 336, 337, 338, 339, 340, 341, 342,
      // nextjs 349-360
      349, 350, 351, 352, 353, 354, 355, 356, 357, 358, 359, 360,
      // devops 365-376
      365, 366, 367, 368, 369, 370, 371, 372, 373, 374, 375, 376,
    ],
    suggestedMinutes: 90,
  },
];

/** Union of several presets' questions, first occurrence wins; `overlap` counts dropped duplicates. */
export function combinePresets(presets: QuizPreset[]): { ids: number[]; overlap: number } {
  const all = presets.flatMap((p) => p.ids);
  const ids = [...new Set(all)];
  return { ids, overlap: all.length - ids.length };
}
