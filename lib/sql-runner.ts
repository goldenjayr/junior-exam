import type { Problem } from "./problems.ts";
import type { RunResult, TestResult } from "./runner.ts";

function deepEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null)
    return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a) && Array.isArray(b))
    return a.length === b.length && a.every((v, i) => deepEqual(v, b[i]));
  const ka = Object.keys(a);
  const kb = Object.keys(b);
  return (
    ka.length === kb.length &&
    ka.every(
      (k) =>
        Object.hasOwn(b, k) &&
        deepEqual(
          (a as Record<string, unknown>)[k],
          (b as Record<string, unknown>)[k]
        )
    )
  );
}

/** Normalize PGlite row values (e.g. bigint) for deepEqual with JSON-ish expected. */
function normalizeRows(rows: Record<string, unknown>[]): Record<string, unknown>[] {
  return rows.map((row) => {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(row)) {
      if (typeof v === "bigint") {
        out[k] = Number(v);
      } else if (typeof v === "string" && /^[+-]?\d+\.\d+$/.test(v)) {
        const [integer, fraction] = v.split(".");
        const trimmedFraction = fraction.replace(/0+$/, "");
        out[k] = trimmedFraction ? `${integer}.${trimmedFraction}` : integer;
      } else {
        out[k] = v;
      }
    }
    return out;
  });
}

function isolationError(): Error {
  return new Error(
    "Postgres (PGlite) needs SharedArrayBuffer. This page is not cross-origin isolated — deploy with Cross-Origin-Opener-Policy: same-origin and Cross-Origin-Embedder-Policy: require-corp (localhost works without them)."
  );
}

type RawTest = { rows?: unknown[]; verifyRows?: unknown[]; error?: string };
type SqlTest = Problem["tests"][number];

/** Node (tests): run PGlite in-process; the package loader resolves its wasm. */
async function execInProcess(tests: SqlTest[], code: string): Promise<RawTest[]> {
  const { PGlite } = await import("@electric-sql/pglite");
  const out: RawTest[] = [];
  for (const t of tests) {
    const db = await PGlite.create();
    try {
      if (t.setupSql) await db.exec(t.setupSql);
      const rows = (await db.query(code)).rows ?? [];
      const verifyRows = t.verifySql ? (await db.query(t.verifySql)).rows : undefined;
      out.push({ rows, verifyRows });
    } catch (error) {
      out.push({ error: error instanceof Error ? error.message : String(error) });
    } finally {
      await db.close?.();
    }
  }
  return out;
}

export const SQL_QUERY_TIMEOUT_MS = 8_000;
// First run downloads PGlite's wasm (~10MB); creating each DB + setup gets its own budget.
export const SQL_LOAD_TIMEOUT_MS = 60_000;
export const SQL_TIMEOUT_ERROR = `Query took longer than ${SQL_QUERY_TIMEOUT_MS / 1000}s and was stopped. Check for an infinite loop (e.g. WITH RECURSIVE without a stop condition).`;

/**
 * Browser: run PGlite in public/sql-worker.js (which loads the /public ESM build —
 * Turbopack mangles PGlite's Emscripten glue) and terminate it when a query runs
 * past SQL_QUERY_TIMEOUT_MS, so a runaway query can't freeze the exam tab.
 */
function execInWorker(tests: SqlTest[], code: string): Promise<RawTest[]> {
  return new Promise((resolve) => {
    const out: RawTest[] = [];
    const worker = new Worker("/sql-worker.js", { type: "module" });
    let timer: ReturnType<typeof setTimeout> | undefined;
    const finish = (error?: string) => {
      clearTimeout(timer);
      worker.terminate();
      const first = out.length;
      for (let i = first; i < tests.length; i++)
        out.push({
          error: !error ? "No result" : i === first ? error : "Not run: an earlier test was stopped.",
        });
      resolve(out);
    };
    const arm = (ms: number, error: string) => {
      clearTimeout(timer);
      timer = setTimeout(() => finish(error), ms);
    };
    const loadError = "Postgres took too long to start — check your network connection and try again.";
    worker.onmessage = ({ data }) => {
      if (data?.type === "query") arm(SQL_QUERY_TIMEOUT_MS, SQL_TIMEOUT_ERROR);
      else if (data?.type === "result") {
        out[data.index] = { rows: data.rows, verifyRows: data.verifyRows, error: data.error };
        arm(SQL_LOAD_TIMEOUT_MS, loadError);
      } else if (data?.type === "done") finish();
    };
    worker.onerror = (e) => finish(`Postgres failed to load: ${e.message || "worker error"}`);
    arm(SQL_LOAD_TIMEOUT_MS, loadError);
    worker.postMessage({
      code,
      tests: tests.map((t) => ({ setupSql: t.setupSql, verifySql: t.verifySql })),
    });
  });
}

function gradeTest(testCase: SqlTest, raw: RawTest): TestResult {
  if (raw.error !== undefined || !raw.rows)
    return { test: testCase, passed: false, error: raw.error ?? "No result" };
  const actual = normalizeRows(raw.rows as Record<string, unknown>[]);
  const resultPassed = deepEqual(actual, testCase.expected);
  const verificationPassed =
    !testCase.verifySql ||
    deepEqual(
      normalizeRows((raw.verifyRows ?? []) as Record<string, unknown>[]),
      testCase.verifyExpected
    );
  const passed = resultPassed && verificationPassed;
  return {
    test: testCase,
    passed,
    actual,
    error: passed
      ? undefined
      : resultPassed
        ? "Verification rows did not match expected"
        : "Result rows did not match expected",
  };
}

export async function runSqlProblem(
  problem: Problem,
  code: string
): Promise<RunResult> {
  // Fail fast on staging/prod misconfig instead of hanging on "Starting Postgres…".
  if (
    typeof window !== "undefined" &&
    typeof SharedArrayBuffer === "undefined"
  ) {
    return {
      status: "error",
      tests: [],
      error: isolationError().message,
      efficiency: "na",
    };
  }

  const raw =
    typeof window === "undefined"
      ? await execInProcess(problem.tests, code)
      : await execInWorker(problem.tests, code);
  const tests = problem.tests.map((t, i) => gradeTest(t, raw[i] ?? { error: "No result" }));

  if (tests.some((t) => t.error && !t.passed && t.actual === undefined)) {
    const first = tests.find((t) => t.error);
    const allSetupErrors = tests.every((t) => !t.passed && t.actual === undefined);
    if (allSetupErrors && tests.length === 1) {
      return {
        status: "error",
        tests,
        error: first?.error,
        efficiency: "na",
      };
    }
  }

  const status = tests.every((t) => t.passed)
    ? "passed"
    : tests.every((t) => t.actual === undefined)
      ? "error"
      : "failed";

  return {
    status,
    tests,
    error: status === "error" ? tests.find((t) => t.error)?.error : undefined,
    efficiency: "na",
  };
}
