import type { QuizQuestion } from "../types.ts";

export const typescriptQuestions: QuizQuestion[] = [
  {
    id: 31,
    type: "single",
    topic: "typescript",
    difficulty: "easy",
    prompt: "What does TypeScript primarily add on top of JavaScript?",
    options: [
      { id: "a", label: "Runtime checks that throw when a value doesn't match its declared type" },
      { id: "b", label: "Compile-time type checking that is erased from the emitted JavaScript" },
      { id: "c", label: "Automatic conversion of values to their declared types at runtime" },
      { id: "d", label: "A faster engine that executes your code than plain JavaScript does" },
    ],
    correctId: "b",
    explanation:
      "TypeScript checks types when you compile, then strips them, so the running code is plain JavaScript. Nothing validates or converts values at runtime: data from an API can still be the wrong shape unless you check it yourself.",
  },
  {
    id: 32,
    type: "single",
    topic: "typescript",
    difficulty: "easy",
    prompt:
      "This code uses `String` (capital S) as a type.\n\n```ts\nlet name: String = \"Ada\";\nlet copy: string = name;\n```\n\nWhat does the compiler do?",
    options: [
      { id: "a", label: "Both lines compile; `String` and `string` are aliases" },
      { id: "b", label: "Line 1 errors: a string literal is not a `String`" },
      { id: "c", label: "Line 2 errors: `String` is not assignable to `string`" },
      { id: "d", label: "Both compile, but `name` is a String object at runtime" },
    ],
    correctId: "c",
    explanation:
      "`String` is the wrapper object type: a primitive string fits into it, but it can't flow back into `string`, so line 2 fails. The runtime value is still a plain primitive; always annotate with lowercase `string`.",
  },
  {
    id: 33,
    type: "single",
    topic: "typescript",
    difficulty: "medium",
    prompt: "Which statement about `interface` vs `type` aliases is true?",
    options: [
      { id: "a", label: "Type aliases cannot be extended, even with `&`" },
      { id: "b", label: "Interfaces can directly describe a union like `A | B`" },
      { id: "c", label: "Only interfaces can appear in a class `implements` clause" },
      { id: "d", label: "Interfaces can be declaration-merged; type aliases cannot" },
    ],
    correctId: "d",
    explanation:
      "Two `interface` declarations with the same name merge, while a duplicate `type` name is an error. Type aliases can be extended with `&`, are the only way to name a union, and a class can implement an object-shaped type alias too.",
  },
  {
    id: 34,
    type: "single",
    topic: "typescript",
    difficulty: "medium",
    prompt: "Under `strict`, what does the `?` mean in `function f(x?: number)`?",
    options: [
      { id: "a", label: "x may be omitted, and then it is `undefined` inside f" },
      { id: "b", label: "x may be omitted, or passed `null` explicitly" },
      { id: "c", label: "x must always be passed, but its value may be `undefined`" },
      { id: "d", label: "x defaults to `0` when the caller omits it" },
    ],
    correctId: "a",
    explanation:
      "An optional parameter can be left out, so its type inside the function includes `undefined`. It does not accept `null` under strict null checks, and it has no default value unless you write one (`x = 0`).",
  },
  {
    id: 35,
    type: "single",
    topic: "typescript",
    difficulty: "hard",
    prompt:
      "Under `strict`, `e.x` is a type error. Why?\n\n```ts\ntype Click = { type: string; x: number };\ntype Key = { type: string; key: string };\n\nfunction handle(e: Click | Key) {\n  if (e.type === \"click\") {\n    return e.x;\n  }\n  return 0;\n}\n```",
    options: [
      { id: "a", label: "An `if` can't narrow a union; only a `switch` statement can narrow it" },
      { id: "b", label: "`type` is `string` in both members, so checking it can't tell them apart" },
      { id: "c", label: "`x` must also be declared as optional on `Key` before it can be read" },
      { id: "d", label: "Discriminated unions only work when declared with `interface`" },
    ],
    correctId: "b",
    explanation:
      "Narrowing needs a discriminant whose literal types differ, like `type: \"click\"` vs `type: \"key\"`. With `type: string` on both, checking it rules nothing out; a `switch` fails the same way, and `if` narrows fine once the literals exist.",
  },
  {
    id: 36,
    type: "multi",
    topic: "typescript",
    difficulty: "easy",
    prompt: "Which are valid TypeScript primitive type keywords? (select all)",
    options: [
      { id: "a", label: "string" },
      { id: "b", label: "number" },
      { id: "c", label: "integer" },
      { id: "d", label: "boolean" },
      { id: "e", label: "bigint" },
    ],
    correctIds: ["a", "b", "d", "e"],
    explanation:
      "`string`, `number`, `boolean`, and `bigint` are built-in primitive types. There is no `integer` type: whole numbers are still `number`, and arbitrary-size integers are `bigint`.",
  },
  {
    id: 37,
    type: "multi",
    topic: "typescript",
    difficulty: "medium",
    prompt: "Which utility types are built into TypeScript? (select all)",
    options: [
      { id: "a", label: "Partial<T>" },
      { id: "b", label: "Pick<T, K>" },
      { id: "c", label: "Optionalize<T>" },
      { id: "d", label: "Record<K, V>" },
      { id: "e", label: "Exclude<T, U>" },
      { id: "f", label: "Nullable<T>" },
    ],
    correctIds: ["a", "b", "d", "e"],
    explanation:
      "`Partial`, `Pick`, `Record`, and `Exclude` ship with TypeScript. `Optionalize` and `Nullable` are common names in user code and libraries, but using them without defining them is a `Cannot find name` error.",
  },
  {
    id: 38,
    type: "multi",
    topic: "typescript",
    difficulty: "medium",
    prompt: "Which statements about `any` vs `unknown` are true? (select all)",
    options: [
      { id: "a", label: "any disables most type checking on that value" },
      { id: "b", label: "unknown forces you to narrow before using the value" },
      { id: "c", label: "unknown is assignable to every type without checks" },
      { id: "d", label: "Prefer unknown over any when the type is not yet known" },
    ],
    correctIds: ["a", "b", "d"],
    explanation:
      "`unknown` accepts any value but lets you do nothing with it until you narrow, so it's the safe choice. It is `any` that can be assigned anywhere; assigning `unknown` to `string` is a compile error.",
  },
  {
    id: 39,
    type: "boolean",
    topic: "typescript",
    difficulty: "easy",
    prompt: "Type annotations are erased when TypeScript is compiled to JavaScript.",
    correct: true,
    explanation:
      "Types exist only at compile time; the emitted JavaScript has no annotations. That's why a type alone can't validate data at runtime.",
  },
  {
    id: 40,
    type: "boolean",
    topic: "typescript",
    difficulty: "medium",
    prompt: "A regular `enum` is erased at compile time and leaves nothing in the emitted JavaScript.",
    correct: false,
    explanation:
      "A regular `enum` compiles to a real JavaScript object, unlike most TypeScript syntax. Only `const enum` is inlined away, and many codebases prefer union literals like `\"a\" | \"b\"` that erase completely.",
  },
  {
    id: 41,
    type: "boolean",
    topic: "typescript",
    difficulty: "easy",
    prompt:
      "Under `strict`, you can pass a `string | null` variable to a function that expects a `string` without checking for `null` first.",
    correct: false,
    explanation:
      "Strict null checks reject it: `null` is not a `string`. Narrow first (`if (s !== null)`, `s ?? \"\"`); a non-null assertion `s!` silences the error but crashes if the value really is `null`.",
  },
  {
    id: 42,
    type: "fill",
    topic: "typescript",
    difficulty: "easy",
    prompt:
      "Fill in the keyword so this compiles:\n\n```ts\n____ Shape {\n  area(): number;\n}\n\nclass Circle implements Shape {\n  area() {\n    return 1;\n  }\n}\n```",
    accept: ["interface"],
    placeholder: "keyword",
    explanation:
      "`interface Shape { ... }` declares a contract a class can `implements`. A `type` alias could also be implemented but needs `type Shape = { ... }`, and `class` fails because `area()` has no body.",
  },
  {
    id: 43,
    type: "fill",
    topic: "typescript",
    difficulty: "medium",
    prompt:
      "Fill in the modifier so that `xs.push(0)` becomes a compile error:\n\n```ts\nfunction sum(xs: ____ number[]) {\n  xs.push(0);\n  return xs.reduce((a, b) => a + b, 0);\n}\n```",
    accept: ["readonly"],
    placeholder: "modifier",
    explanation:
      "`readonly number[]` (same as `ReadonlyArray<number>`) removes mutating methods like `push` from the type. It's a compile-time promise only; the array is not frozen at runtime.",
  },
  {
    id: 44,
    type: "fill",
    topic: "typescript",
    difficulty: "medium",
    prompt:
      "Fill in the keyword that tells TypeScript to treat `value` as an `HTMLElement`, without any runtime check:\n\n```ts\nconst el = value ____ HTMLElement;\n```",
    accept: ["as"],
    placeholder: "keyword",
    explanation:
      "`as` tells the compiler to trust you; it does no runtime check or conversion. If the value isn't really an `HTMLElement`, the code still compiles and fails later.",
  },
  {
    id: 45,
    type: "order",
    topic: "typescript",
    difficulty: "medium",
    prompt:
      "Order these types from widest to narrowest. Each one should be assignable to the one above it.",
    items: [
      { id: "unknown", label: "unknown" },
      { id: "sn", label: "string | number" },
      { id: "string", label: "string" },
      { id: "admin", label: "\"admin\"" },
      { id: "never", label: "never" },
    ],
    correctOrder: ["unknown", "sn", "string", "admin", "never"],
    explanation:
      "`unknown` accepts every value and `never` accepts none; in between, each step allows fewer values. A literal like `\"admin\"` fits in `string`, but a general `string` can't be assigned to `\"admin\"`.",
  },
  {
    id: 46,
    type: "order",
    topic: "typescript",
    difficulty: "hard",
    prompt:
      "Order these types from widest to narrowest. Each one should be assignable to the one above it, but not the other way round.",
    items: [
      { id: "unknown", label: "unknown" },
      { id: "object", label: "object" },
      { id: "id", label: "{ id: number }" },
      { id: "idName", label: "{ id: number; name: string }" },
      { id: "lit", label: "{ id: 1; name: string }" },
    ],
    correctOrder: ["unknown", "object", "id", "idName", "lit"],
    explanation:
      "Object types are structural: adding a required property or narrowing a property to a literal makes the type narrower, because fewer values qualify. That feels backwards to many people, since the narrower type has *more* written in it.",
  },
  {
    id: 47,
    type: "snippet",
    topic: "typescript",
    difficulty: "easy",
    prompt: "Under `strict`, which snippet compiles and correctly types a function that returns a number?",
    snippets: [
      { id: "a", code: `function add(a, b): number {\n  return a + b;\n}` },
      { id: "b", code: `function add(a: number, b: number): string {\n  return a + b;\n}` },
      { id: "c", code: `function add(a: number, b: number): number {\n  return a + b;\n}` },
    ],
    correctId: "c",
    explanation:
      "Without annotations, `a` and `b` are implicit `any`, which `strict` rejects. The third version adds two numbers but promises a `string`, so its return is a type error.",
  },
  {
    id: 48,
    type: "snippet",
    topic: "typescript",
    difficulty: "medium",
    prompt: "Which snippet defines a readonly tuple of exactly two numbers?",
    snippets: [
      { id: "a", code: `type Point = [number, number];` },
      { id: "b", code: `type Point = readonly [number, number];` },
      { id: "c", code: `type Point = Array<number> & { length: 2 };` },
    ],
    correctId: "b",
    explanation:
      "`readonly [number, number]` blocks `p[0] = 1` and `push`. The plain tuple is mutable, and the `Array & { length: 2 }` version still allows writes and `push`.",
  },
  {
    id: 49,
    type: "match",
    topic: "typescript",
    difficulty: "easy",
    prompt: "Match each TypeScript concept to its meaning.",
    left: [
      { id: "union", label: "A | B" },
      { id: "inter", label: "A & B" },
      { id: "gen", label: "<T>" },
      { id: "lit", label: "\"admin\" | \"user\"" },
    ],
    right: [
      { id: "r1", label: "value is A or B" },
      { id: "r2", label: "value has both A and B" },
      { id: "r3", label: "generic type parameter" },
      { id: "r4", label: "string literal union" },
    ],
    pairs: { union: "r1", inter: "r2", gen: "r3", lit: "r4" },
    explanation:
      "`|` means either type, while `&` means the value must satisfy both at once. A union of string literals restricts a value to exactly those strings, and `<T>` declares a type parameter filled in at each use.",
  },
  {
    id: 50,
    type: "match",
    topic: "typescript",
    difficulty: "medium",
    prompt: "Match each utility type to its effect.",
    left: [
      { id: "partial", label: "Partial<T>" },
      { id: "required", label: "Required<T>" },
      { id: "pick", label: "Pick<T, K>" },
      { id: "omit", label: "Omit<T, K>" },
    ],
    right: [
      { id: "r1", label: "all properties optional" },
      { id: "r2", label: "all properties required" },
      { id: "r3", label: "keep only keys K" },
      { id: "r4", label: "remove keys K" },
    ],
    pairs: { partial: "r1", required: "r2", pick: "r3", omit: "r4" },
    explanation:
      "`Partial` and `Required` change whether properties are optional; `Pick` and `Omit` change which keys exist. `Pick` keeps the keys you list, and `Omit` keeps everything except them.",
  },
  {
    id: 51,
    type: "hotspot",
    topic: "typescript",
    difficulty: "medium",
    prompt: "Click the line that is a type error (strict mode).",
    code: `function greet(name: string) {
  return "Hello " + name;
}
greet(null);
const ok = greet("Ada");`,
    regions: [
      { id: "r1", label: "Line 1: function signature", startLine: 1, endLine: 1 },
      { id: "r2", label: "Line 2: return", startLine: 2, endLine: 2 },
      { id: "r3", label: "Line 4: greet(null)", startLine: 4, endLine: 4 },
      { id: "r4", label: "Line 5: greet(\"Ada\")", startLine: 5, endLine: 5 },
    ],
    correctRegionId: "r3",
    explanation:
      "Under strict null checks, `null` is not assignable to `string`, so the call on line 4 fails. The function body is fine; concatenating `name` is valid for any string.",
  },
  {
    id: 52,
    type: "hotspot",
    topic: "typescript",
    difficulty: "hard",
    prompt:
      "This code compiles with no errors, but it throws a TypeError at runtime.\n\nWhich line is the root cause, not just the line that crashes?",
    code: `const data: unknown = JSON.parse("{}");
const user = data as { name: string };
console.log(user.name.toUpperCase());
const n: number = 1;`,
    regions: [
      { id: "r1", label: "Line 1: parse into unknown", startLine: 1, endLine: 1 },
      { id: "r2", label: "Line 2: as { name: string }", startLine: 2, endLine: 2 },
      { id: "r3", label: "Line 3: name.toUpperCase()", startLine: 3, endLine: 3 },
      { id: "r4", label: "Line 4: number const", startLine: 4, endLine: 4 },
    ],
    correctRegionId: "r2",
    explanation:
      "The `as` assertion claims a shape nobody checked, which silences the compiler. Line 3 is where it crashes, but it's only a symptom; validate the data (a type guard or schema) instead of asserting.",
  },
  {
    id: 53,
    type: "output",
    topic: "typescript",
    difficulty: "medium",
    prompt: "What is logged at runtime?",
    code: `type User = { id: number };
const raw = JSON.parse('{"id":"42"}') as User;
console.log(typeof raw.id);`,
    accept: ["string", '"string"', "'string'"],
    explanation:
      "`as User` only changes what the compiler believes; nothing converts the data. The JSON has the string `\"42\"`, so at runtime `typeof raw.id` is `string`, even though the type says `number`.",
  },
  {
    id: 54,
    type: "output",
    topic: "typescript",
    difficulty: "medium",
    prompt: "This file is compiled with `tsc` and then run. What is logged? (two values, space-separated)",
    code: `enum Status {
  Active,
  Inactive,
}
console.log(Status[0], Status.Inactive);`,
    accept: ["Active 1", "Active, 1", "Active,1", '"Active" 1', "'Active' 1"],
    explanation:
      "Numeric enums compile to a real object with keys mapping both ways, so `Status[0]` looks up the name `\"Active\"`. Members count from 0, so `Inactive` is `1`, not `\"Inactive\"`.",
  },
  {
    id: 55,
    type: "single",
    topic: "typescript",
    difficulty: "hard",
    prompt:
      "Under `strict`, which of the last two lines fail to type-check?\n\n```ts\ntype Colors = Record<string, string | number[]>;\n\nconst a: Colors = { red: \"#f00\" };\nconst b = { red: \"#f00\" } satisfies Colors;\n\na.red.toUpperCase();\nb.red.toUpperCase();\n```",
    options: [
      { id: "a", label: "Only the b.red line" },
      { id: "b", label: "Both lines" },
      { id: "c", label: "Only the a.red line" },
      { id: "d", label: "Neither line" },
    ],
    correctId: "c",
    explanation:
      "The annotation widens `a` to `Colors`, so `a.red` is `string | number[]` and has no `toUpperCase`. `satisfies` checks `b` against `Colors` but keeps its inferred type, so `b.red` stays `string`.",
  },
  {
    id: 56,
    type: "single",
    topic: "typescript",
    difficulty: "easy",
    prompt: "What does `Readonly<T>` do?",
    options: [
      { id: "a", label: "Freezes the object at runtime, like `Object.freeze`" },
      { id: "b", label: "Marks every property readonly, including nested objects" },
      { id: "c", label: "Removes the optional modifier from every property" },
      { id: "d", label: "Marks the top-level properties readonly, at compile time only" },
    ],
    correctId: "d",
    explanation:
      "`Readonly<T>` is shallow: `cfg.theme = \"x\"` is an error, but `cfg.nested.size = 2` still compiles. It also does nothing at runtime; use `Object.freeze` for that.",
  },
  {
    id: 57,
    type: "single",
    topic: "typescript",
    difficulty: "medium",
    prompt: "What is a type guard?",
    options: [
      { id: "a", label: "An `as Foo` assertion that validates the value against `Foo` when the code runs" },
      { id: "b", label: "A `readonly` modifier that stops a variable's type from changing later" },
      { id: "c", label: "A runtime check, such as `typeof` or `instanceof`, that narrows the type in a branch" },
      { id: "d", label: "A generic constraint like `<T extends Foo>` that rejects bad arguments at runtime" },
    ],
    correctId: "c",
    explanation:
      "A type guard is real runtime code whose result TypeScript uses to narrow the type inside the `if`. `as` and generic constraints are compile-time only and check nothing while the program runs.",
  },
  {
    id: 58,
    type: "multi",
    topic: "typescript",
    difficulty: "medium",
    prompt:
      "Which of these types let you leave out the `name` property entirely when you write an object literal? (select all)",
    options: [
      { id: "a", label: "{ name?: string }" },
      { id: "b", label: "{ name: string | undefined }" },
      { id: "c", label: "{ name: optional string }" },
      { id: "d", label: "Partial<{ name: string }>" },
    ],
    correctIds: ["a", "d"],
    explanation:
      "`?` and `Partial` make the property omissible. `{ name: string | undefined }` still *requires* the `name` key (it may just be `undefined`), and `optional` is not a keyword.",
  },
  {
    id: 59,
    type: "boolean",
    topic: "typescript",
    difficulty: "easy",
    prompt:
      "True or false: the call `first([1, 2])` has the type `number`.\n\n```ts\nfunction first<T>(xs: T[]): T {\n  return xs[0];\n}\n```",
    correct: true,
    explanation:
      "TypeScript infers `T` as `number` from the argument and carries it to the return type, which is the point of generics. Note that `first([])` would return `undefined` at runtime while still claiming `T`.",
  },
  {
    id: 60,
    type: "fill",
    topic: "typescript",
    difficulty: "medium",
    prompt: "What operator extracts the property names of a type as a string union? `type Keys = ____ User;`",
    accept: ["keyof"],
    placeholder: "operator",
    explanation:
      "`keyof User` produces a union of `User`'s keys, e.g. `\"id\" | \"name\"`. `typeof` is different: it gets the type of a value, not the keys of a type.",
  },
  {
    id: 319,
    type: "hotspot",
    topic: "typescript",
    difficulty: "medium",
    prompt: "Click the line that is a type error.",
    code: `type User = { name: string };
const u: User = {
  name: "Ada",
  age: 30,
};
console.log(u.name);`,
    regions: [
      { id: "r1", label: "Line 1: type User", startLine: 1, endLine: 1 },
      { id: "r2", label: "Line 2: const u: User", startLine: 2, endLine: 2 },
      { id: "r3", label: "Line 3: name", startLine: 3, endLine: 3 },
      { id: "r4", label: "Line 4: age", startLine: 4, endLine: 4 },
      { id: "r5", label: "Line 5: closing };", startLine: 5, endLine: 5 },
      { id: "r6", label: "Line 6: log", startLine: 6, endLine: 6 },
    ],
    correctRegionId: "r4",
    explanation:
      "A fresh object literal assigned to a typed variable gets an excess property check, and `age` isn't on `User`. The error is on the `age` line, not the declaration; the same object passed through a separate variable would not be checked this way.",
  },
  {
    id: 320,
    type: "hotspot",
    topic: "typescript",
    difficulty: "medium",
    prompt: "Click the line that is a type error under strict null checks.",
    code: `function len(s: string) {
  return s.length;
}
const input: string | null = Math.random() > 0.5 ? "hi" : null;
len(input);
len(input ?? "");`,
    regions: [
      { id: "r1", label: "Line 1: function len", startLine: 1, endLine: 1 },
      { id: "r2", label: "Line 2: return length", startLine: 2, endLine: 2 },
      { id: "r3", label: "Line 3: closing brace", startLine: 3, endLine: 3 },
      { id: "r4", label: "Line 4: input union", startLine: 4, endLine: 4 },
      { id: "r5", label: "Line 5: len(input)", startLine: 5, endLine: 5 },
      { id: "r6", label: "Line 6: len(input ?? \"\")", startLine: 6, endLine: 6 },
    ],
    correctRegionId: "r5",
    explanation:
      "`string | null` is not assignable to `string`, so line 5 fails. Line 6 is fine because `?? \"\"` removes `null` from the type before the call.",
  },
  {
    id: 321,
    type: "hotspot",
    topic: "typescript",
    difficulty: "hard",
    prompt: "Click the line that is a type error.",
    code: `function pluck<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}
const user = { name: "Ada", age: 36 };
pluck(user, "name");
pluck(user, "email");`,
    regions: [
      { id: "r1", label: "Line 1: pluck signature", startLine: 1, endLine: 1 },
      { id: "r2", label: "Line 2: return obj[key]", startLine: 2, endLine: 2 },
      { id: "r3", label: "Line 3: closing brace", startLine: 3, endLine: 3 },
      { id: "r4", label: "Line 4: user object", startLine: 4, endLine: 4 },
      { id: "r5", label: "Line 5: pluck name", startLine: 5, endLine: 5 },
      { id: "r6", label: "Line 6: pluck email", startLine: 6, endLine: 6 },
    ],
    correctRegionId: "r6",
    explanation:
      "`K extends keyof T` limits `key` to `\"name\" | \"age\"`, so `\"email\"` is rejected at the call site. `obj[key]` inside the function is valid precisely because of that constraint.",
  },
  {
    id: 322,
    type: "snippet",
    topic: "typescript",
    difficulty: "medium",
    prompt: "Which snippet correctly narrows `value` to `string` before calling `.toUpperCase()`?",
    snippets: [
      {
        id: "a",
        code: `function show(value: string | number) {
  return value.toUpperCase();
}`,
      },
      {
        id: "b",
        code: `function show(value: string | number) {
  if (typeof value === "string") {
    return value.toUpperCase();
  }
  return String(value);
}`,
      },
      {
        id: "c",
        code: `function show(value: string | number) {
  return (value as number).toUpperCase();
}`,
      },
    ],
    correctId: "b",
    explanation:
      "The `typeof` check narrows the union to `string` inside that branch. Calling `.toUpperCase()` on `string | number` is an error, and asserting to `number` makes it worse, since numbers have no `toUpperCase`.",
  },
  {
    id: 323,
    type: "snippet",
    topic: "typescript",
    difficulty: "medium",
    prompt: "Which utility correctly builds a type with only `id` and `email` from `User`?",
    snippets: [
      { id: "a", code: `type User = { id: string; name: string; email: string };
type Contact = Pick<User, "id" | "email">;` },
      { id: "b", code: `type User = { id: string; name: string; email: string };
type Contact = Omit<User, "id" | "email">;` },
      { id: "c", code: `type User = { id: string; name: string; email: string };
type Contact = Partial<User>;` },
    ],
    correctId: "a",
    explanation:
      "`Pick` keeps the listed keys. `Omit` with the same keys does the opposite and leaves only `name`, and `Partial` keeps every key but makes them optional.",
  },
  {
    id: 324,
    type: "order",
    topic: "typescript",
    difficulty: "easy",
    prompt: "Order the typical steps to safely use an `unknown` JSON value:",
    items: [
      { id: "parse", label: "Parse / receive as unknown" },
      { id: "guard", label: "Validate / narrow with type guards" },
      { id: "use", label: "Use the narrowed fields" },
    ],
    correctOrder: ["parse", "guard", "use"],
    explanation:
      "Keep untrusted data as `unknown`, prove its shape at runtime, then use it. Jumping straight to use with `as` compiles but skips the proof.",
  },
  {
    id: 325,
    type: "output",
    topic: "typescript",
    difficulty: "easy",
    prompt: "What is logged at runtime?",
    code: `const modes = ["read", "write"] as const;
console.log(modes[0]);`,
    accept: ["read", '"read"', "'read'"],
    explanation:
      "`as const` gives the compiler a readonly tuple of literal types, but it erases completely. At runtime this is an ordinary array, so `read` is logged.",
  },
  {
    id: 326,
    type: "single",
    topic: "typescript",
    difficulty: "medium",
    prompt: "What is the `never` type mainly used for?",
    options: [
      { id: "a", label: "The return type of a function that returns nothing" },
      { id: "b", label: "Values that can never occur, such as the leftover case in an exhaustive switch" },
      { id: "c", label: "A value of any type that must be narrowed before use" },
      { id: "d", label: "Object properties that may be missing at runtime" },
    ],
    correctId: "b",
    explanation:
      "`never` has no values, so assigning a leftover case to it proves a switch is exhaustive, and functions that always throw return it. A function that returns nothing returns `void`, and \"must narrow before use\" describes `unknown`.",
  },
  {
    id: 327,
    type: "single",
    topic: "typescript",
    difficulty: "easy",
    prompt: "What does `Record<string, number>` describe?",
    options: [
      { id: "a", label: "A plain object type: string keys, number values" },
      { id: "b", label: "A `Map` object that you read with `.get(key)`" },
      { id: "c", label: "An array whose items are numbers" },
      { id: "d", label: "A tuple of exactly one string followed by one number" },
    ],
    correctId: "a",
    explanation:
      "`Record<K, V>` is a plain object type in which every key in `K` maps to a value of type `V`. It is not a `Map`: you read it with `obj[key]`, not `.get(key)`.",
  },
  {
    id: 328,
    type: "multi",
    topic: "typescript",
    difficulty: "medium",
    prompt: "In which declarations does `x` get the literal type `\"hi\"` rather than `string`? (select all)",
    options: [
      { id: "a", label: "const x = \"hi\";" },
      { id: "b", label: "let x = \"hi\";" },
      { id: "c", label: "const x: string = \"hi\";" },
      { id: "d", label: "let x = \"hi\" as const;" },
      { id: "e", label: "const x = \"hi\" satisfies string;" },
    ],
    correctIds: ["a", "d", "e"],
    explanation:
      "A `const` can never change, so it keeps the literal type, and `as const` or `satisfies` keep it too. `let` widens to `string` because it may be reassigned, and an explicit `: string` annotation replaces the literal type.",
  },
  {
    id: 329,
    type: "boolean",
    topic: "typescript",
    difficulty: "easy",
    prompt: "`interface` declarations with the same name in the same scope merge their members.",
    correct: true,
    explanation:
      "Declaration merging is an interface feature, which is how libraries let you add fields to their types. Declaring the same `type` alias twice is a duplicate-identifier error.",
  },
  {
    id: 330,
    type: "fill",
    topic: "typescript",
    difficulty: "medium",
    prompt:
      "Complete: `type NoName = ____<User, \"name\">` removes the `name` property from `User`.",
    accept: ["Omit"],
    placeholder: "utility type",
    explanation:
      "`Omit<User, \"name\">` keeps every key except `name`. `Exclude` sounds similar but works on union members, not object keys.",
  },
];
