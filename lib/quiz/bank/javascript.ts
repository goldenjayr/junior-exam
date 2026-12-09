import type { QuizQuestion } from "../types.ts";

export const javascriptQuestions: QuizQuestion[] = [
  {
    id: 1,
    type: "single",
    topic: "javascript",
    difficulty: "easy",
    prompt: "Which keyword declares a block-scoped variable that cannot be reassigned?",
    options: [
      { id: "a", label: "var" },
      { id: "b", label: "let" },
      { id: "c", label: "const" },
      { id: "d", label: "function" },
    ],
    correctId: "c",
    explanation:
      "`const` is block-scoped and forbids reassigning the binding (an object it holds can still be mutated). `let` is block-scoped too but can be reassigned, and `var` is function-scoped.",
  },
  {
    id: 2,
    type: "single",
    topic: "javascript",
    difficulty: "easy",
    prompt:
      "An agent wrote this guard. What happens when it is called with `null`?\n\n```js\nfunction getId(input) {\n  if (typeof input === \"object\") {\n    return input.id;\n  }\n  return undefined;\n}\n\ngetId(null);\n```",
    options: [
      { id: "a", label: "It returns undefined" },
      { id: "b", label: "It returns null" },
      { id: "c", label: "It throws a ReferenceError" },
      { id: "d", label: "It throws a TypeError" },
    ],
    correctId: "d",
    explanation:
      "`typeof null` is `\"object\"`, so the guard lets `null` through and `null.id` throws a TypeError. The check needs `input !== null` (or `input?.id`) to reach the `return undefined` branch.",
  },
  {
    id: 3,
    type: "single",
    topic: "javascript",
    difficulty: "medium",
    prompt:
      "What is logged?\n\n```js\nconst tags = [];\nif (tags == false) console.log(\"A\");\nif (tags) console.log(\"B\");\n```",
    options: [
      { id: "a", label: "A and B" },
      { id: "b", label: "Only A" },
      { id: "c", label: "Only B" },
      { id: "d", label: "Nothing" },
    ],
    correctId: "a",
    hint: "`==` coerces both sides to numbers here; `if (x)` only checks truthiness.",
    explanation:
      "With `==`, `[]` becomes `\"\"` and then `0`, and `false` becomes `0`, so the first check passes. In `if (tags)` any object, even an empty array, is truthy, so `B` logs too; check `tags.length === 0` instead.",
  },
  {
    id: 4,
    type: "single",
    topic: "javascript",
    difficulty: "medium",
    prompt:
      "What is `names` after this runs?\n\n```js\nconst users = [{ name: \"Ada\" }, { name: \"Grace\" }];\nconst names = users.map((u) => {\n  u.name.toUpperCase();\n});\n```",
    options: [
      { id: "a", label: "[\"ADA\", \"GRACE\"]" },
      { id: "b", label: "undefined" },
      { id: "c", label: "[undefined, undefined]" },
      { id: "d", label: "The original two user objects" },
    ],
    correctId: "c",
    explanation:
      "An arrow function with a `{ }` body needs an explicit `return`, so each callback returns `undefined`. `map` still builds a new array of the same length, so you get `[undefined, undefined]`, not `undefined`.",
  },
  {
    id: 5,
    type: "single",
    topic: "javascript",
    difficulty: "hard",
    prompt:
      "What happens when this runs?\n\n```js\nclass Cart {\n  constructor() {\n    this.items = [];\n  }\n  addAll(list) {\n    list.forEach(function (item) {\n      this.items.push(item);\n    });\n  }\n}\n\nnew Cart().addAll([\"apple\"]);\n```",
    options: [
      { id: "a", label: "The cart's items become [\"apple\"]" },
      { id: "b", label: "It throws a TypeError" },
      { id: "c", label: "It pushes onto a global array" },
      { id: "d", label: "It does nothing and no error appears" },
    ],
    correctId: "b",
    explanation:
      "Class bodies are strict mode, and a plain `function` callback gets its own `this`, which is `undefined` here, so `this.items` throws. An arrow callback would inherit the method's `this` and work; nothing falls back to a global object in strict mode.",
  },
  {
    id: 6,
    type: "multi",
    topic: "javascript",
    difficulty: "easy",
    prompt: "Which of these values are falsy? (select all)",
    options: [
      { id: "a", label: "0" },
      { id: "b", label: '"" (empty string)' },
      { id: "c", label: "[]" },
      { id: "d", label: "null" },
      { id: "e", label: "{}" },
      { id: "f", label: '"0" (the string zero)' },
    ],
    correctIds: ["a", "b", "d"],
    explanation:
      "The falsy values are false, 0, -0, 0n, \"\", null, undefined, and NaN. Empty arrays, empty objects, and the non-empty string \"0\" are all truthy.",
  },
  {
    id: 7,
    type: "multi",
    topic: "javascript",
    difficulty: "medium",
    prompt: "Which array methods mutate the original array? (select all)",
    options: [
      { id: "a", label: "push" },
      { id: "b", label: "map" },
      { id: "c", label: "splice" },
      { id: "d", label: "slice" },
      { id: "e", label: "sort" },
      { id: "f", label: "toSorted" },
    ],
    correctIds: ["a", "c", "e"],
    explanation:
      "`push`, `splice`, and `sort` change the array in place. `map`, `slice`, and `toSorted` return new arrays and leave the original alone.",
  },
  {
    id: 8,
    type: "multi",
    topic: "javascript",
    difficulty: "medium",
    prompt: "Which statements about Promises are correct? (select all)",
    options: [
      { id: "a", label: "A Promise can settle only once (fulfill or reject)" },
      { id: "b", label: ".then always returns a new Promise" },
      { id: "c", label: "await works only in async functions or at the top level of a module" },
      { id: "d", label: "Promise.all rejects only after every promise rejects" },
    ],
    correctIds: ["a", "b", "c"],
    explanation:
      "A settled Promise never changes state, `.then` always returns a fresh Promise, and `await` is limited to async functions and module top level. `Promise.all` rejects as soon as the first input rejects; to wait for every outcome, use `Promise.allSettled`.",
  },
  {
    id: 9,
    type: "boolean",
    topic: "javascript",
    difficulty: "easy",
    prompt: "JavaScript runs your code on a single thread, and async callbacks are scheduled by an event loop.",
    correct: true,
    explanation:
      "Your code runs on one call stack; timers and I/O are handled by the host, and their callbacks are queued back onto that thread by the event loop. Web Workers and worker_threads exist, but each runs in its own separate context.",
  },
  {
    id: 10,
    type: "boolean",
    topic: "javascript",
    difficulty: "medium",
    prompt: "`value == null` is true when `value` is `null` or `undefined`, and false when it is `0`, `\"\"`, or `false`.",
    correct: true,
    explanation:
      "Under `==`, `null` and `undefined` are loosely equal to each other and to nothing else, so `value == null` is a compact nullish check. It does not catch `0`, `\"\"`, or `false`, unlike a falsy check such as `!value`.",
  },
  {
    id: 11,
    type: "boolean",
    topic: "javascript",
    difficulty: "easy",
    prompt: "`const` prevents mutation of object properties.",
    correct: false,
    explanation:
      "`const` only prevents rebinding the variable. Object properties and array elements can still change unless you freeze the object.",
  },
  {
    id: 12,
    type: "fill",
    topic: "javascript",
    difficulty: "easy",
    prompt: "What keyword declares a function that always returns a Promise and allows `await` inside?",
    accept: ["async"],
    placeholder: "one keyword",
    explanation:
      "`async function` (or an async arrow) wraps the return value in a Promise and enables `await`. Using `await` inside a plain function is a SyntaxError.",
  },
  {
    id: 13,
    type: "fill",
    topic: "javascript",
    difficulty: "medium",
    prompt:
      "Fill in the built-in global function that deep-copies a value in one call, including nested objects, Dates, and Maps:\n\n```js\nconst copy = ____(original);\n```",
    accept: ["structuredClone"],
    placeholder: "function name",
    explanation:
      "`structuredClone` makes a deep copy and preserves Dates, Maps, Sets, and cycles. Spread copies only one level, and a `JSON.parse(JSON.stringify(x))` round-trip turns Dates into strings and drops Maps.",
  },
  {
    id: 14,
    type: "fill",
    topic: "javascript",
    difficulty: "easy",
    prompt: "After `let x;` runs with no initializer, what is the value of `x`? (one word)",
    accept: ["undefined"],
    explanation:
      "`let x;` initializes `x` to `undefined`. Reading `x` *before* that line runs throws a TDZ `ReferenceError` instead.",
  },
  {
    id: 15,
    type: "order",
    topic: "javascript",
    difficulty: "medium",
    prompt:
      "Order the logged labels from earliest to latest.\n\n```js\nasync function run() {\n  console.log(\"A\");\n  await null;\n  console.log(\"B\");\n}\n\nrun();\nconsole.log(\"C\");\n```",
    items: [
      { id: "A", label: '"A"' },
      { id: "B", label: '"B"' },
      { id: "C", label: '"C"' },
    ],
    correctOrder: ["A", "C", "B"],
    explanation:
      "An async function runs synchronously until its first `await`, so `A` logs immediately. The rest of `run` resumes as a microtask, after the current script logs `C`.",
  },
  {
    id: 16,
    type: "order",
    topic: "javascript",
    difficulty: "easy",
    prompt: "Order the steps to safely load JSON with `fetch`:",
    items: [
      { id: "parse", label: "const data = await res.json()" },
      { id: "fetch", label: "const res = await fetch(url)" },
      { id: "use", label: "render(data)" },
      { id: "ok", label: "if (!res.ok) throw new Error(res.statusText)" },
    ],
    correctOrder: ["fetch", "ok", "parse", "use"],
    explanation:
      "`fetch` only rejects on network failures; a 404 or 500 still resolves, so check `res.ok` before treating the body as data. Parsing first can throw a confusing SyntaxError on an HTML error page and hide the real status.",
  },
  {
    id: 17,
    type: "snippet",
    topic: "javascript",
    difficulty: "medium",
    prompt: "Which snippet correctly checks that `value` is a non-null object that is not an array?",
    snippets: [
      {
        id: "a",
        code: `typeof value === "object" && value !== null`,
      },
      {
        id: "b",
        code: `value instanceof Object && value.length === undefined`,
      },
      {
        id: "c",
        code: `typeof value === "object" && value !== null && !Array.isArray(value)`,
      },
    ],
    correctId: "c",
    explanation:
      "`typeof` reports `\"object\"` for both `null` and arrays, so both must be excluded explicitly; the first snippet still lets arrays through. The `instanceof` version misses objects created with `Object.create(null)` and wrongly rejects any object that has a `length` property.",
  },
  {
    id: 18,
    type: "snippet",
    topic: "javascript",
    difficulty: "easy",
    prompt: "Which snippet deep-clones a plain JSON-safe object (no functions, Dates, or Maps)?",
    snippets: [
      { id: "a", code: `const copy = { ...obj };` },
      { id: "b", code: `const copy = JSON.parse(JSON.stringify(obj));` },
      { id: "c", code: `const copy = obj;` },
    ],
    correctId: "b",
    explanation:
      "A JSON round-trip deep-copies data that is pure JSON. Spread is shallow, so nested objects are still shared, and plain assignment copies only the reference.",
  },
  {
    id: 19,
    type: "match",
    topic: "javascript",
    difficulty: "easy",
    prompt: "Match each array method to what it returns.",
    left: [
      { id: "map", label: "map" },
      { id: "filter", label: "filter" },
      { id: "find", label: "find" },
      { id: "includes", label: "includes" },
    ],
    right: [
      { id: "r1", label: "new array of same length (transformed)" },
      { id: "r2", label: "new array of matching elements" },
      { id: "r3", label: "first matching element or undefined" },
      { id: "r4", label: "boolean" },
    ],
    pairs: { map: "r1", filter: "r2", find: "r3", includes: "r4" },
    explanation:
      "`map` transforms every element, `filter` keeps the matches, `find` returns the first match (or `undefined`), and `includes` only answers yes or no. Mixing up `find` and `filter` is a common bug: one returns an element, the other an array.",
  },
  {
    id: 20,
    type: "match",
    topic: "javascript",
    difficulty: "medium",
    prompt: "Match each operator or construct to its primary use.",
    left: [
      { id: "spread", label: "... (spread)" },
      { id: "rest", label: "... (rest params)" },
      { id: "opt", label: "?." },
      { id: "nullish", label: "??" },
    ],
    right: [
      { id: "r1", label: "expand iterable into elements/args" },
      { id: "r2", label: "collect remaining args into array" },
      { id: "r3", label: "safe property access when base may be nullish" },
      { id: "r4", label: "default when left is null or undefined" },
    ],
    pairs: { spread: "r1", rest: "r2", opt: "r3", nullish: "r4" },
    explanation:
      "The same `...` syntax spreads values out in calls and literals, and collects them in parameter lists. `??` falls back only on `null`/`undefined`, unlike `||`, which also replaces `0` and `\"\"`.",
  },
  {
    id: 21,
    type: "hotspot",
    topic: "javascript",
    difficulty: "medium",
    prompt:
      "This function should log \"all saved\" only after every item is saved.\n\nBut \"all saved\" prints before any save finishes.\n\nWhich line causes it?",
    code: `async function saveAll(items) {
  items.forEach(async (item) => {
    await save(item);
  });
  console.log("all saved");
}`,
    regions: [
      { id: "r1", label: "Line 1: async function header", startLine: 1, endLine: 1 },
      { id: "r2", label: "Line 2: forEach with async callback", startLine: 2, endLine: 2 },
      { id: "r3", label: "Line 3: await save(item)", startLine: 3, endLine: 3 },
      { id: "r5", label: "Line 5: log", startLine: 5, endLine: 5 },
    ],
    correctRegionId: "r2",
    explanation:
      "`forEach` ignores the Promises its async callback returns, so `saveAll` never waits for them. The `await` on line 3 only pauses each callback; use `for...of` with `await` or `await Promise.all(items.map(save))`.",
  },
  {
    id: 22,
    type: "hotspot",
    topic: "javascript",
    difficulty: "hard",
    prompt:
      "`fetchUser` returns a Promise that sometimes rejects. When it does, `loadUser` should log the error and return `null`.\n\nInstead, the rejection reaches the caller.\n\nWhich line lets it skip the `catch`?",
    code: `async function loadUser(id) {
  try {
    return fetchUser(id);
  } catch (err) {
    console.error(err);
    return null;
  }
}`,
    regions: [
      { id: "r1", label: "Line 1: async function header", startLine: 1, endLine: 1 },
      { id: "r3", label: "Line 3: return fetchUser(id)", startLine: 3, endLine: 3 },
      { id: "r4", label: "Line 4: catch (err)", startLine: 4, endLine: 4 },
      { id: "r6", label: "Line 6: return null", startLine: 6, endLine: 6 },
    ],
    correctRegionId: "r3",
    explanation:
      "Returning the Promise without `await` hands it straight to the caller, so the function leaves the `try` before the Promise rejects and `catch` never runs. `return await fetchUser(id)` keeps the rejection inside the `try`.",
  },
  {
    id: 23,
    type: "output",
    topic: "javascript",
    difficulty: "easy",
    prompt: "What is logged? (two values, space-separated)",
    code: `const n = Number("abc");
console.log(n === NaN, Number.isNaN(n));`,
    accept: ["false true", "false, true", "false,true"],
    explanation:
      "`Number(\"abc\")` is `NaN`, and `NaN` is not equal to anything, even itself, so `n === NaN` is always false. Use `Number.isNaN` to detect it.",
  },
  {
    id: 24,
    type: "output",
    topic: "javascript",
    difficulty: "medium",
    prompt: "What is logged? (three values, space-separated)",
    code: `const arr = [1, 2, 3, 4];
const a = arr.slice(1, 3);
const b = arr.splice(1, 2);
console.log(a.join(""), b.join(""), arr.join(""));`,
    accept: ["23 23 14", "23, 23, 14", "23,23,14"],
    explanation:
      "`slice(1, 3)` copies indexes 1 and 2 without touching `arr`. `splice(1, 2)` removes those same two elements from `arr` and returns them, so `arr` ends up as `[1, 4]`.",
  },
  {
    id: 25,
    type: "output",
    topic: "javascript",
    difficulty: "hard",
    prompt: "What is logged?",
    code: `console.log([1, 2, 3].map(parseInt));`,
    accept: [
      "[ 1, NaN, NaN ]",
      "[1, NaN, NaN]",
      "[1,NaN,NaN]",
      "1,NaN,NaN",
      "1, NaN, NaN",
    ],
    hint: "map passes (value, index, array). parseInt takes (string, radix).",
    explanation:
      "`map` passes the index as `parseInt`'s radix: `parseInt(1, 0)` treats radix 0 as 10 and gives 1, `parseInt(2, 1)` has an invalid radix, and `parseInt(3, 2)` has no valid binary digit. Write `.map((s) => parseInt(s, 10))` or `.map(Number)`.",
  },
  {
    id: 26,
    type: "single",
    topic: "javascript",
    difficulty: "easy",
    prompt: "Which check reliably tells you that `value` is an array?",
    options: [
      { id: "a", label: "typeof value === \"array\"" },
      { id: "b", label: "value instanceof Object" },
      { id: "c", label: "value.length !== undefined" },
      { id: "d", label: "Array.isArray(value)" },
    ],
    correctId: "d",
    explanation:
      "`Array.isArray` is the dedicated check. `typeof []` is `\"object\"`, so the `\"array\"` check is never true; `instanceof Object` also matches plain objects; and strings and many objects have a `length` too.",
  },
  {
    id: 27,
    type: "single",
    topic: "javascript",
    difficulty: "medium",
    prompt:
      "What is logged?\n\n```js\nfunction greet(name = \"guest\") {\n  return `hi ${name}`;\n}\n\nconsole.log(greet(undefined), greet(null));\n```",
    options: [
      { id: "a", label: "hi guest hi guest" },
      { id: "b", label: "hi undefined hi null" },
      { id: "c", label: "hi guest hi null" },
      { id: "d", label: "hi null hi guest" },
    ],
    correctId: "c",
    explanation:
      "Default parameters apply only when the argument is `undefined` (missing). `null` is an intentional value, so it is passed through and interpolated as `\"null\"`.",
  },
  {
    id: 28,
    type: "multi",
    topic: "javascript",
    difficulty: "medium",
    prompt: "Which create a new array without mutating the original `arr`? (select all)",
    options: [
      { id: "a", label: "[...arr, item]" },
      { id: "b", label: "arr.concat(item)" },
      { id: "c", label: "arr.push(item)" },
      { id: "d", label: "arr.filter(fn)" },
      { id: "e", label: "arr.reverse()" },
    ],
    correctIds: ["a", "b", "d"],
    explanation:
      "Spread, `concat`, and `filter` return new arrays. `push` mutates and returns the new length, and `reverse` reverses `arr` in place and returns that same array (use `toReversed` for a copy).",
  },
  {
    id: 29,
    type: "boolean",
    topic: "javascript",
    difficulty: "easy",
    prompt:
      "True or false: this logs `User: { id: 1 }`.\n\n```js\nconst user = { id: 1 };\nconsole.log(`User: ${user}`);\n```",
    correct: false,
    explanation:
      "Template literals convert each embedded value to a string, and a plain object's default string form is `[object Object]`, so it logs `User: [object Object]`. Log `user.id` or `JSON.stringify(user)` instead.",
  },
  {
    id: 30,
    type: "output",
    topic: "javascript",
    difficulty: "medium",
    prompt: "What is logged? (two values, space-separated)",
    code: `const a = { x: 1, inner: { y: 1 } };
const b = { ...a, x: 2 };
b.inner.y = 2;
console.log(a.x, a.inner.y);`,
    accept: ["1 2", "1, 2", "1,2"],
    explanation:
      "Spread is a shallow copy: `b.x` is its own property, so `a.x` stays 1. `b.inner` points at the same nested object as `a.inner`, so changing `b.inner.y` also changes `a.inner.y`.",
  },
  {
    id: 301,
    type: "output",
    topic: "javascript",
    difficulty: "medium",
    prompt: "What is logged (three values, space-separated)?",
    code: `for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 0);
}`,
    accept: ["3 3 3", "3, 3, 3", "3,3,3"],
    explanation:
      "`var` creates one function-scoped `i` shared by every callback, and the timers fire after the loop has set it to 3. With `let`, each iteration gets its own binding and logs `0 1 2`.",
  },
  {
    id: 302,
    type: "output",
    topic: "javascript",
    difficulty: "medium",
    prompt: "What is logged?",
    code: `"use strict";
const obj = {
  n: 1,
  get() {
    return this && this.n;
  },
};
const g = obj.get;
console.log(g());`,
    accept: ["undefined"],
    explanation:
      "Copying the method into `g` loses its receiver, and a plain call in strict mode sets `this` to `undefined`, so `this && this.n` short-circuits to `undefined` (sloppy mode would also print `undefined`, since the global object has no `n`). Getting `1` would need `obj.get()` or `obj.get.bind(obj)`.",
  },
  {
    id: 303,
    type: "order",
    topic: "javascript",
    difficulty: "easy",
    prompt:
      "A script logs something right away, schedules a `Promise.then` callback, and schedules a `setTimeout(fn, 0)` callback.\n\nIn what order do they run?",
    items: [
      { id: "timeout", label: "setTimeout(fn, 0) callback" },
      { id: "sync", label: "Synchronous console.log" },
      { id: "promise", label: "Promise.then callback" },
    ],
    correctOrder: ["sync", "promise", "timeout"],
    explanation:
      "Promise callbacks are microtasks and timer callbacks are macrotasks. The current script runs to completion first, then the microtask queue drains completely, and only then does the next macrotask run. A 0 ms timer does not mean immediately; it still waits behind every microtask.",
  },
  {
    id: 304,
    type: "hotspot",
    topic: "javascript",
    difficulty: "easy",
    prompt: "Click the line that throws at runtime.",
    code: `const user = { name: "Ada" };
user.age = 30;
user = { name: "Grace" };
console.log(user.name);`,
    regions: [
      { id: "r1", label: "Line 1: const declaration", startLine: 1, endLine: 1 },
      { id: "r2", label: "Line 2: mutate property", startLine: 2, endLine: 2 },
      { id: "r3", label: "Line 3: reassign user", startLine: 3, endLine: 3 },
      { id: "r4", label: "Line 4: log", startLine: 4, endLine: 4 },
    ],
    correctRegionId: "r3",
    explanation:
      "Adding a property to the object a `const` holds is allowed, so line 2 is fine. Reassigning the `const` binding itself throws `TypeError: Assignment to constant variable`.",
  },
  {
    id: 305,
    type: "output",
    topic: "javascript",
    difficulty: "easy",
    prompt: "What is logged?",
    code: `const a = { x: 1 };
const b = a;
b.x = 2;
console.log(a.x);`,
    accept: ["2"],
    explanation:
      "`const b = a` copies the reference, not the object, so `a` and `b` point at the same object. Changing `b.x` therefore changes `a.x`.",
  },
  {
    id: 306,
    type: "order",
    topic: "javascript",
    difficulty: "hard",
    prompt:
      'Order the logged labels from earliest to latest.\n\n```js\nconsole.log("S");\nPromise.resolve()\n  .then(() => {\n    console.log("M1");\n    return Promise.resolve();\n  })\n  .then(() => console.log("M2"));\nsetTimeout(() => console.log("T"), 0);\n```',
    items: [
      { id: "T", label: '"T"' },
      { id: "M1", label: '"M1"' },
      { id: "S", label: '"S"' },
      { id: "M2", label: '"M2"' },
    ],
    correctOrder: ["S", "M1", "M2", "T"],
    explanation:
      "Returning a Promise from `.then` delays `M2` by a few extra microtask ticks, but all of them still run before the event loop takes the next macrotask. So the timer's `T` comes last even though it was scheduled before `M2` ran.",
  },
  {
    id: 307,
    type: "hotspot",
    topic: "javascript",
    difficulty: "medium",
    prompt: "Click the line that throws a ReferenceError.",
    code: `console.log(a);
let a = 1;
var b = 2;
console.log(b);`,
    regions: [
      { id: "r1", label: "Line 1: log a", startLine: 1, endLine: 1 },
      { id: "r2", label: "Line 2: let a", startLine: 2, endLine: 2 },
      { id: "r3", label: "Line 3: var b", startLine: 3, endLine: 3 },
      { id: "r4", label: "Line 4: log b", startLine: 4, endLine: 4 },
    ],
    correctRegionId: "r1",
    explanation:
      "`let` bindings are hoisted but stay in the temporal dead zone until their declaration runs, so reading `a` on line 1 throws. The declaration on line 2 is fine; a `var` would have logged `undefined` instead.",
  },
  {
    id: 308,
    type: "output",
    topic: "javascript",
    difficulty: "medium",
    prompt: "What is logged (three values, space-separated)?",
    code: `setTimeout(() => console.log("A"), 0);
Promise.resolve().then(() => console.log("B"));
console.log("C");`,
    accept: ["C B A", "C, B, A", "C,B,A"],
    explanation:
      "Synchronous `C` runs first, then the microtask `B`, then the timer `A`. Scheduling the timer first doesn't matter, because microtasks always drain before the next macrotask.",
  },
  {
    id: 309,
    type: "hotspot",
    topic: "javascript",
    difficulty: "medium",
    prompt: "Click the line that mutates the original `nums` array.",
    code: `const nums = [3, 1, 2];
const sorted = nums.sort();
console.log(nums);
console.log(sorted);`,
    regions: [
      { id: "r1", label: "Line 1: declare nums", startLine: 1, endLine: 1 },
      { id: "r2", label: "Line 2: nums.sort()", startLine: 2, endLine: 2 },
      { id: "r3", label: "Line 3: log nums", startLine: 3, endLine: 3 },
      { id: "r4", label: "Line 4: log sorted", startLine: 4, endLine: 4 },
    ],
    correctRegionId: "r2",
    explanation:
      "`sort` reorders `nums` in place and returns that same array, so `sorted === nums`. Naming the result `sorted` makes it look like a copy; use `nums.toSorted()` or `[...nums].sort()` to keep the original.",
  },
  {
    id: 310,
    type: "order",
    topic: "javascript",
    difficulty: "easy",
    prompt:
      'Only three of the four labels are logged. Order those three from earliest to latest.\n\n```js\nPromise.reject(new Error("x"))\n  .then(() => console.log("then"))\n  .catch(() => console.log("catch"))\n  .finally(() => console.log("finally"));\nconsole.log("sync");\n```',
    items: [
      { id: "finally", label: '"finally"' },
      { id: "sync", label: '"sync"' },
      { id: "catch", label: '"catch"' },
    ],
    correctOrder: ["sync", "catch", "finally"],
    explanation:
      "Promise callbacks never run synchronously, so `sync` logs first. The rejection skips the `.then` handler, is handled by `.catch`, and `.finally` runs after that.",
  },
  {
    id: 311,
    type: "order",
    topic: "javascript",
    difficulty: "medium",
    prompt:
      'Order the logged labels from earliest to latest.\n\n```js\nconsole.log("1");\nsetTimeout(() => console.log("2"), 0);\nqueueMicrotask(() => console.log("3"));\nPromise.resolve().then(() => console.log("4"));\nconsole.log("5");\n```',
    items: [
      { id: "1", label: '"1"' },
      { id: "5", label: '"5"' },
      { id: "3", label: '"3"' },
      { id: "4", label: '"4"' },
      { id: "2", label: '"2"' },
    ],
    correctOrder: ["1", "5", "3", "4", "2"],
    explanation:
      "Sync logs run first (`1`, `5`). `queueMicrotask` and `Promise.then` share one microtask queue, so `3` and `4` run in the order they were queued; the `setTimeout` macrotask runs last.",
  },
  {
    id: 312,
    type: "order",
    topic: "javascript",
    difficulty: "hard",
    prompt:
      'Order the logged labels from earliest to latest.\n\n```js\nconsole.log("A");\n\nsetTimeout(() => console.log("B"), 0);\n\nPromise.resolve()\n  .then(() => {\n    console.log("C");\n    setTimeout(() => console.log("D"), 0);\n    return Promise.resolve();\n  })\n  .then(() => {\n    console.log("E");\n  });\n\nconsole.log("F");\n```',
    items: [
      { id: "A", label: '"A"' },
      { id: "F", label: '"F"' },
      { id: "C", label: '"C"' },
      { id: "E", label: '"E"' },
      { id: "B", label: '"B"' },
      { id: "D", label: '"D"' },
    ],
    correctOrder: ["A", "F", "C", "E", "B", "D"],
    explanation:
      "Sync: `A` then `F`. Microtasks: `C`, then the chained `E` (still before any timer). Timers run in the order they were scheduled: `B` from the script, then `D`, which was scheduled later inside the callback.",
  },
  {
    id: 313,
    type: "order",
    topic: "javascript",
    difficulty: "hard",
    prompt:
      'Order the logged labels from earliest to latest.\n\n```js\nsetTimeout(() => console.log("T1"), 0);\nPromise.resolve().then(() => {\n  console.log("P1");\n  setTimeout(() => console.log("T2"), 0);\n  Promise.resolve().then(() => console.log("P2"));\n});\nconsole.log("S");\n```',
    items: [
      { id: "P1", label: '"P1"' },
      { id: "T2", label: '"T2"' },
      { id: "S", label: '"S"' },
      { id: "T1", label: '"T1"' },
      { id: "P2", label: '"P2"' },
    ],
    correctOrder: ["S", "P1", "P2", "T1", "T2"],
    explanation:
      "Sync `S` runs first. `P2` is queued while the microtask queue is still draining, so it runs before any timer. `T1` was scheduled before `T2`, so it fires first.",
  },
  {
    id: 314,
    type: "hotspot",
    topic: "javascript",
    difficulty: "easy",
    prompt: "Click the line that throws at runtime.",
    code: `const user = null;
const name = user.name;
console.log(name);
console.log("done");`,
    regions: [
      { id: "r1", label: "Line 1: const user = null", startLine: 1, endLine: 1 },
      { id: "r2", label: "Line 2: read user.name", startLine: 2, endLine: 2 },
      { id: "r3", label: "Line 3: log name", startLine: 3, endLine: 3 },
      { id: "r4", label: "Line 4: log done", startLine: 4, endLine: 4 },
    ],
    correctRegionId: "r2",
    explanation:
      "Assigning `null` is fine, but reading a property of `null` throws a `TypeError`. Use optional chaining (`user?.name`) when the value may be nullish.",
  },
  {
    id: 315,
    type: "hotspot",
    topic: "javascript",
    difficulty: "medium",
    prompt: "This file runs as an ES module (strict mode). Click the line that throws at runtime.",
    code: `const config = Object.freeze({ theme: "dark" });
config.theme = "light";
console.log(config.theme);
const copy = { ...config };`,
    regions: [
      { id: "r1", label: "Line 1: Object.freeze", startLine: 1, endLine: 1 },
      { id: "r2", label: "Line 2: assign theme", startLine: 2, endLine: 2 },
      { id: "r3", label: "Line 3: log theme", startLine: 3, endLine: 3 },
      { id: "r4", label: "Line 4: spread copy", startLine: 4, endLine: 4 },
    ],
    correctRegionId: "r2",
    explanation:
      "In strict mode, writing to a frozen property throws a TypeError (in sloppy scripts it fails silently). Spreading only reads properties, so line 4 is fine and produces an unfrozen copy.",
  },
  {
    id: 316,
    type: "hotspot",
    topic: "javascript",
    difficulty: "medium",
    prompt: "Click the line that throws at runtime.",
    code: `const handlers = { onSave: undefined };
const label = "save";
handlers.onSave();
console.log(label);`,
    regions: [
      { id: "r1", label: "Line 1: handlers object", startLine: 1, endLine: 1 },
      { id: "r2", label: "Line 2: label", startLine: 2, endLine: 2 },
      { id: "r3", label: "Line 3: call onSave", startLine: 3, endLine: 3 },
      { id: "r4", label: "Line 4: log label", startLine: 4, endLine: 4 },
    ],
    correctRegionId: "r3",
    explanation:
      "Storing `undefined` in a property is fine, but calling it throws `TypeError: handlers.onSave is not a function`. Guard with `handlers.onSave?.()` or check the type first.",
  },
  {
    id: 317,
    type: "hotspot",
    topic: "javascript",
    difficulty: "medium",
    prompt: "This file fails to parse. Click the line that causes the SyntaxError.",
    code: `function load() {
  const res = await fetch("/api");
  return res.json();
}
load();`,
    regions: [
      { id: "r1", label: "Line 1: function load", startLine: 1, endLine: 1 },
      { id: "r2", label: "Line 2: await fetch", startLine: 2, endLine: 2 },
      { id: "r3", label: "Line 3: return res.json()", startLine: 3, endLine: 3 },
      { id: "r4", label: "Line 4: closing brace", startLine: 4, endLine: 4 },
      { id: "r5", label: "Line 5: load()", startLine: 5, endLine: 5 },
    ],
    correctRegionId: "r2",
    explanation:
      "`await` is only legal inside async functions or at module top level, and `load` is a plain function. Returning `res.json()` is fine; the fix is `async function load()`.",
  },
  {
    id: 318,
    type: "hotspot",
    topic: "javascript",
    difficulty: "medium",
    prompt: "Click the line that throws at runtime.",
    code: `const rows = null;
for (const row of rows) {
  console.log(row.id);
}
console.log("done");`,
    regions: [
      { id: "r1", label: "Line 1: const rows = null", startLine: 1, endLine: 1 },
      { id: "r2", label: "Line 2: for...of rows", startLine: 2, endLine: 2 },
      { id: "r3", label: "Line 3: log row.id", startLine: 3, endLine: 3 },
      { id: "r4", label: "Line 4: closing brace", startLine: 4, endLine: 4 },
      { id: "r5", label: "Line 5: log done", startLine: 5, endLine: 5 },
    ],
    correctRegionId: "r2",
    explanation:
      "`for...of` asks its target for an iterator, and `null` has none, so the loop header throws `rows is not iterable` before the body ever runs. Default with `rows ?? []` when data may be missing.",
  },
];
