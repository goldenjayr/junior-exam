import type { QuizQuestion } from "../types.ts";

export const nodejsQuestions: QuizQuestion[] = [
  {
    id: 151,
    type: "single",
    topic: "nodejs",
    difficulty: "easy",
    prompt:
      "What does this print when run with `node check.mjs`?\n\n```js\nconsole.log(typeof window, typeof globalThis.process);\n```",
    options: [
      { id: "a", label: "`object object`" },
      { id: "b", label: "`undefined undefined`" },
      { id: "c", label: "`object undefined`" },
      { id: "d", label: "`undefined object`" },
    ],
    correctId: "d",
    explanation:
      "Node runs JavaScript on V8 without a browser, so there is no `window` or DOM. It adds its own globals such as `process` instead, which is why browser-only code crashes on the server.",
  },
  {
    id: 152,
    type: "single",
    topic: "nodejs",
    difficulty: "easy",
    prompt:
      "What does this print when run as `node greet.js Ada`?\n\n```js\n// greet.js\nconsole.log(process.argv[2]);\n```",
    options: [
      { id: "a", label: "`/path/to/greet.js`" },
      { id: "b", label: "`Ada`" },
      { id: "c", label: "`undefined`" },
      { id: "d", label: "`greet.js Ada`" },
    ],
    correctId: "b",
    explanation:
      "`process.argv` holds the node executable path, then the script path, then your arguments, so the first user argument is at index 2. Index 1 would give the script path.",
  },
  {
    id: 153,
    type: "single",
    topic: "nodejs",
    difficulty: "medium",
    prompt:
      "`package.json` contains `\"type\": \"module\"`. What happens when you run `node index.js`?\n\n```js\n// index.js\nconst fs = require(\"node:fs\");\nconsole.log(fs.existsSync(\"data.json\"));\n```",
    options: [
      { id: "a", label: "It works, because Node supports both module systems in every `.js` file" },
      { id: "b", label: "It logs a deprecation warning, then works" },
      { id: "c", label: "It throws `ReferenceError: require is not defined in ES module scope`" },
      { id: "d", label: "It throws `SyntaxError: Cannot use import statement outside a module`" },
    ],
    correctId: "c",
    explanation:
      "`\"type\": \"module\"` makes `.js` files ES modules, which have no `require`. Use `import fs from \"node:fs\"`, or rename the file to `.cjs`; the `SyntaxError` option is the opposite mistake, `import` in a CommonJS file.",
  },
  {
    id: 154,
    type: "single",
    topic: "nodejs",
    difficulty: "medium",
    prompt:
      "A client requests `GET /users` from this server. What happens?\n\n```js\nimport http from \"node:http\";\n\nhttp.createServer((req, res) => {\n  if (req.url === \"/health\") {\n    res.writeHead(200);\n    res.end(\"ok\");\n  }\n}).listen(3000);\n```",
    options: [
      { id: "a", label: "Node sends a 404 because no branch matched" },
      { id: "b", label: "The request hangs because no response is ever ended" },
      { id: "c", label: "Node sends an empty 200 response automatically when the handler returns" },
      { id: "d", label: "The server crashes with an unhandled error" },
    ],
    correctId: "b",
    explanation:
      "Raw `http` sends nothing on its own: until a handler calls `res.end()`, the client waits until it or a server timeout gives up. Every code path needs a response, for example a final `res.writeHead(404).end()`.",
  },
  {
    id: 155,
    type: "single",
    topic: "nodejs",
    difficulty: "hard",
    prompt:
      "In what order are the lines logged?\n\n```js\nconst fs = require(\"node:fs\");\n\nfs.readFile(__filename, () => {\n  setTimeout(() => console.log(\"timeout\"), 0);\n  setImmediate(() => console.log(\"immediate\"));\n  process.nextTick(() => console.log(\"tick\"));\n  Promise.resolve().then(() => console.log(\"promise\"));\n});\n```",
    options: [
      { id: "a", label: "`tick, promise, immediate, timeout`" },
      { id: "b", label: "`promise, tick, timeout, immediate`" },
      { id: "c", label: "`tick, promise, timeout, immediate`" },
      { id: "d", label: "`timeout, immediate, tick, promise`" },
    ],
    correctId: "a",
    explanation:
      "After a callback, Node drains the `nextTick` queue and then promise microtasks. The I/O callback runs in the poll phase, so the check phase (`setImmediate`) comes before the next timers phase; outside an I/O callback, `timeout` and `immediate` can come in either order.",
  },
  {
    id: 156,
    type: "multi",
    topic: "nodejs",
    difficulty: "easy",
    prompt:
      "A coding agent adds dependencies to a fresh project. Which of these imports work with no `npm install`? (select all)",
    options: [
      { id: "a", label: "`import { readFile } from \"node:fs/promises\"`" },
      { id: "b", label: "`import path from \"node:path\"`" },
      { id: "c", label: "`import express from \"express\"`" },
      { id: "d", label: "`import { test } from \"node:test\"`" },
      { id: "e", label: "`import \"dotenv/config\"`" },
    ],
    correctIds: ["a", "b", "d"],
    explanation:
      "Modules with the `node:` prefix ship with Node, including the `node:test` runner. Express and dotenv are npm packages; Node can also load `.env` files itself with `--env-file`.",
  },
  {
    id: 157,
    type: "multi",
    topic: "nodejs",
    difficulty: "medium",
    prompt: "Which statements about `package.json` are true? (select all)",
    options: [
      { id: "a", label: "`\"^1.4.2\"` accepts `1.9.0` but not `2.0.0`" },
      { id: "b", label: "`\"~1.4.2\"` accepts `1.5.0`" },
      { id: "c", label: "`\"type\": \"module\"` makes `.js` files load as ES modules" },
      { id: "d", label: "`npm install --omit=dev` skips `devDependencies`" },
      { id: "e", label: "`package-lock.json` should be in `.gitignore`" },
    ],
    correctIds: ["a", "c", "d"],
    explanation:
      "Caret allows minor and patch updates, while tilde allows only patch updates (`>=1.4.2 <1.5.0`). Commit the lockfile so every install and CI run gets the same dependency tree.",
  },
  {
    id: 158,
    type: "multi",
    topic: "nodejs",
    difficulty: "medium",
    prompt:
      "The app runs with `DEBUG=true TIMEOUT_MS=500`. Which statements are true? (select all)\n\n```js\nconst port = process.env.PORT || 3000;\nconst debug = process.env.DEBUG === true;\nconst timeout = process.env.TIMEOUT_MS + 1000;\n```",
    options: [
      { id: "a", label: "Every value in `process.env` is a string (or `undefined`)" },
      { id: "b", label: "`debug` is `false` even though `DEBUG=true` is set" },
      { id: "c", label: "`timeout` is `1500`" },
      { id: "d", label: "`node --env-file=.env app.js` loads `.env` without the dotenv package" },
    ],
    correctIds: ["a", "b", "d"],
    explanation:
      "Env vars are strings, so `\"true\" === true` is false and `\"500\" + 1000` is the string `\"5001000\"`. Parse them: `DEBUG === \"true\"` and `Number(TIMEOUT_MS)`.",
  },
  {
    id: 159,
    type: "boolean",
    topic: "nodejs",
    difficulty: "easy",
    prompt:
      "True or false: in current Node versions, this ES module works without installing any package.\n\n```js\nconst res = await fetch(\"https://api.example.com/status\");\nconsole.log(res.status);\n```",
    correct: true,
    explanation:
      "Node 18+ ships a global `fetch`, and ES modules allow top-level `await`. An agent that adds `node-fetch` or `axios` just for this is adding a dependency you don't need.",
  },
  {
    id: 160,
    type: "boolean",
    topic: "nodejs",
    difficulty: "medium",
    prompt:
      "True or false: because `hashAll` is `async`, calling it doesn't stop other requests from being handled.\n\n```js\nasync function hashAll(passwords) {\n  return passwords.map(p => slowSyncHash(p)); // CPU-heavy, synchronous\n}\n```",
    correct: false,
    explanation:
      "`async` only wraps the return value in a promise; the body still runs synchronously on the one JavaScript thread, blocking timers and other requests. Use an async API (e.g. `crypto.scrypt`) or a worker thread.",
  },
  {
    id: 161,
    type: "boolean",
    topic: "nodejs",
    difficulty: "easy",
    prompt:
      "True or false: in CI, `npm ci` installs exactly the versions in `package-lock.json` and fails if the lockfile is out of sync with `package.json`.",
    correct: true,
    explanation:
      "`npm ci` never rewrites the lockfile, which makes builds reproducible. `npm install` may update the lockfile to match `package.json` instead.",
  },
  {
    id: 162,
    type: "fill",
    topic: "nodejs",
    difficulty: "easy",
    prompt:
      "Fill in the property that holds environment variables.\n\n```js\nconst { PORT = \"3000\", DATABASE_URL } = process.____;\n```",
    accept: ["env"],
    placeholder: "property",
    explanation:
      "`process.env` holds the environment as strings. Reading config from it keeps secrets and per-environment settings out of the source code.",
  },
  {
    id: 163,
    type: "fill",
    topic: "nodejs",
    difficulty: "medium",
    prompt:
      "In an ES module, `__dirname` is not defined. Fill in the modern replacement (Node 20.11+).\n\n```js\nimport path from \"node:path\";\nconst configPath = path.join(import.meta.____, \"config.json\");\n```",
    accept: ["dirname"],
    placeholder: "property",
    explanation:
      "`import.meta.dirname` and `import.meta.filename` replace the CommonJS `__dirname` and `__filename`. On older Node you needed `path.dirname(fileURLToPath(import.meta.url))`.",
  },
  {
    id: 164,
    type: "fill",
    topic: "nodejs",
    difficulty: "medium",
    prompt:
      "A review comment says this call can hang forever. Fill in the static method that aborts it after 5 seconds.\n\n```js\nconst res = await fetch(url, { signal: AbortSignal.____(5000) });\n```",
    accept: ["timeout"],
    placeholder: "method",
    explanation:
      "`AbortSignal.timeout(ms)` returns a signal that aborts with a `TimeoutError`. `fetch` has no default timeout, so a slow upstream can hold a request open indefinitely.",
  },
  {
    id: 165,
    type: "order",
    topic: "nodejs",
    difficulty: "medium",
    prompt: "Order what happens to a JSON `POST /users` request in an Express app:",
    items: [
      { id: "arrive", label: "The request reaches the app's middleware stack" },
      { id: "middleware", label: "`express.json()` parses the body into `req.body`" },
      { id: "route", label: "The route handler validates `req.body`" },
      { id: "respond", label: "`res.status(201).json(user)` sends the response" },
    ],
    correctOrder: ["arrive", "middleware", "route", "respond"],
    explanation:
      "Middleware runs in the order it was registered, so the body parser must come before the route. If `app.use(express.json())` were registered after it, `req.body` would be `undefined` in the handler.",
  },
  {
    id: 166,
    type: "order",
    topic: "nodejs",
    difficulty: "easy",
    prompt: "Order the steps to start a new Node project:",
    items: [
      { id: "init", label: "`npm init -y` to create package.json" },
      { id: "install", label: "`npm install express` to add a dependency" },
      { id: "script", label: "Add a `\"start\"` script to package.json" },
      { id: "start", label: "`npm start` to run it" },
    ],
    correctOrder: ["init", "install", "script", "start"],
    explanation:
      "`npm install` needs a package.json to record the dependency in, and `npm start` runs whatever the `start` script says.",
  },
  {
    id: 167,
    type: "snippet",
    topic: "nodejs",
    difficulty: "easy",
    prompt: "Which snippet makes a working `node:http` server that answers every request with Hello?",
    snippets: [
      {
        id: "a",
        code: `import http from "node:http";
http.createServer((req, res) => {
  res.send("Hello");
}).listen(3000);`,
      },
      {
        id: "b",
        code: `import http from "node:http";
http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/plain" });
  res.write("Hello");
}).listen(3000);`,
      },
      {
        id: "c",
        code: `import http from "node:http";
http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/plain" });
  res.end("Hello");
}).listen(3000);`,
      },
    ],
    correctId: "c",
    explanation:
      "`res.end()` finishes the response. `res.write` without `end` leaves the client waiting, and `res.send` is Express's API, so plain `http` throws `res.send is not a function`.",
  },
  {
    id: 168,
    type: "snippet",
    topic: "nodejs",
    difficulty: "medium",
    prompt: "Which snippet reads `notes.txt` as text without blocking the event loop?",
    snippets: [
      {
        id: "a",
        code: `import fs from "node:fs";
const text = await fs.readFile("notes.txt", "utf8");`,
      },
      {
        id: "b",
        code: `import { readFile } from "node:fs/promises";
const text = await readFile("notes.txt", "utf8");`,
      },
      {
        id: "c",
        code: `import { readFile } from "node:fs/promises";
const text = readFile("notes.txt").toString();`,
      },
    ],
    correctId: "b",
    explanation:
      "`fs/promises` returns a promise you can `await`. The `node:fs` version expects a callback and throws `ERR_INVALID_ARG_TYPE` without one, and calling `.toString()` on the un-awaited promise gives `\"[object Promise]\"`.",
  },
  {
    id: 169,
    type: "match",
    topic: "nodejs",
    difficulty: "easy",
    prompt: "Match each core module to its use.",
    left: [
      { id: "fs", label: "node:fs" },
      { id: "path", label: "node:path" },
      { id: "http", label: "node:http" },
      { id: "crypto", label: "node:crypto" },
    ],
    right: [
      { id: "r1", label: "read and write files" },
      { id: "r2", label: "join and resolve file paths" },
      { id: "r3", label: "HTTP server and client primitives" },
      { id: "r4", label: "hashing, random bytes, and `randomUUID()`" },
    ],
    pairs: { fs: "r1", path: "r2", http: "r3", crypto: "r4" },
    explanation:
      "These built-ins cover most everyday server work without extra packages. `node:crypto` also provides secure random values, which `Math.random()` does not.",
  },
  {
    id: 170,
    type: "match",
    topic: "nodejs",
    difficulty: "medium",
    prompt: "Match each API situation to the status code the handler should send.",
    left: [
      { id: "created", label: "A new user was saved" },
      { id: "invalid", label: "The JSON body is missing a required field" },
      { id: "noauth", label: "No auth token was sent" },
      { id: "forbidden", label: "The token is valid but the user isn't an admin" },
      { id: "crash", label: "The database threw an unexpected error" },
    ],
    right: [
      { id: "r1", label: "201" },
      { id: "r2", label: "400" },
      { id: "r3", label: "401" },
      { id: "r4", label: "403" },
      { id: "r5", label: "500" },
    ],
    pairs: { created: "r1", invalid: "r2", noauth: "r3", forbidden: "r4", crash: "r5" },
    explanation:
      "401 means \"we don't know who you are\" and 403 means \"we know, and you're not allowed\". 4xx codes blame the request, and 5xx codes blame the server.",
  },
  {
    id: 171,
    type: "hotspot",
    topic: "nodejs",
    difficulty: "medium",
    prompt: "Under load, every request to this server gets slower. Click the line that blocks the event loop.",
    code: `server.on("request", async (req, res) => {
  const user = await db.findUser(req.headers["x-user-id"]);
  const report = fs.readFileSync("./reports/big.json", "utf8");
  res.setHeader("Content-Type", "application/json");
  res.end(report);
});`,
    regions: [
      { id: "r1", label: "Line 1: async request handler", startLine: 1, endLine: 1 },
      { id: "r2", label: "Line 2: await db.findUser", startLine: 2, endLine: 2 },
      { id: "r3", label: "Line 3: readFileSync", startLine: 3, endLine: 3 },
      { id: "r4", label: "Line 5: res.end", startLine: 5, endLine: 5 },
    ],
    correctRegionId: "r3",
    explanation:
      "`readFileSync` stops the only JavaScript thread until the whole file is read, so no other request can run. The `await` on line 2 yields while waiting; use `await readFile` from `node:fs/promises` (or stream the file).",
  },
  {
    id: 172,
    type: "hotspot",
    topic: "nodejs",
    difficulty: "hard",
    prompt: "Click the line that leaks a secret.",
    code: `app.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await db.findUserByEmail(email);
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    logger.warn("failed login", { email, password });
    return res.status(401).json({ error: "Invalid email or password" });
  }
  res.json({ id: user.id, email: user.email });
});`,
    regions: [
      { id: "r1", label: "Line 2: read body", startLine: 2, endLine: 2 },
      { id: "r2", label: "Line 3: find user", startLine: 3, endLine: 3 },
      { id: "r3", label: "Line 4: verify password", startLine: 4, endLine: 4 },
      { id: "r4", label: "Line 5: log failed login", startLine: 5, endLine: 5 },
      { id: "r5", label: "Line 6: 401 response", startLine: 6, endLine: 6 },
      { id: "r6", label: "Line 8: success response", startLine: 8, endLine: 8 },
    ],
    correctRegionId: "r4",
    explanation:
      "Line 5 writes the plaintext password to the logs, where many more people and systems can read it (often a real password with a typo). The 401 message is deliberately vague, and the success response returns no hash.",
  },
  {
    id: 173,
    type: "output",
    topic: "nodejs",
    difficulty: "easy",
    prompt: "What is logged? Write the letters in order, separated by spaces.",
    code: `console.log("a");
setTimeout(() => console.log("b"), 0);
Promise.resolve().then(() => console.log("c"));
console.log("d");`,
    accept: ["a d c b", "a,d,c,b", "a, d, c, b", "adcb"],
    explanation:
      "Synchronous code runs first (a, d), then the microtask queue (c), and only then the timer (b). A 0 ms timeout still waits for the next event loop turn.",
  },
  {
    id: 174,
    type: "output",
    topic: "nodejs",
    difficulty: "medium",
    prompt: "On Linux or macOS, what is printed?",
    code: `import path from "node:path";

const userInput = "../../etc/passwd"; // from a request parameter
console.log(path.join("/srv/uploads", userInput));`,
    accept: ["/etc/passwd", '"/etc/passwd"', "'/etc/passwd'"],
    explanation:
      "`path.join` resolves `..` segments, so user input can escape the uploads folder (path traversal). Resolve the path and check that it still starts with the base directory before you open it.",
  },
  {
    id: 175,
    type: "single",
    topic: "nodejs",
    difficulty: "hard",
    prompt:
      "When a route throws, clients get Express's default HTML error page instead of this JSON. Why?\n\n```js\napp.get(\"/orders\", async (req, res) => {\n  throw new Error(\"db down\");\n});\n\napp.use((err, req, res) => {\n  res.status(500).json({ error: \"Something broke\" });\n});\n```",
    options: [
      { id: "a", label: "Error handlers must be registered before the routes" },
      { id: "b", label: "`res.status()` cannot be called inside error middleware" },
      { id: "c", label: "Errors thrown inside `async` handlers never reach Express middleware, in any version" },
      { id: "d", label: "Express treats a handler as an error handler only if it has four parameters" },
    ],
    correctId: "d",
    explanation:
      "Express checks the function's length; with three parameters this is ordinary middleware, so errors skip it. Add `next` as the fourth parameter and register it after the routes; Express 5 also forwards rejected promises from `async` handlers.",
  },
];
