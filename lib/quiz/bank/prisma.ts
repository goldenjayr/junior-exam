import type { QuizQuestion } from "../types.ts";

export const prismaQuestions: QuizQuestion[] = [
  {
    id: 241,
    type: "single",
    topic: "prisma",
    difficulty: "easy",
    prompt:
      "`lib/db.ts` has `export const prisma = new PrismaClient(...)`. In `next dev`, after a few dozen hot reloads, the database starts rejecting connections with \"too many clients\".\n\nWhat is the standard fix?",
    options: [
      { id: "a", label: "Call `prisma.$disconnect()` at the end of every request" },
      { id: "b", label: "Create a new `PrismaClient` inside each request handler instead" },
      { id: "c", label: "Cache one client on `globalThis` in development and reuse it" },
      { id: "d", label: "Raise PostgreSQL's `max_connections` until the errors stop" },
    ],
    correctId: "c",
    explanation:
      "Each hot reload re-runs the module and creates another client with its own connection pool, so pools pile up. Storing a single instance on `globalThis` in development keeps one pool. Disconnecting or creating a client per request adds connection churn, and raising `max_connections` only hides the leak.",
  },
  {
    id: 242,
    type: "single",
    topic: "prisma",
    difficulty: "easy",
    prompt:
      "An agent models shareable invoice links as `/invoices/{id}`, with `id Int @id @default(autoincrement())`. What is the main risk a reviewer should flag?",
    options: [
      { id: "a", label: "IDs are sequential, so anyone can guess other invoices' URLs" },
      { id: "b", label: "`findUnique` cannot look up a record by an autoincrement id" },
      { id: "c", label: "Autoincrement ids can repeat after rows are deleted" },
      { id: "d", label: "Other models cannot reference an autoincrement id" },
    ],
    correctId: "a",
    explanation:
      "Sequential ids make enumeration trivial (try 1041, 1042, ...) and reveal business volume. The real fix is an authorization check on every read; random ids (UUID/cuid) only make guessing harder. Postgres sequences never reuse values, and autoincrement ids work fine with `findUnique` and relations.",
  },
  {
    id: 243,
    type: "single",
    topic: "prisma",
    difficulty: "medium",
    prompt: "Which Prisma field type should store an order total in dollars and cents?",
    options: [
      { id: "a", label: "`total Float`" },
      { id: "b", label: "`total Decimal @db.Decimal(12, 2)`" },
      { id: "c", label: "`total String`" },
      { id: "d", label: "`total Json`" },
    ],
    correctId: "b",
    explanation:
      "`Float` is binary floating point, so values like 0.1 + 0.2 pick up rounding errors that break totals and reconciliation. `Decimal` stores exact base-10 values (storing integer cents in an `Int` is the other common choice). String and Json lose numeric comparison and arithmetic in SQL.",
  },
  {
    id: 244,
    type: "single",
    topic: "prisma",
    difficulty: "medium",
    prompt:
      "A route handler does this.\n\nWhat should a reviewer flag?\n\n```ts\nconst user = await prisma.user.findUnique({ where: { id } });\nreturn Response.json({ email: user.email });\n```",
    options: [
      { id: "a", label: "`findUnique` throws when nothing matches, so the call needs try/catch" },
      { id: "b", label: "`findUnique` resolves to null when nothing matches; handle that case" },
      { id: "c", label: "`findUnique` returns an array, so the code should read `user[0].email`" },
      { id: "d", label: "`findUnique` can't filter by `id`; it needs `findFirst`" },
    ],
    correctId: "b",
    explanation:
      "`findUnique` resolves to `null` for a missing record, so `user.email` throws a TypeError, which becomes a 500 instead of a 404. Check for null, or use `findUniqueOrThrow` and map its error to a 404. Only the `...OrThrow` variants throw.",
  },
  {
    id: 245,
    type: "single",
    topic: "prisma",
    difficulty: "medium",
    prompt:
      "This code loads 100 posts and then each post's author.\n\nHow many database queries run, and what is the fix?\n\n```ts\nconst posts = await prisma.post.findMany({ take: 100 });\nconst authors = [];\nfor (const post of posts) {\n  authors.push(\n    await prisma.user.findUnique({ where: { id: post.authorId } })\n  );\n}\n```",
    options: [
      { id: "a", label: "1 query, because Prisma merges the loop into the first query" },
      { id: "b", label: "101 queries; wrap the loop in `prisma.$transaction` to batch it" },
      { id: "c", label: "2 queries, because Prisma batches every `findUnique` call" },
      { id: "d", label: "101 queries; add `include: { author: true }` to the `findMany`" },
    ],
    correctId: "d",
    explanation:
      "This is the N+1 pattern: 1 query for the posts, plus one awaited lookup per post. Prisma batches `findUnique` calls only when they start in the same tick, and awaiting each call in a loop prevents that. `include` (or a single `findMany` with `id: { in: ids }`) loads the authors in one extra query; a transaction makes the queries atomic but does not reduce their number.",
  },
  {
    id: 246,
    type: "single",
    topic: "prisma",
    difficulty: "medium",
    prompt: "Which command should the production deploy pipeline run to apply schema changes?",
    options: [
      { id: "a", label: "`prisma migrate dev`" },
      { id: "b", label: "`prisma db push`" },
      { id: "c", label: "`prisma migrate deploy`" },
      { id: "d", label: "`prisma migrate reset`" },
    ],
    correctId: "c",
    explanation:
      "`migrate deploy` applies only the committed, reviewed migration files that haven't run yet, and never resets the database. `migrate dev` is for development: it creates new migrations, uses a shadow database, and can offer to reset when it detects drift. `db push` keeps no history, and `migrate reset` drops all data.",
  },
  {
    id: 247,
    type: "multi",
    topic: "prisma",
    difficulty: "hard",
    prompt:
      "On PostgreSQL, which of these attributes become part of the database schema itself, so they still apply when another service inserts rows with raw SQL? (select all)",
    options: [
      { id: "a", label: "`email String @unique`" },
      { id: "b", label: "`author User @relation(fields: [authorId], references: [id])`" },
      { id: "c", label: "`updatedAt DateTime @updatedAt`" },
      { id: "d", label: "`id String @id @default(uuid())`" },
      { id: "e", label: "`createdAt DateTime @default(now())`" },
    ],
    correctIds: ["a", "b", "e"],
    explanation:
      "`@unique` becomes a unique index, `@relation` becomes a foreign-key constraint, and `@default(now())` becomes a column DEFAULT. Prisma Client itself fills in `@updatedAt` and `@default(uuid())`, so raw SQL inserts get neither. Use `@default(dbgenerated(\"gen_random_uuid()\"))` if the database should generate ids.",
  },
  {
    id: 248,
    type: "multi",
    topic: "prisma",
    difficulty: "medium",
    prompt:
      "An API route returns this query result directly as JSON.\n\nWhich statements are true? (select all)\n\n```ts\nreturn Response.json(\n  await prisma.user.findMany({ include: { posts: true } })\n);\n```",
    options: [
      { id: "a", label: "Every scalar field on `User`, including `passwordHash`, is sent to the client" },
      { id: "b", label: "Listing fields with `select` also protects against columns added later" },
      { id: "c", label: "`include` and `select` can be combined at the top level of one query" },
      { id: "d", label: "`include` returns only the related posts, not the user's own fields" },
    ],
    correctIds: ["a", "b"],
    explanation:
      "`include` returns all of the model's scalar fields plus the relation, so secrets leak and any new column leaks automatically. An explicit `select` (or `omit`) is an allow-list. Prisma rejects `select` and `include` at the same level; nest `select` inside the relation instead.",
  },
  {
    id: 249,
    type: "multi",
    topic: "prisma",
    difficulty: "hard",
    prompt:
      "No `onDelete` is set on this relation.\n\nWhich statements are true? (select all)\n\n```prisma\nmodel User {\n  id    Int    @id\n  posts Post[]\n}\n\nmodel Post {\n  id       Int  @id\n  authorId Int\n  author   User @relation(fields: [authorId], references: [id])\n}\n```",
    options: [
      { id: "a", label: "The foreign-key column for this one-to-many relation (`authorId`) is on `User`" },
      { id: "b", label: "`User.posts` is a virtual field with no column in the `User` table" },
      { id: "c", label: "Adding `tags Tag[]` to `Post` and `posts Post[]` to a new `Tag` model forms an implicit many-to-many" },
      { id: "d", label: "Deleting a user who has posts also deletes those posts by default" },
    ],
    correctIds: ["b", "c"],
    explanation:
      "The FK (`authorId`) sits on the many side, and `User.posts` exists only in Prisma Client. For a required relation the default `onDelete` is Restrict, so deleting a user who still has posts fails rather than cascading. Two list fields create an implicit many-to-many relation with a hidden join table.",
  },
  {
    id: 250,
    type: "boolean",
    topic: "prisma",
    difficulty: "medium",
    prompt:
      "On PostgreSQL, with `email String? @unique`, two users can both have `email = null`.",
    correct: true,
    explanation:
      "A unique index in PostgreSQL treats NULLs as distinct by default, so it rejects duplicate values but allows many NULLs. If \"at most one user without an email\" matters, enforce it separately; don't assume `@unique` covers it.",
  },
  {
    id: 251,
    type: "boolean",
    topic: "prisma",
    difficulty: "hard",
    prompt:
      "Calling an external payment API inside `prisma.$transaction(async (tx) => { ... })` is fine as long as the call is awaited.",
    correct: false,
    explanation:
      "An interactive transaction holds a database connection, and any row locks it took, for as long as the callback runs, and it is rolled back if it exceeds its timeout. A slow or retried HTTP call can exhaust the pool or leave you with a charge whose DB write rolled back. Do the external call outside the transaction and make it idempotent.",
  },
  {
    id: 252,
    type: "boolean",
    topic: "prisma",
    difficulty: "medium",
    prompt:
      "`prisma db push` is the right way to apply schema changes in production, because it records each change in the migration history.",
    correct: false,
    explanation:
      "`db push` syncs the database to the schema without writing migration files, so nothing is reviewed or recorded, and it can drop data when changes are destructive. It suits prototyping. Production should apply committed migrations with `prisma migrate deploy`.",
  },
  {
    id: 253,
    type: "fill",
    topic: "prisma",
    difficulty: "medium",
    prompt:
      "Post slugs must be unique within each workspace, but two workspaces may both use `hello-world`. Complete the model-level attribute:\n\n```prisma\n@@____([workspaceId, slug])\n```",
    accept: ["unique"],
    placeholder: "attribute name",
    explanation:
      "`@@unique([workspaceId, slug])` creates a composite unique index, and Prisma Client can then look posts up with `findUnique({ where: { workspaceId_slug: { ... } } })`. Putting `@unique` on `slug` alone would wrongly make slugs unique across all workspaces.",
  },
  {
    id: 254,
    type: "fill",
    topic: "prisma",
    difficulty: "medium",
    prompt:
      "An infinite feed should continue after the last post the client saw, without using a growing offset. Fill in the option name:\n\n```ts\nprisma.post.findMany({\n  take: 20,\n  skip: 1,\n  ____: { id: lastSeenId },\n  orderBy: { id: \"desc\" },\n})\n```",
    accept: ["cursor"],
    placeholder: "query option",
    explanation:
      "`cursor` starts the page at a known row (and `skip: 1` excludes that row), so each page is an index seek instead of skipping N rows. It also stays stable when new posts arrive, unlike `skip: page * 20`.",
  },
  {
    id: 255,
    type: "fill",
    topic: "prisma",
    difficulty: "medium",
    prompt:
      "Create the user if the email is new, otherwise update their name, in a single call:\n\n```ts\nprisma.user.____({\n  where: { email },\n  update: { name },\n  create: { email, name },\n})\n```",
    accept: ["upsert"],
    placeholder: "Client method",
    explanation:
      "`upsert` takes `where`, `update`, and `create`, and its `where` must use a unique field. Writing find-then-create by hand has a race: two concurrent requests can both see \"not found\" and both try to insert.",
  },
  {
    id: 256,
    type: "order",
    topic: "prisma",
    difficulty: "medium",
    prompt:
      "You are on Prisma 7 and just decided to add a new field to a model.\n\nOrder the steps to get the field into the database and the Client.",
    items: [
      { id: "schema", label: "Update schema.prisma" },
      { id: "migrate", label: "Run prisma migrate dev" },
      { id: "generate", label: "Run prisma generate" },
      { id: "client", label: "Use the updated generated Client" },
    ],
    correctOrder: ["schema", "migrate", "generate", "client"],
    explanation:
      "Edit the schema, create and apply the migration with `migrate dev`, then run `prisma generate` explicitly, because Prisma 7's `migrate dev` no longer does it. Until then, the Client's types won't include the new field.",
  },
  {
    id: 257,
    type: "order",
    topic: "prisma",
    difficulty: "hard",
    prompt:
      "Renaming `User.name` to `User.fullName` in schema.prisma makes Migrate drop the column and add a new one, which loses the data.\n\nOrder the safe rename steps, keeping the app up throughout (\"expand and contract\").",
    items: [
      { id: "add", label: "Migration: add a nullable `fullName` column" },
      { id: "dual", label: "Deploy code that writes both `name` and `fullName`" },
      { id: "backfill", label: "Backfill `fullName` from `name` for existing rows" },
      { id: "switch", label: "Deploy code that reads and writes only `fullName`" },
      { id: "drop", label: "Migration: drop the `name` column" },
    ],
    correctOrder: ["add", "dual", "backfill", "switch", "drop"],
    explanation:
      "The column must exist before code writes to it, and dual writes must be live before the backfill, or rows created during the backfill are missed. Readers move over only after the data is complete, and `name` is dropped last, once no deployed version still uses it.",
  },
  {
    id: 258,
    type: "snippet",
    topic: "prisma",
    difficulty: "medium",
    prompt:
      "The `Post` model must meet two requirements:\n\n- The database guarantees every post has a real author\n- `findMany({ where: { authorId } })` stays fast on a large table\n\nWhich model meets both?",
    snippets: [
      {
        id: "a",
        code: `model Post {
  id       Int  @id @default(autoincrement())
  authorId Int
  author   User @relation(fields: [authorId], references: [id])
}`,
      },
      {
        id: "b",
        code: `model Post {
  id       Int  @id @default(autoincrement())
  authorId Int
  author   User @relation(fields: [authorId], references: [id])

  @@index([authorId])
}`,
      },
      {
        id: "c",
        code: `model Post {
  id       Int @id @default(autoincrement())
  authorId Int

  @@index([authorId])
}`,
      },
    ],
    correctId: "b",
    explanation:
      "The `@relation` creates the foreign-key constraint, but PostgreSQL doesn't index the referencing column, so `@@index([authorId])` is needed for fast lookups. The model without the index is correct but scans; the one with only a plain `authorId Int` has an index but no FK, so it accepts ids of users that don't exist.",
  },
  {
    id: 259,
    type: "snippet",
    topic: "prisma",
    difficulty: "hard",
    prompt:
      "Which code moves 100 credits from account A to account B so that either both updates are saved or neither is?",
    snippets: [
      {
        id: "a",
        code: `await prisma.account.update({
  where: { id: a }, data: { credits: { decrement: 100 } },
});
await prisma.account.update({
  where: { id: b }, data: { credits: { increment: 100 } },
});`,
      },
      {
        id: "b",
        code: `await prisma.$transaction([
  prisma.account.update({
    where: { id: a }, data: { credits: { decrement: 100 } },
  }),
  prisma.account.update({
    where: { id: b }, data: { credits: { increment: 100 } },
  }),
]);`,
      },
      {
        id: "c",
        code: `await Promise.all([
  prisma.account.update({
    where: { id: a }, data: { credits: { decrement: 100 } },
  }),
  prisma.account.update({
    where: { id: b }, data: { credits: { increment: 100 } },
  }),
]);`,
      },
    ],
    correctId: "b",
    explanation:
      "`$transaction([...])` runs both writes in one database transaction, so if either fails, both roll back. Sequential awaits and `Promise.all` each run separate auto-committed queries, so a failure in between leaves credits destroyed or duplicated.",
  },
  {
    id: 260,
    type: "match",
    topic: "prisma",
    difficulty: "medium",
    prompt: "No row matches the `where` filter. Match each call to what happens.",
    left: [
      { id: "findUnique", label: "findUnique" },
      { id: "findUniqueOrThrow", label: "findUniqueOrThrow" },
      { id: "findMany", label: "findMany" },
      { id: "updateMany", label: "updateMany" },
    ],
    right: [
      { id: "r1", label: "resolves to null" },
      { id: "r2", label: "rejects with a not-found error" },
      { id: "r3", label: "resolves to []" },
      { id: "r4", label: "resolves to { count: 0 }" },
    ],
    pairs: { findUnique: "r1", findUniqueOrThrow: "r2", findMany: "r3", updateMany: "r4" },
    explanation:
      "Knowing which calls return an empty value and which throw tells you where null checks and error mapping belong. Note that single-record `update` and `delete` also throw when nothing matches, while their `...Many` versions just report a count of 0.",
  },
  {
    id: 261,
    type: "match",
    topic: "prisma",
    difficulty: "medium",
    prompt: "Match each schema attribute to its effect.",
    left: [
      { id: "index", label: "@@index([authorId])" },
      { id: "unique", label: "@@unique([orgId, slug])" },
      { id: "updated", label: "@updatedAt" },
      { id: "map", label: "@map(\"created_at\")" },
    ],
    right: [
      { id: "r1", label: "speeds up queries filtering by authorId" },
      { id: "r2", label: "makes each slug unique within an org" },
      { id: "r3", label: "Prisma Client sets the timestamp on every update" },
      { id: "r4", label: "maps the field to a differently named column" },
    ],
    pairs: { index: "r1", unique: "r2", updated: "r3", map: "r4" },
    explanation:
      "`@@index` and `@@unique` create database indexes (the second also enforces uniqueness), `@updatedAt` is filled in by Prisma Client rather than the database, and `@map` keeps camelCase in code while the column stays snake_case.",
  },
  {
    id: 262,
    type: "hotspot",
    topic: "prisma",
    difficulty: "medium",
    prompt:
      "Product rule: a slug only needs to be unique per author; two authors may both publish `hello-world`. Click the line that enforces the wrong rule.",
    code: `model Post {
  id       Int    @id @default(autoincrement())
  slug     String @unique
  title    String
  authorId Int
  author   User   @relation(fields: [authorId], references: [id])
  @@index([authorId])
}`,
    regions: [
      { id: "r1", label: "Line 2: id", startLine: 2, endLine: 2 },
      { id: "r2", label: "Line 3: slug", startLine: 3, endLine: 3 },
      { id: "r3", label: "Line 4: title", startLine: 4, endLine: 4 },
      { id: "r4", label: "Line 5: authorId", startLine: 5, endLine: 5 },
      { id: "r5", label: "Line 6: author relation", startLine: 6, endLine: 6 },
      { id: "r6", label: "Line 7: index", startLine: 7, endLine: 7 },
    ],
    correctRegionId: "r2",
    explanation:
      "`@unique` on `slug` makes it unique across all posts, so the second author's `hello-world` fails. Remove it and add `@@unique([authorId, slug])`. That composite index also covers lookups by `authorId`, which makes the separate `@@index` redundant.",
  },
  {
    id: 263,
    type: "hotspot",
    topic: "prisma",
    difficulty: "medium",
    prompt:
      "Finance must keep invoices for 7 years, but deleting a `User` silently deletes all of their invoices. Click the line responsible.",
    code: `model Invoice {
  id         Int      @id @default(autoincrement())
  amount     Decimal  @db.Decimal(12, 2)
  customerId Int
  customer   User     @relation(fields: [customerId], references: [id], onDelete: Cascade)
  createdAt  DateTime @default(now())
  @@index([customerId])
}`,
    regions: [
      { id: "r1", label: "Line 2: id", startLine: 2, endLine: 2 },
      { id: "r2", label: "Line 3: amount", startLine: 3, endLine: 3 },
      { id: "r3", label: "Line 4: customerId", startLine: 4, endLine: 4 },
      { id: "r4", label: "Line 5: customer relation", startLine: 5, endLine: 5 },
      { id: "r5", label: "Line 6: createdAt", startLine: 6, endLine: 6 },
      { id: "r6", label: "Line 7: index", startLine: 7, endLine: 7 },
    ],
    correctRegionId: "r4",
    explanation:
      "`onDelete: Cascade` tells the database to delete invoices with their user. Use `Restrict` (the default for a required relation) so the delete fails, or soft-delete users instead. Agents often add Cascade to make a foreign-key error go away, so check every cascade against data-retention rules.",
  },
  {
    id: 264,
    type: "output",
    topic: "prisma",
    difficulty: "medium",
    prompt:
      "The `user` table has 3 rows, and one of them has `email = 'a@x.com'`. This request did not include the `email` query parameter.\n\nWhat number is logged?",
    code: `const email = searchParams.get("email") ?? undefined;
const users = await prisma.user.findMany({
  where: { email },
});
console.log(users.length);`,
    accept: ["3"],
    explanation:
      "By default Prisma treats a key set to `undefined` as \"no filter\", so `where: { email: undefined }` matches every row. The same thing in a `deleteMany` or `updateMany` touches the whole table, so validate inputs before building filters.",
  },
  {
    id: 265,
    type: "output",
    topic: "prisma",
    difficulty: "medium",
    prompt:
      "The `user` table already has rows with emails 'a@x.com' and 'b@x.com' (`email` is `@unique`). What number is logged?",
    code: `const result = await prisma.user.createMany({
  data: [
    { email: "a@x.com" },
    { email: "c@x.com" },
    { email: "d@x.com" },
  ],
  skipDuplicates: true,
});
console.log(result.count);`,
    accept: ["2"],
    explanation:
      "`skipDuplicates` adds ON CONFLICT DO NOTHING, so the existing 'a@x.com' row is skipped and `count` reports only the rows actually inserted (c and d). Without it, the whole `createMany` would fail with a unique-constraint error.",
  },
];
