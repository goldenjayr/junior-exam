/* public/sql-worker.js — module worker. Runs PGlite off the main thread so the
 * page can terminate a runaway query (e.g. unbounded WITH RECURSIVE).
 * Protocol: in  { code, tests: [{ setupSql?, verifySql? }] }
 *           out { type: "query", index }                       user query starting
 *               { type: "result", index, rows?, verifyRows?, error? }
 *               { type: "done" }
 */
const pglite = import(`${self.location.origin}/pglite/index.js`);

const message = (error) => (error instanceof Error ? error.message : String(error));

self.onmessage = async ({ data: { code, tests } }) => {
  for (let index = 0; index < tests.length; index++) {
    const t = tests[index];
    let db;
    try {
      const { PGlite } = await pglite;
      db = await PGlite.create();
      if (t.setupSql) await db.exec(t.setupSql);
      self.postMessage({ type: "query", index });
      const result = await db.query(code);
      const verifyRows = t.verifySql ? (await db.query(t.verifySql)).rows : undefined;
      self.postMessage({ type: "result", index, rows: result.rows ?? [], verifyRows });
    } catch (error) {
      self.postMessage({ type: "result", index, error: message(error) });
    } finally {
      await db?.close?.();
    }
  }
  self.postMessage({ type: "done" });
};
