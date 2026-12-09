import type { QuizQuestion } from "../types.ts";

// Set: "Supabase & Postgres Security" (ids 641–657).
// Row Level Security, policies, keys and roles, signup triggers, connection pooling and client gotchas.
const sb = ["supabase"];

export const supabaseQuestions: QuizQuestion[] = [
  {
    id: 641,
    type: "single",
    topic: "supabase",
    difficulty: "easy",
    prompt:
      "An agent adds a `notes` table to a Supabase project in `public` with a plain `create table`, and the browser app reads it with `supabase-js` using the public anon key. Nobody turned on Row Level Security (RLS).\n\nWho can read and change every row in `notes`?",
    options: [
      { id: "a", label: "Only the user who created the table" },
      { id: "b", label: "Anyone who has the anon key, which ships in the browser bundle" },
      { id: "c", label: "Only signed-in users, because the API requires a login" },
      { id: "d", label: "Nobody, because tables are locked until a policy is written" },
    ],
    correctId: "b",
    explanation:
      "Supabase exposes `public` tables through an auto-generated API, and the anon key is public by design. With RLS off, the key is all anyone needs to read, edit or delete every row. RLS is the lock; the anon key is only the address of the door.",
    tags: { level: "junior", skill: "spot-the-flaw", domains: ["data", "security", "authn-authz"], keywords: [...sb, "rls", "anon key"] },
  },
  {
    id: 642,
    type: "single",
    topic: "supabase",
    difficulty: "easy",
    prompt:
      "RLS is enabled on `notes`, but no policy has been created yet. A signed-in user runs `supabase.from('notes').select('*')`.\n\nWhat comes back?",
    options: [
      { id: "a", label: "Every row, because the user is signed in" },
      { id: "b", label: "Only the rows the user created" },
      { id: "c", label: "An empty list and no error, because no policy allows anything" },
      { id: "d", label: "A server crash until a policy exists" },
    ],
    correctId: "c",
    explanation:
      "With RLS on and no policy, access is denied by default. A SELECT quietly returns zero rows rather than an error, which is why 'my data vanished' is the classic symptom of a missing policy. The table owner and the `service_role` key bypass RLS.",
    tags: { level: "junior", skill: "concept", domains: ["data", "security", "authn-authz"], keywords: [...sb, "rls", "default deny"] },
  },
  {
    id: 643,
    type: "multi",
    topic: "supabase",
    difficulty: "medium",
    prompt: "Which statements about `USING` and `WITH CHECK` in an RLS policy are true? (select all)",
    options: [
      { id: "a", label: "`USING` decides which existing rows a statement is allowed to see or touch" },
      { id: "b", label: "`WITH CHECK` validates the new row values written by an INSERT or UPDATE" },
      { id: "c", label: "An INSERT policy can use a `USING` clause but not `WITH CHECK`" },
      { id: "d", label: "An UPDATE policy with only `USING` also applies that test to the new row values" },
      { id: "e", label: "`WITH CHECK` limits which rows a SELECT returns" },
    ],
    correctIds: ["a", "b", "d"],
    explanation:
      "`USING` filters the rows that already exist; `WITH CHECK` tests the rows being written. An INSERT policy has no existing row, so it takes only `WITH CHECK`, and SELECT takes only `USING`. If an UPDATE policy omits `WITH CHECK`, PostgreSQL reuses the `USING` expression for the new values.",
    tags: { level: "mid", skill: "concept", domains: ["data", "security", "authn-authz"], keywords: [...sb, "rls", "policy"] },
  },
  {
    id: 644,
    type: "snippet",
    topic: "supabase",
    difficulty: "medium",
    prompt:
      "Each note has a `user_id uuid` column. Which policy lets a signed-in user read only their own notes?",
    snippets: [
      {
        id: "a",
        code: `create policy "read own notes" on notes
  for select to authenticated
  using (user_id = auth.uid());`,
      },
      {
        id: "b",
        code: `create policy "read own notes" on notes
  for select to authenticated
  using (auth.uid() is not null);`,
      },
      {
        id: "c",
        code: `create policy "read own notes" on notes
  for select to authenticated
  with check (user_id = auth.uid());`,
      },
      {
        id: "d",
        code: `create policy "read own notes" on notes
  for select to authenticated
  using (true);`,
      },
    ],
    correctId: "a",
    explanation:
      "`auth.uid()` returns the id from the caller's JWT, so comparing it to `user_id` keeps each user to their own rows. Option b and d let every signed-in user read every row, and c is rejected because a SELECT policy takes `USING`, not `WITH CHECK`.",
    tags: { level: "mid", skill: "build", domains: ["data", "security", "authn-authz"], keywords: [...sb, "rls", "auth.uid"] },
  },
  {
    id: 645,
    type: "hotspot",
    topic: "supabase",
    difficulty: "hard",
    prompt:
      "Product rule: users may read, create and edit only their own notes. Click the policy that breaks the rule.",
    code: `create policy "read own" on notes for select to authenticated
  using (user_id = (select auth.uid()));
create policy "insert notes" on notes for insert to authenticated
  with check (true);
create policy "update own" on notes for update to authenticated
  using (user_id = (select auth.uid()));`,
    regions: [
      { id: "r1", label: "Lines 1-2: read policy", startLine: 1, endLine: 2 },
      { id: "r2", label: "Lines 3-4: insert policy", startLine: 3, endLine: 4 },
      { id: "r3", label: "Lines 5-6: update policy", startLine: 5, endLine: 6 },
    ],
    correctRegionId: "r2",
    explanation:
      "`with check (true)` accepts any new row, so a user can insert a note with someone else's `user_id`. The insert policy should be `with check (user_id = (select auth.uid()))`. The other two correctly tie rows to the caller; the update policy also checks the new values because PostgreSQL reuses `USING` when `WITH CHECK` is omitted.",
    tags: { level: "senior", skill: "spot-the-flaw", domains: ["data", "security", "authn-authz"], keywords: [...sb, "rls", "with check"] },
  },
  {
    id: 646,
    type: "boolean",
    topic: "supabase",
    difficulty: "medium",
    prompt:
      "A view in `public` is built over an RLS-protected table. True or false: callers of the view are automatically limited by the table's RLS policies.",
    correct: false,
    explanation:
      "By default a view runs with its owner's rights, and the owner (usually `postgres`) bypasses RLS, so the view can expose every row through the API. On PostgreSQL 15 and later create it with `security_invoker = true` so the caller's rights, and the policies, apply.",
    tags: { level: "senior", skill: "spot-the-flaw", domains: ["data", "security"], keywords: [...sb, "rls", "view", "security_invoker"] },
  },
  {
    id: 647,
    type: "single",
    topic: "supabase",
    difficulty: "medium",
    prompt:
      "A browser call fails with an RLS error. To make it work, an agent puts the `service_role` key in `NEXT_PUBLIC_SUPABASE_KEY` and the error disappears.\n\nWhat should a reviewer do?",
    options: [
      { id: "a", label: "Approve it, because the error is gone and users are signed in anyway" },
      { id: "b", label: "Reject it, rotate the key, and fix the policy or move the privileged call to server code" },
      { id: "c", label: "Approve it if the variable is hidden from the repository with .gitignore" },
      { id: "d", label: "Ask for the key to be base64-encoded before it is bundled" },
    ],
    correctId: "b",
    explanation:
      "`NEXT_PUBLIC_` values are compiled into the browser bundle, so the key that bypasses every policy is now public. Treat it as leaked and rotate it, then fix the missing policy, or run the privileged work in a server-only route. Hiding it from git or encoding it does nothing once it ships to the browser.",
    tags: { level: "mid", skill: "spot-the-flaw", domains: ["security", "config-env", "data"], keywords: [...sb, "service_role", "secrets"] },
  },
  {
    id: 648,
    type: "match",
    topic: "supabase",
    difficulty: "medium",
    prompt: "Match each credential to what it is and where it belongs.",
    left: [
      { id: "anon", label: "Anon key" },
      { id: "service", label: "service_role key" },
      { id: "jwt", label: "User access token (JWT)" },
      { id: "conn", label: "Postgres connection string" },
    ],
    right: [
      { id: "r1", label: "Public in the browser; safe only because RLS limits it" },
      { id: "r2", label: "Bypasses RLS; trusted server code only" },
      { id: "r3", label: "Proves who is signed in; `auth.uid()` reads it in policies" },
      { id: "r4", label: "Direct database login for the server, ORM and migrations" },
    ],
    pairs: { anon: "r1", service: "r2", jwt: "r3", conn: "r4" },
    explanation:
      "The anon key is a public identifier, the signed-in user's JWT is what policies actually look at, and the `service_role` key plus the database password are full-power secrets that never belong in the browser.",
    tags: { level: "mid", skill: "concept", domains: ["security", "authn-authz", "config-env"], keywords: [...sb, "anon key", "service_role", "jwt"] },
  },
  {
    id: 649,
    type: "single",
    topic: "supabase",
    difficulty: "hard",
    prompt:
      "An admin-only policy checks `auth.jwt() -> 'user_metadata' ->> 'role' = 'admin'`. The app lets users edit their own profile through `supabase.auth.updateUser({ data: {...} })`.\n\nWhat is the problem?",
    options: [
      { id: "a", label: "Nothing; the JWT is signed, so every claim in it is trustworthy" },
      { id: "b", label: "Any user can set `role: 'admin'` in their own `user_metadata` and become an admin" },
      { id: "c", label: "`auth.jwt()` is slow, so the check should call the database instead" },
      { id: "d", label: "`user_metadata` is never included in the JWT" },
    ],
    correctId: "b",
    explanation:
      "The signature only proves Supabase issued the token, not that the user was not the one who wrote the claim. `user_metadata` is editable by the user. Put authorization data in `app_metadata`, which only server code can change, or in a roles table that users cannot write.",
    tags: { level: "senior", skill: "spot-the-flaw", domains: ["security", "authn-authz", "data"], keywords: [...sb, "jwt", "user_metadata", "app_metadata", "privilege escalation"] },
  },
  {
    id: 650,
    type: "single",
    topic: "supabase",
    difficulty: "medium",
    prompt:
      "The app needs a display name and avatar for every signed-up user. Supabase keeps credentials in the `auth.users` table, which the API does not expose.\n\nWhat is the usual design?",
    options: [
      { id: "a", label: "Add columns to `auth.users` and read them from the browser" },
      { id: "b", label: "Create `public.profiles` with `id uuid references auth.users(id) on delete cascade`, fill it from a trigger on signup, and protect it with RLS" },
      { id: "c", label: "Store the profile as a JSON string in localStorage" },
      { id: "d", label: "Copy the user's password hash into `profiles` so the app can verify it" },
    ],
    correctId: "b",
    explanation:
      "Keep your own columns in a table you control. The foreign key ties each profile to its user and `on delete cascade` cleans up when the user is removed. A trigger on `auth.users` creates the row at signup, and RLS decides who may read or edit it. Never edit `auth.users` or copy credentials out of it.",
    tags: { level: "mid", skill: "design", domains: ["data", "authn-authz"], keywords: [...sb, "profiles", "trigger", "auth.users"] },
  },
  {
    id: 651,
    type: "single",
    topic: "supabase",
    difficulty: "medium",
    prompt:
      "A Next.js app on serverless functions uses Prisma against Supabase Postgres. Under traffic the logs fill with `too many clients already` errors, though each request runs only a couple of queries.\n\nWhat is the best fix?",
    options: [
      { id: "a", label: "Raise the database's `max_connections` until the errors stop" },
      { id: "b", label: "Point the app's runtime URL at the connection pooler and keep a direct connection for migrations" },
      { id: "c", label: "Open a fresh client inside every query so connections close immediately" },
      { id: "d", label: "Disable RLS so each query does less work" },
    ],
    correctId: "b",
    explanation:
      "Every serverless instance opens its own connections, so a spike can exhaust Postgres. A pooler (Supavisor, in transaction mode) multiplexes many app connections onto a few database ones. Migrations need session features, so they keep using a direct or session-mode connection.",
    tags: { level: "mid", skill: "incident", domains: ["data", "architecture", "config-env"], keywords: [...sb, "pooler", "supavisor", "connection limit", "serverless"] },
  },
  {
    id: 652,
    type: "multi",
    topic: "supabase",
    difficulty: "hard",
    prompt:
      "Your app connects through a pooler in transaction mode. Which of these can you NOT rely on? (select all)",
    options: [
      { id: "a", label: "A `SET search_path` (or other session setting) lasting across later transactions" },
      { id: "b", label: "A session-level advisory lock held across several transactions" },
      { id: "c", label: "A `BEGIN ... COMMIT` block running all its statements on one connection" },
      { id: "d", label: "`LISTEN` / `NOTIFY` subscriptions that stay attached to your session" },
      { id: "e", label: "An ordinary `SELECT` returning rows" },
    ],
    correctIds: ["a", "b", "d"],
    explanation:
      "In transaction mode your connection is lent out only for the duration of one transaction, then handed to someone else. Anything tied to the session (settings, session advisory locks, LISTEN) is lost or lands on a different client. A single transaction and ordinary queries work fine.",
    tags: { level: "senior", skill: "concept", domains: ["data", "architecture"], keywords: [...sb, "pooler", "transaction mode", "advisory lock"] },
  },
  {
    id: 653,
    type: "boolean",
    topic: "supabase",
    difficulty: "easy",
    prompt:
      "True or false: `supabase.from('profiles').select('*').eq('id', id).single()` returns `null` data with no error when no profile matches.",
    correct: false,
    explanation:
      "`.single()` expects exactly one row, so zero rows (or more than one) comes back as an error. When 'not found' is normal, use `.maybeSingle()`, which returns `null` for no match. Unhandled, that error becomes a confusing crash on a perfectly valid page.",
    tags: { level: "junior", skill: "concept", domains: ["data", "frontend"], keywords: [...sb, "supabase-js", "single", "maybeSingle"] },
  },
  {
    id: 654,
    type: "fill",
    topic: "supabase",
    difficulty: "medium",
    prompt:
      "A report built with `supabase.from('orders').select('*')` on a 50,000-row table shows only some of the rows, with no error. By default, what is the most rows the Supabase API returns for one request? (number)",
    accept: ["1000", "1,000"],
    placeholder: "number",
    explanation:
      "The API caps a response at 1,000 rows by default, and it does so silently. Page through the data with `.range(from, to)`, or aggregate in the database with SQL or a view, instead of fetching everything to the client.",
    tags: { level: "mid", skill: "concept", domains: ["data"], keywords: [...sb, "supabase-js", "pagination", "max rows"] },
  },
  {
    id: 655,
    type: "order",
    topic: "supabase",
    difficulty: "medium",
    prompt:
      "An agent is adding a new user-owned table to a Supabase project.\n\nOrder the steps to ship it safely.",
    items: [
      { id: "create", label: "Create the table in a migration file" },
      { id: "rls", label: "Enable row level security on it" },
      { id: "policies", label: "Write a policy for each operation the app needs" },
      { id: "test", label: "Test as an `authenticated` user and as `anon`" },
    ],
    correctOrder: ["create", "rls", "policies", "test"],
    explanation:
      "Create the table in a reviewed migration, turn RLS on straight away so it is never open, add only the policies the app needs, and then prove it works for a real signed-in user and fails for anonymous access. Testing with the `service_role` key proves nothing because it skips RLS.",
    tags: { level: "mid", skill: "build", domains: ["data", "security", "release-engineering"], keywords: [...sb, "rls", "migrations", "checklist"] },
  },
  {
    id: 656,
    type: "multi",
    topic: "supabase",
    difficulty: "hard",
    prompt:
      "A policy `using (user_id = auth.uid())` is slow on a table with two million rows. Which changes help? (select all)",
    options: [
      { id: "a", label: "Add an index on `user_id`" },
      { id: "b", label: "Write `(select auth.uid())` so the function is evaluated once per statement, not once per row" },
      { id: "c", label: "Turn RLS off and filter by user in the client" },
      { id: "d", label: "Add `to authenticated` so other roles skip the policy" },
      { id: "e", label: "Change the policy to `using (true)` and rely on the app's `.eq('user_id', ...)`" },
    ],
    correctIds: ["a", "b", "d"],
    explanation:
      "Policies run on every row a query touches, so give them an index to use, cache the function call with a `select` wrapper, and scope them to the roles that need them. Turning RLS off or using `true` makes it fast by removing the protection; a client-side filter can be edited by anyone.",
    tags: { level: "senior", skill: "tradeoff", domains: ["data", "security"], keywords: [...sb, "rls", "performance", "index"] },
  },
  {
    id: 657,
    type: "snippet",
    topic: "supabase",
    difficulty: "hard",
    prompt:
      "Users belong to teams through `team_members(team_id, user_id)`. Each note has a `team_id`. Which policy lets a user read only the notes of teams they belong to?",
    snippets: [
      {
        id: "a",
        code: `using (
  team_id in (
    select team_id from team_members
    where user_id = (select auth.uid())
  )
)`,
      },
      {
        id: "b",
        code: `using (
  exists (
    select 1 from team_members
    where team_members.team_id = notes.team_id
  )
)`,
      },
      {
        id: "c",
        code: `using (team_id = auth.uid())`,
      },
      {
        id: "d",
        code: `using (
  user_id in (select user_id from team_members)
)`,
      },
    ],
    correctId: "a",
    explanation:
      "Look up the caller's own memberships and allow notes whose team is in that list. Option b never says whose membership it is, so any signed-in user passes for any team that has a member. Option c compares a team id to a user id, and option d matches any note written by any team member.",
    tags: { level: "senior", skill: "build", domains: ["data", "security", "authn-authz", "multi-tenancy"], keywords: [...sb, "rls", "multi-tenant", "membership"] },
  },
];
