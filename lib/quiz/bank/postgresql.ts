import type { QuizQuestion } from "../types.ts";

export const postgresqlQuestions: QuizQuestion[] = [
  {
    id: 211,
    type: "single",
    topic: "postgresql",
    difficulty: "easy",
    prompt:
      "You want revenue per customer, counting only paid orders, and keeping only customers whose paid total is over 1000.\n\nWhere does each condition go?\n\n```sql\nSELECT customer_id, SUM(total)\nFROM orders\n-- ?\nGROUP BY customer_id\n-- ?\n```",
    options: [
      { id: "a", label: "`status = 'paid'` in WHERE; `SUM(total) > 1000` in HAVING" },
      { id: "b", label: "Both conditions in HAVING, after the rows are grouped" },
      { id: "c", label: "Both conditions in WHERE, before the rows are grouped" },
      { id: "d", label: "`SUM(total) > 1000` in WHERE; `status = 'paid'` in HAVING" },
    ],
    correctId: "a",
    explanation:
      "WHERE filters rows before grouping, so only paid orders are summed; HAVING filters the groups by their aggregate. Aggregates are not allowed in WHERE, and a bare `status` in HAVING errors because it is neither grouped nor aggregated.",
  },
  {
    id: 212,
    type: "single",
    topic: "postgresql",
    difficulty: "easy",
    prompt:
      "An agent's pagination query has `LIMIT 20 OFFSET 40` but no ORDER BY. In what order does PostgreSQL return the rows?",
    options: [
      { id: "a", label: "Insertion order, because rows are appended to the table" },
      { id: "b", label: "Unspecified, and it may change from one run to the next" },
      { id: "c", label: "Primary-key order, because the primary key has an index" },
      { id: "d", label: "Most recently updated rows first" },
    ],
    correctId: "b",
    explanation:
      "Without ORDER BY, SQL guarantees no order, so pages can overlap or skip rows. It often looks like insertion or key order on a small table, but that changes after updates, parallel scans, or a new plan.",
  },
  {
    id: 213,
    type: "single",
    topic: "postgresql",
    difficulty: "medium",
    prompt:
      "This query should list every user, with their paid orders when they have any.\n\nWhat happens to users who have no paid orders?\n\n```sql\nSELECT u.id AS user_id, o.id AS order_id\nFROM users u\nLEFT JOIN orders o ON o.user_id = u.id\nWHERE o.status = 'paid';\n```",
    options: [
      { id: "a", label: "They appear once, with `order_id` NULL" },
      { id: "b", label: "They are dropped from the result" },
      { id: "c", label: "The query errors, because WHERE cannot reference the right-hand table" },
      { id: "d", label: "They appear once for every paid order in the table" },
    ],
    correctId: "b",
    explanation:
      "For unmatched users the LEFT JOIN fills `o.status` with NULL, and `NULL = 'paid'` is not true, so WHERE removes them and the query acts like an INNER JOIN. Move the condition into the ON clause (`ON o.user_id = u.id AND o.status = 'paid'`) to keep them.",
  },
  {
    id: 214,
    type: "single",
    topic: "postgresql",
    difficulty: "medium",
    prompt:
      "An agent made `users.email` the primary key, and `orders`, `sessions` and `audit_log` reference it with foreign keys. What is the main problem a reviewer should raise?",
    options: [
      { id: "a", label: "PostgreSQL cannot build an index on a text primary key" },
      { id: "b", label: "A text primary key lets two users share an email" },
      { id: "c", label: "Emails change, and every referencing row must follow" },
      { id: "d", label: "The email column will accept NULL values" },
    ],
    correctId: "c",
    explanation:
      "A primary key should be stable; when a user changes their email, every foreign key that points at it has to be rewritten (or the change is blocked). Use a surrogate id as the key and keep email as a UNIQUE column. A primary key is always indexed, unique, and NOT NULL, so the other options are false.",
  },
  {
    id: 215,
    type: "single",
    topic: "postgresql",
    difficulty: "medium",
    prompt:
      "Table `orders` has millions of rows and one index, on `(customer_id, created_at)`.\n\nWhich query can use this index to both filter and sort, with no extra sort step?",
    options: [
      { id: "a", label: "`WHERE customer_id = 42 ORDER BY created_at DESC LIMIT 20`" },
      { id: "b", label: "`WHERE created_at > now() - interval '1 hour' ORDER BY created_at`" },
      { id: "c", label: "`WHERE status = 'paid' ORDER BY created_at DESC LIMIT 20`" },
      { id: "d", label: "`WHERE customer_id::text = '42' ORDER BY created_at DESC LIMIT 20`" },
    ],
    correctId: "a",
    explanation:
      "A B-tree on `(customer_id, created_at)` stores rows sorted by customer, then by time, so an equality match on the leading column can be read backward and stop after 20 rows. Filtering only on `created_at` skips the leading column, and casting `customer_id` to text no longer matches the indexed expression, so both fall back to a scan plus a sort.",
  },
  {
    id: 216,
    type: "single",
    topic: "postgresql",
    difficulty: "medium",
    prompt:
      "Login runs `WHERE email ILIKE $1` (a case-insensitive LIKE) on a 10-million-row `users` table. The only index on `email` is a plain B-tree, and logins are slow.\n\nWhat is the best fix?",
    options: [
      { id: "a", label: "Switch to `LIKE`, which can always use a plain B-tree index" },
      { id: "b", label: "Add a second plain B-tree index on `email`" },
      { id: "c", label: "Query `lower(email) = lower($1)` and index `lower(email)`" },
      { id: "d", label: "Raise `work_mem` so the scan fits in memory" },
    ],
    correctId: "c",
    explanation:
      "A plain B-tree index can't serve ILIKE, so every login scans the whole table. Matching on an indexed `lower(email)` expression (or using `citext`) turns it into an index lookup, and it also stops `%` or `_` typed by the user from acting as wildcards. LIKE is still case-sensitive, and a duplicate index changes nothing.",
  },
  {
    id: 217,
    type: "multi",
    topic: "postgresql",
    difficulty: "hard",
    prompt: "Which statements about NULL in PostgreSQL are true? (select all)",
    options: [
      { id: "a", label: "`WHERE status <> 'archived'` also excludes rows whose status is NULL" },
      { id: "b", label: "`NULL = NULL` evaluates to true" },
      { id: "c", label: "`WHERE id NOT IN (SELECT parent_id FROM t)` returns no rows if any `parent_id` is NULL" },
      { id: "d", label: "`COUNT(*)` skips rows in which every column is NULL" },
    ],
    correctIds: ["a", "c"],
    explanation:
      "Comparing with NULL gives unknown, and WHERE keeps only true rows, so `<>` silently drops NULLs and `NOT IN` against a list containing NULL can never be true. `NULL = NULL` is NULL, not true, and `COUNT(*)` counts every row. Use `IS DISTINCT FROM` or `NOT EXISTS` instead.",
  },
  {
    id: 218,
    type: "multi",
    topic: "postgresql",
    difficulty: "medium",
    prompt:
      "An agent adds `orders.customer_id integer REFERENCES customers(id)` with no other options. Which statements are true? (select all)",
    options: [
      { id: "a", label: "PostgreSQL does not automatically create an index on `orders.customer_id`" },
      { id: "b", label: "Inserting an order with a `customer_id` that doesn't exist fails" },
      { id: "c", label: "Deleting a customer who has orders succeeds and leaves the orders orphaned" },
      { id: "d", label: "`customers.id` must have a primary key or unique constraint" },
    ],
    correctIds: ["a", "b", "d"],
    explanation:
      "The FK checks inserts and needs a unique target, but only the referenced side gets an index. Add one on `orders.customer_id` yourself, or joins and customer deletes will scan `orders`. The default action is NO ACTION, so deleting a referenced customer errors instead of leaving orphans.",
  },
  {
    id: 219,
    type: "multi",
    topic: "postgresql",
    difficulty: "hard",
    prompt: "Which statements about JSONB are true? (select all)",
    options: [
      { id: "a", label: "`data -> 'name'` returns a `jsonb` value" },
      { id: "b", label: "`data ->> 'name'` returns `text`" },
      { id: "c", label: "`data ->> 'age' > '30'` compares the ages as numbers" },
      { id: "d", label: "A GIN index on `data` can serve `data @> '{\"plan\": \"pro\"}'`" },
    ],
    correctIds: ["a", "b", "d"],
    explanation:
      "`->` keeps the JSONB value, `->>` extracts text, and a GIN index supports the `@>` containment operator. Comparing `->>` results compares text, so '9' > '30' is true; cast first, as in `(data ->> 'age')::int > 30`.",
  },
  {
    id: 220,
    type: "boolean",
    topic: "postgresql",
    difficulty: "medium",
    prompt:
      "This query fetches a deep page of results.\n\nTrue or false: it costs about the same as fetching the first page (`OFFSET 0`).\n\n```sql\nSELECT * FROM posts\nORDER BY created_at DESC\nLIMIT 20 OFFSET 100000;\n```",
    correct: false,
    explanation:
      "OFFSET still produces and throws away the first 100,000 rows, so deep pages get slower and slower. Keyset pagination (`WHERE created_at < $last ORDER BY created_at DESC LIMIT 20`, with a tie-breaker column) costs the same on every page.",
  },
  {
    id: 221,
    type: "boolean",
    topic: "postgresql",
    difficulty: "medium",
    prompt:
      "`SELECT SUM(total) FROM orders WHERE customer_id = $1` returns 0 for a customer who has no orders.",
    correct: false,
    explanation:
      "SUM (like AVG, MIN, and MAX) returns NULL when no rows match; only COUNT returns 0. Use `COALESCE(SUM(total), 0)` so application code doesn't get a null where it expects a number.",
  },
  {
    id: 222,
    type: "boolean",
    topic: "postgresql",
    difficulty: "medium",
    prompt:
      "In PostgreSQL, if one statement inside `BEGIN ... COMMIT` errors, the later statements still run, and COMMIT saves everything except the failed statement.",
    correct: false,
    explanation:
      "After an error, PostgreSQL rejects every later command with \"current transaction is aborted\", and COMMIT then performs a ROLLBACK. To recover from one statement inside a transaction, use a SAVEPOINT.",
  },
  {
    id: 223,
    type: "fill",
    topic: "postgresql",
    difficulty: "easy",
    prompt:
      "A webhook can be delivered twice. Complete the insert so a repeat delivery is silently skipped instead of raising a unique-violation error:\n\n```sql\nINSERT INTO processed_events (event_id) VALUES ($1)\nON CONFLICT (event_id) DO ____;\n```",
    accept: ["NOTHING", "nothing", "nothing;", "DO NOTHING", "do nothing"],
    placeholder: "SQL keyword",
    explanation:
      "`ON CONFLICT ... DO NOTHING` makes the insert idempotent: the first delivery inserts the row and repeats do nothing. `DO UPDATE` would instead overwrite the existing row.",
  },
  {
    id: 224,
    type: "fill",
    topic: "postgresql",
    difficulty: "medium",
    prompt:
      "A migration runs `CREATE INDEX` on the busy production table `orders`. A plain `CREATE INDEX` blocks every write to `orders` until the build finishes.\n\nWhich keyword builds the index without blocking writes?\n\n```sql\nCREATE INDEX ____ idx_orders_customer ON orders (customer_id);\n```",
    accept: ["CONCURRENTLY", "concurrently"],
    placeholder: "SQL keyword",
    explanation:
      "`CREATE INDEX CONCURRENTLY` lets inserts and updates continue while the index builds. It cannot run inside a transaction block, so migration tools must run it outside their usual wrapping transaction, and a failed build leaves an INVALID index to drop.",
  },
  {
    id: 225,
    type: "fill",
    topic: "postgresql",
    difficulty: "medium",
    prompt:
      "Get the new row's generated id from the INSERT itself, without a second query:\n\n```sql\nINSERT INTO users (email) VALUES ('a@example.com') ____ id;\n```",
    accept: ["RETURNING", "returning"],
    placeholder: "SQL clause",
    explanation:
      "RETURNING sends back values from the rows that INSERT, UPDATE, or DELETE touched. A follow-up `SELECT max(id)` is racy under concurrent inserts and costs another round trip.",
  },
  {
    id: 226,
    type: "order",
    topic: "postgresql",
    difficulty: "medium",
    prompt:
      "This order explains why a SELECT alias works in ORDER BY but not in WHERE.\n\nOrder the steps of a SELECT as PostgreSQL logically evaluates them (first to last).",
    items: [
      { id: "from", label: "FROM / JOIN" },
      { id: "where", label: "WHERE" },
      { id: "group", label: "GROUP BY" },
      { id: "having", label: "HAVING" },
      { id: "select", label: "SELECT list (compute expressions and aliases)" },
      { id: "order", label: "ORDER BY" },
      { id: "limit", label: "LIMIT / OFFSET" },
    ],
    correctOrder: ["from", "where", "group", "having", "select", "order", "limit"],
    explanation:
      "Rows are gathered and filtered before grouping, and the SELECT list is computed after HAVING. That is why an alias doesn't exist yet in WHERE (\"column does not exist\") but can be used in ORDER BY. LIMIT runs last, on the sorted rows.",
  },
  {
    id: 227,
    type: "order",
    topic: "postgresql",
    difficulty: "medium",
    prompt:
      "Several workers pull jobs from a `jobs` table. Order the steps a worker takes to claim one job safely, so no two workers grab the same job:",
    items: [
      { id: "begin", label: "BEGIN" },
      { id: "lock", label: "SELECT id ... WHERE status = 'queued' LIMIT 1 FOR UPDATE SKIP LOCKED" },
      { id: "mark", label: "UPDATE jobs SET status = 'running' WHERE id = <locked id>" },
      { id: "commit", label: "COMMIT" },
    ],
    correctOrder: ["begin", "lock", "mark", "commit"],
    explanation:
      "The row lock taken by FOR UPDATE lasts until the transaction ends, so the job is marked running while it is still locked, and SKIP LOCKED makes other workers pass over it instead of waiting. Committing quickly releases the lock. Do the slow work after the commit, not while holding the transaction open.",
  },
  {
    id: 228,
    type: "snippet",
    topic: "postgresql",
    difficulty: "medium",
    prompt:
      "Many posts share the same `created_at` because they came from bulk imports.\n\nWhich query returns the same five newest posts, in the same order, on every run?",
    snippets: [
      {
        id: "a",
        code: `SELECT *
FROM posts
ORDER BY created_at DESC
LIMIT 5;`,
      },
      {
        id: "b",
        code: `SELECT *
FROM posts
ORDER BY created_at DESC, id DESC
LIMIT 5;`,
      },
      {
        id: "c",
        code: `SELECT *
FROM (SELECT * FROM posts LIMIT 5) p
ORDER BY created_at DESC;`,
      },
    ],
    correctId: "b",
    explanation:
      "When `created_at` ties, rows with the same timestamp can come back in any order, so the cut at row 5 can change between runs; adding the unique `id` as a tie-breaker fixes that. The subquery version takes any five rows and only then sorts them.",
  },
  {
    id: 229,
    type: "snippet",
    topic: "postgresql",
    difficulty: "hard",
    prompt:
      "Which query counts orders per customer, including customers with no orders (who should show 0)?",
    snippets: [
      {
        id: "a",
        code: `SELECT c.id, COUNT(*) AS order_count
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.id;`,
      },
      {
        id: "b",
        code: `SELECT c.id, COUNT(o.id) AS order_count
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.id;`,
      },
      {
        id: "c",
        code: `SELECT c.id, COUNT(o.id) AS order_count
FROM customers c
JOIN orders o ON o.customer_id = c.id
GROUP BY c.id;`,
      },
    ],
    correctId: "b",
    explanation:
      "The LEFT JOIN keeps customers with no orders as one row of NULL order columns. `COUNT(o.id)` skips that NULL and gives 0, while `COUNT(*)` counts the row and reports 1. An inner JOIN drops those customers entirely.",
  },
  {
    id: 230,
    type: "match",
    topic: "postgresql",
    difficulty: "easy",
    prompt:
      "Match each requirement to the PostgreSQL feature that handles it.",
    left: [
      { id: "unique", label: "No two users may share an email" },
      { id: "fk", label: "Every order must point at an existing customer" },
      { id: "check", label: "A price can never be negative" },
      { id: "index", label: "Looking up orders by customer must be fast" },
    ],
    right: [
      { id: "r1", label: "UNIQUE constraint" },
      { id: "r2", label: "FOREIGN KEY constraint" },
      { id: "r3", label: "CHECK constraint" },
      { id: "r4", label: "B-tree index" },
    ],
    pairs: { unique: "r1", fk: "r2", check: "r3", index: "r4" },
    explanation:
      "Constraints enforce rules for every writer: app code, scripts, and agent-written migrations alike. A check done only in application code can be skipped or lost in a race. A plain index adds speed but enforces nothing.",
  },
  {
    id: 231,
    type: "match",
    topic: "postgresql",
    difficulty: "medium",
    prompt:
      "A table has three rows with emails 'a', 'a' and NULL. Match each expression to its result.",
    left: [
      { id: "all", label: "COUNT(*)" },
      { id: "email", label: "COUNT(email)" },
      { id: "distinct", label: "COUNT(DISTINCT email)" },
    ],
    right: [
      { id: "r1", label: "3" },
      { id: "r2", label: "2" },
      { id: "r3", label: "1" },
    ],
    pairs: { all: "r1", email: "r2", distinct: "r3" },
    explanation:
      "COUNT(*) counts rows (3), COUNT(email) counts only non-NULL values (2), and COUNT(DISTINCT email) counts distinct non-NULL values (1). Mixing these up is a common cause of wrong dashboard numbers.",
  },
  {
    id: 232,
    type: "hotspot",
    topic: "postgresql",
    difficulty: "medium",
    prompt:
      "This query should list active employees who have no manager. It returns zero rows, even though such employees exist. Click the line with the bug.",
    code: `SELECT id, name, hired_at
FROM employees
WHERE active
  AND manager_id = NULL
ORDER BY hired_at DESC
LIMIT 50;`,
    regions: [
      { id: "r1", label: "Line 1: SELECT list", startLine: 1, endLine: 1 },
      { id: "r2", label: "Line 2: FROM", startLine: 2, endLine: 2 },
      { id: "r3", label: "Line 3: WHERE active", startLine: 3, endLine: 3 },
      { id: "r4", label: "Line 4: manager condition", startLine: 4, endLine: 4 },
      { id: "r5", label: "Line 5: ORDER BY", startLine: 5, endLine: 5 },
      { id: "r6", label: "Line 6: LIMIT", startLine: 6, endLine: 6 },
    ],
    correctRegionId: "r4",
    explanation:
      "`manager_id = NULL` evaluates to NULL (unknown) for every row, so WHERE keeps nothing; it must be `manager_id IS NULL`. `WHERE active` is valid shorthand for a boolean column.",
  },
  {
    id: 233,
    type: "hotspot",
    topic: "postgresql",
    difficulty: "hard",
    prompt:
      "This query fails with `operator does not exist`. Click the line that causes the error.",
    code: `SELECT id, email
FROM users
WHERE profile ->> 'plan' = 'pro'
  AND (profile -> 'seats') > 10
ORDER BY id;`,
    regions: [
      { id: "r1", label: "Line 1: SELECT list", startLine: 1, endLine: 1 },
      { id: "r2", label: "Line 2: FROM", startLine: 2, endLine: 2 },
      { id: "r3", label: "Line 3: plan filter", startLine: 3, endLine: 3 },
      { id: "r4", label: "Line 4: seats filter", startLine: 4, endLine: 4 },
      { id: "r5", label: "Line 5: ORDER BY", startLine: 5, endLine: 5 },
    ],
    correctRegionId: "r4",
    explanation:
      "`->` returns `jsonb`, and there is no `jsonb > integer` operator. Extract text and cast it: `(profile ->> 'seats')::int > 10`. Line 3 is fine because `->>` returns text, which compares with the text literal 'pro'.",
  },
  {
    id: 234,
    type: "output",
    topic: "postgresql",
    difficulty: "medium",
    prompt: "An agent computes a completion percentage. What value does this query return?",
    code: `SELECT 45 / 60 * 100 AS pct;`,
    accept: ["0"],
    explanation:
      "Both operands are integers, so `45 / 60` uses integer division and gives 0, and `0 * 100` is 0. Make one side numeric first, as in `45 * 100.0 / 60` or `45::numeric / 60 * 100`.",
  },
  {
    id: 235,
    type: "output",
    topic: "postgresql",
    difficulty: "medium",
    prompt:
      "The two `VALUES` lists stand in for a `users` table (id, credit) and an `orders` table (user_id). User 1 has two orders and user 2 has one.\n\nWhat value does this query return?",
    code: `SELECT SUM(u.credit)
FROM (VALUES (1, 100), (2, 50)) AS u(id, credit)
JOIN (VALUES (1), (1), (2)) AS o(user_id)
  ON o.user_id = u.id;`,
    accept: ["250"],
    explanation:
      "The join produces one row per order, so user 1's 100 credit is counted twice: 100 + 100 + 50 = 250, not 150. Aggregate before joining, or don't join tables that add no needed columns.",
  },
];
