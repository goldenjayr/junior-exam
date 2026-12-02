export type TestCase = {
  args: unknown[];
  expected: unknown;
  clickOn?: string;
  clicks?: number;
  /** SQL problems: seed schema + data before candidate query. */
  setupSql?: string;
  /** SQL problems: query persisted state after the candidate query. */
  verifySql?: string;
  /** SQL problems: expected rows returned by verifySql. */
  verifyExpected?: unknown;
  /**
   * When set, this case is an efficiency probe (soft).
   * Failing it does not flip overall correctness status.
   */
  maxMs?: number;
};

export type Problem = {
  id: number;
  title: string;
  category:
    | "arrays"
    | "strings"
    | "objects"
    | "logic"
    | "react"
    | "postgresql"
    | "prisma"
    | "python"
    | "typescript";
  kind?: "react" | "sql" | "prisma-schema" | "prisma-client" | "python" | "typescript";
  difficulty: "easy" | "medium" | "hard";
  instructions: string;
  fnName: string;
  starterCode: string;
  tests: TestCase[];
  /** Author hint for expected asymptotic cost (not graded in v1). */
  expectedComplexity?: { time: string; space?: string };
};

export const categories: Problem["category"][] = [
  "arrays",
  "strings",
  "objects",
  "logic",
  "react",
  "postgresql",
  "prisma",
  "python",
  "typescript",
];

/** Large inputs for efficiency probes — kept at module scope so expected stays stable. */
const PERF_TWO_SUM_N = 30000;
// Mostly 1s; unique pair at the end so nested loops do ~n² work before hitting it.
const perfTwoSumNums = Array.from({ length: PERF_TWO_SUM_N }, () => 1);
perfTwoSumNums[PERF_TWO_SUM_N - 2] = 2;
perfTwoSumNums[PERF_TWO_SUM_N - 1] = 9;
const perfTwoSumTarget = 11;
const perfTwoSumExpected = [PERF_TWO_SUM_N - 2, PERF_TWO_SUM_N - 1];

const PERF_DEDUPE_N = 80000;
const perfDedupeInput = Array.from({ length: PERF_DEDUPE_N }, (_, i) => i % 40000);
const perfDedupeExpected = Array.from({ length: 40000 }, (_, i) => i);

const PERF_ANAGRAM_HALF = 4000;
const perfAnagramA = "a".repeat(PERF_ANAGRAM_HALF) + "b".repeat(PERF_ANAGRAM_HALF);
const perfAnagramB = "b".repeat(PERF_ANAGRAM_HALF) + "a".repeat(PERF_ANAGRAM_HALF);

const PERF_MERGE_N = 15000;
const perfMergeA = Array.from({ length: PERF_MERGE_N }, (_, i) => i * 2);
const perfMergeB = Array.from({ length: PERF_MERGE_N }, (_, i) => i * 2 + 1);
const perfMergeExpected = Array.from({ length: PERF_MERGE_N * 2 }, (_, i) => i);

const PERF_FIB_N = 40;
const perfFibExpected = (() => {
  const out: number[] = [];
  let a = 0;
  let b = 1;
  for (let i = 0; i < PERF_FIB_N; i++) {
    out.push(a);
    [a, b] = [b, a + b];
  }
  return out;
})();

export const problems: Problem[] = [
  {
    id: 1,
    title: "Filter Active Users",
    category: "arrays",
    difficulty: "easy",
    instructions:
      "Complete getActiveUsers so it returns only users whose active property is true.",
    fnName: "getActiveUsers",
    starterCode: `function getActiveUsers(users) {
  // Write your solution here

}`,
    tests: [
      {
        args: [
          [
            { id: 1, name: "John", active: true },
            { id: 2, name: "Maria", active: false },
            { id: 3, name: "Peter", active: true },
          ],
        ],
        expected: [
          { id: 1, name: "John", active: true },
          { id: 3, name: "Peter", active: true },
        ],
      },
      {
        args: [[{ id: 1, name: "Solo", active: false }]],
        expected: [],
      },
      { args: [[]], expected: [] },
    ],
  },
  {
    id: 2,
    title: "Count Employees by Role",
    category: "objects",
    difficulty: "easy",
    instructions:
      "Complete countEmployeesByRole so it returns an object mapping each role to the number of employees with that role.",
    fnName: "countEmployeesByRole",
    starterCode: `function countEmployeesByRole(employees) {
  // Write your solution here

}`,
    tests: [
      {
        args: [
          [
            { name: "John", role: "Developer" },
            { name: "Maria", role: "Developer" },
            { name: "Peter", role: "Designer" },
            { name: "Angela", role: "QA" },
          ],
        ],
        expected: { Developer: 2, Designer: 1, QA: 1 },
      },
      { args: [[]], expected: {} },
    ],
  },
  {
    id: 3,
    title: "Find Employee by ID",
    category: "arrays",
    difficulty: "easy",
    instructions:
      "Complete findEmployeeById so it returns the employee with the matching id, or undefined when no employee matches.",
    fnName: "findEmployeeById",
    starterCode: `function findEmployeeById(employees, id) {
  // Write your solution here

}`,
    tests: [
      {
        args: [
          [
            { id: 1, name: "John" },
            { id: 2, name: "Maria" },
          ],
          2,
        ],
        expected: { id: 2, name: "Maria" },
      },
      {
        args: [[{ id: 1, name: "John" }], 99],
        expected: undefined,
      },
    ],
  },
  {
    id: 4,
    title: "Remove Duplicate Numbers",
    category: "arrays",
    difficulty: "easy",
    instructions:
      "Complete removeDuplicates so it returns a new array containing only unique numbers, keeping the original order.",
    fnName: "removeDuplicates",
    starterCode: `function removeDuplicates(numbers) {
  // Write your solution here

}`,
    expectedComplexity: { time: "O(n)" },
    tests: [
      { args: [[1, 2, 2, 3, 4, 4, 5]], expected: [1, 2, 3, 4, 5] },
      { args: [[7, 7, 7]], expected: [7] },
      { args: [[]], expected: [] },
      // Nested membership scans blow past this; Set/filter is well under.
      {
        args: [perfDedupeInput],
        expected: perfDedupeExpected,
        maxMs: 300,
      },
    ],
  },
  {
    id: 5,
    title: "Calculate Average Score",
    category: "arrays",
    difficulty: "easy",
    instructions:
      "Complete calculateAverage so it returns the average of all scores.",
    fnName: "calculateAverage",
    starterCode: `function calculateAverage(scores) {
  // Write your solution here

}`,
    tests: [
      { args: [[90, 80, 100, 95]], expected: 91.25 },
      { args: [[10]], expected: 10 },
    ],
  },
  {
    id: 6,
    title: "Reverse a String",
    category: "strings",
    difficulty: "easy",
    instructions:
      "Complete reverseString so it returns the input string reversed.",
    fnName: "reverseString",
    starterCode: `function reverseString(text) {
  // Write your solution here

}`,
    tests: [
      { args: ["hello"], expected: "olleh" },
      { args: ["a"], expected: "a" },
      { args: [""], expected: "" },
    ],
  },
  {
    id: 7,
    title: "Check for Palindrome",
    category: "strings",
    difficulty: "easy",
    instructions:
      "Complete isPalindrome so it returns true when the string reads the same forwards and backwards (case-insensitive).",
    fnName: "isPalindrome",
    starterCode: `function isPalindrome(text) {
  // Write your solution here

}`,
    tests: [
      { args: ["Racecar"], expected: true },
      { args: ["hello"], expected: false },
      { args: [""], expected: true },
    ],
  },
  {
    id: 8,
    title: "Sum of Even Numbers",
    category: "arrays",
    difficulty: "easy",
    instructions:
      "Complete sumEvens so it returns the sum of all even numbers in the array.",
    fnName: "sumEvens",
    starterCode: `function sumEvens(numbers) {
  // Write your solution here

}`,
    tests: [
      { args: [[1, 2, 3, 4, 5, 6]], expected: 12 },
      { args: [[1, 3, 5]], expected: 0 },
      { args: [[]], expected: 0 },
    ],
  },
  {
    id: 9,
    title: "FizzBuzz",
    category: "logic",
    difficulty: "easy",
    instructions:
      'Complete fizzBuzz so it returns an array from 1 to n where multiples of 3 are "Fizz", multiples of 5 are "Buzz", and multiples of both are "FizzBuzz".',
    fnName: "fizzBuzz",
    starterCode: `function fizzBuzz(n) {
  // Write your solution here

}`,
    tests: [
      {
        args: [15],
        expected: [
          1, 2, "Fizz", 4, "Buzz", "Fizz", 7, 8, "Fizz", "Buzz", 11, "Fizz",
          13, 14, "FizzBuzz",
        ],
      },
      { args: [3], expected: [1, 2, "Fizz"] },
    ],
  },
  {
    id: 10,
    title: "Group Products by Category",
    category: "objects",
    difficulty: "medium",
    instructions:
      "Complete groupByCategory so it returns an object mapping each category to an array of product names in that category.",
    fnName: "groupByCategory",
    starterCode: `function groupByCategory(products) {
  // Write your solution here

}`,
    tests: [
      {
        args: [
          [
            { name: "Laptop", category: "Electronics" },
            { name: "Shirt", category: "Clothing" },
            { name: "Phone", category: "Electronics" },
          ],
        ],
        expected: {
          Electronics: ["Laptop", "Phone"],
          Clothing: ["Shirt"],
        },
      },
      { args: [[]], expected: {} },
    ],
  },
  {
    id: 11,
    title: "Flatten a Nested Array",
    category: "arrays",
    difficulty: "medium",
    instructions:
      "Complete flatten so it returns a single-level array from an array nested to any depth.",
    fnName: "flatten",
    starterCode: `function flatten(values) {
  // Write your solution here

}`,
    tests: [
      { args: [[1, [2, [3, [4]]], 5]], expected: [1, 2, 3, 4, 5] },
      { args: [[1, 2, 3]], expected: [1, 2, 3] },
      { args: [[]], expected: [] },
    ],
  },
  {
    id: 12,
    title: "Chunk an Array",
    category: "arrays",
    difficulty: "medium",
    instructions:
      "Complete chunk so it splits the array into groups of the given size. The final group may be smaller.",
    fnName: "chunk",
    starterCode: `function chunk(values, size) {
  // Write your solution here

}`,
    tests: [
      {
        args: [[1, 2, 3, 4, 5], 2],
        expected: [[1, 2], [3, 4], [5]],
      },
      { args: [[1, 2, 3], 3], expected: [[1, 2, 3]] },
      { args: [[], 2], expected: [] },
    ],
  },
  {
    id: 13,
    title: "Sort Employees by Age",
    category: "arrays",
    difficulty: "medium",
    instructions:
      "Complete sortByAge so it returns a new array of employees sorted by age ascending. Do not mutate the input array.",
    fnName: "sortByAge",
    starterCode: `function sortByAge(employees) {
  // Write your solution here

}`,
    tests: [
      {
        args: [
          [
            { name: "John", age: 32 },
            { name: "Maria", age: 25 },
            { name: "Peter", age: 28 },
          ],
        ],
        expected: [
          { name: "Maria", age: 25 },
          { name: "Peter", age: 28 },
          { name: "John", age: 32 },
        ],
      },
      { args: [[]], expected: [] },
    ],
  },
  {
    id: 14,
    title: "Count Vowels",
    category: "strings",
    difficulty: "easy",
    instructions:
      "Complete countVowels so it returns the number of vowels (a, e, i, o, u) in the string, case-insensitive.",
    fnName: "countVowels",
    starterCode: `function countVowels(text) {
  // Write your solution here

}`,
    tests: [
      { args: ["JavaScript"], expected: 3 },
      { args: ["AEIOU"], expected: 5 },
      { args: ["xyz"], expected: 0 },
    ],
  },
  {
    id: 15,
    title: "Find the Longest Word",
    category: "strings",
    difficulty: "medium",
    instructions:
      "Complete longestWord so it returns the longest word in the sentence. If several words tie, return the first one.",
    fnName: "longestWord",
    starterCode: `function longestWord(sentence) {
  // Write your solution here

}`,
    tests: [
      {
        args: ["The quick brown fox jumped over the lazy dog"],
        expected: "jumped",
      },
      { args: ["one two six"], expected: "one" },
    ],
  },
  {
    id: 16,
    title: "Capitalize Each Word",
    category: "strings",
    difficulty: "easy",
    instructions:
      "Complete capitalizeWords so it returns the sentence with the first letter of every word uppercased.",
    fnName: "capitalizeWords",
    starterCode: `function capitalizeWords(sentence) {
  // Write your solution here

}`,
    tests: [
      { args: ["hello world"], expected: "Hello World" },
      { args: ["javaScript is fun"], expected: "JavaScript Is Fun" },
      { args: [""], expected: "" },
    ],
  },
  {
    id: 17,
    title: "Find Min and Max",
    category: "arrays",
    difficulty: "easy",
    instructions:
      "Complete minMax so it returns an object with the smallest and largest numbers, e.g. { min: 1, max: 9 }.",
    fnName: "minMax",
    starterCode: `function minMax(numbers) {
  // Write your solution here

}`,
    tests: [
      { args: [[3, 1, 9, 4]], expected: { min: 1, max: 9 } },
      { args: [[5]], expected: { min: 5, max: 5 } },
      { args: [[-2, -8, 0]], expected: { min: -8, max: 0 } },
    ],
  },
  {
    id: 18,
    title: "Count Character Occurrences",
    category: "strings",
    difficulty: "medium",
    instructions:
      "Complete charCount so it returns an object mapping each character in the string to how many times it appears.",
    fnName: "charCount",
    starterCode: `function charCount(text) {
  // Write your solution here

}`,
    tests: [
      { args: ["hello"], expected: { h: 1, e: 1, l: 2, o: 1 } },
      { args: [""], expected: {} },
    ],
  },
  {
    id: 19,
    title: "Sum Nested Values",
    category: "objects",
    difficulty: "medium",
    instructions:
      "Complete totalCartPrice so it returns the total price of the cart: sum of price × quantity for every item.",
    fnName: "totalCartPrice",
    starterCode: `function totalCartPrice(items) {
  // Write your solution here

}`,
    tests: [
      {
        args: [
          [
            { name: "Pen", price: 2, quantity: 3 },
            { name: "Book", price: 10, quantity: 1 },
          ],
        ],
        expected: 16,
      },
      { args: [[]], expected: 0 },
    ],
  },
  {
    id: 20,
    title: "Merge Two Sorted Arrays",
    category: "arrays",
    difficulty: "medium",
    instructions:
      "Complete mergeSorted so it merges two arrays that are already sorted ascending into one sorted array.",
    fnName: "mergeSorted",
    starterCode: `function mergeSorted(a, b) {
  // Write your solution here

}`,
    expectedComplexity: { time: "O(n + m)" },
    tests: [
      { args: [[1, 3, 5], [2, 4, 6]], expected: [1, 2, 3, 4, 5, 6] },
      { args: [[], [1, 2]], expected: [1, 2] },
      { args: [[1, 1], [1]], expected: [1, 1, 1] },
      // Catches pathological quadratic merges; concat+sort / two-pointer stay under.
      {
        args: [perfMergeA, perfMergeB],
        expected: perfMergeExpected,
        maxMs: 400,
      },
    ],
  },
  {
    id: 21,
    title: "Check Anagrams",
    category: "strings",
    difficulty: "medium",
    instructions:
      "Complete isAnagram so it returns true when the two strings contain exactly the same letters (case-insensitive).",
    fnName: "isAnagram",
    starterCode: `function isAnagram(a, b) {
  // Write your solution here

}`,
    expectedComplexity: { time: "O(n)" },
    tests: [
      { args: ["listen", "silent"], expected: true },
      { args: ["Hello", "olleh"], expected: true },
      { args: ["hello", "world"], expected: false },
      { args: ["aab", "abb"], expected: false },
      // Nested char scans struggle; sort/count stays under budget.
      {
        args: [perfAnagramA, perfAnagramB],
        expected: true,
        maxMs: 200,
      },
    ],
  },
  {
    id: 22,
    title: "Pluck a Property",
    category: "objects",
    difficulty: "easy",
    instructions:
      "Complete pluck so it returns an array of the given property's value from every object.",
    fnName: "pluck",
    starterCode: `function pluck(items, key) {
  // Write your solution here

}`,
    tests: [
      {
        args: [
          [
            { name: "John", age: 30 },
            { name: "Maria", age: 25 },
          ],
          "name",
        ],
        expected: ["John", "Maria"],
      },
      { args: [[], "name"], expected: [] },
    ],
  },
  {
    id: 23,
    title: "Two Sum",
    category: "logic",
    difficulty: "hard",
    instructions:
      "Complete twoSum so it returns the indices of the two numbers that add up to the target, as [i, j] with i < j. Assume exactly one solution exists.",
    fnName: "twoSum",
    starterCode: `function twoSum(numbers, target) {
  // Write your solution here

}`,
    expectedComplexity: { time: "O(n)" },
    tests: [
      { args: [[2, 7, 11, 15], 9], expected: [0, 1] },
      { args: [[3, 2, 4], 6], expected: [1, 2] },
      { args: [[3, 3], 6], expected: [0, 1] },
      // Nested loops often exceed this; a hash map stays well under.
      {
        args: [perfTwoSumNums, perfTwoSumTarget],
        expected: perfTwoSumExpected,
        maxMs: 300,
      },
    ],
  },
  {
    id: 24,
    title: "Balanced Brackets",
    category: "logic",
    difficulty: "hard",
    instructions:
      "Complete isBalanced so it returns true when every opening bracket ( [ { has a matching closing bracket in the correct order.",
    fnName: "isBalanced",
    starterCode: `function isBalanced(text) {
  // Write your solution here

}`,
    tests: [
      { args: ["([]{})"], expected: true },
      { args: ["([)]"], expected: false },
      { args: ["((("], expected: false },
      { args: [""], expected: true },
    ],
  },
  {
    id: 25,
    title: "Running Total",
    category: "logic",
    difficulty: "hard",
    instructions:
      "Complete runningTotal so it returns an array where each element is the sum of all numbers up to and including that position.",
    fnName: "runningTotal",
    starterCode: `function runningTotal(numbers) {
  // Write your solution here

}`,
    tests: [
      { args: [[1, 2, 3, 4]], expected: [1, 3, 6, 10] },
      { args: [[5]], expected: [5] },
      { args: [[]], expected: [] },
    ],
  },
  {
    id: 26,
    title: "Fibonacci Sequence",
    category: "logic",
    difficulty: "medium",
    instructions:
      "Complete fibonacci so it returns an array with the first n Fibonacci numbers, starting 0, 1.",
    fnName: "fibonacci",
    starterCode: `function fibonacci(n) {
  // Write your solution here

}`,
    expectedComplexity: { time: "O(n)" },
    tests: [
      { args: [7], expected: [0, 1, 1, 2, 3, 5, 8] },
      { args: [1], expected: [0] },
      { args: [0], expected: [] },
      // Naive exponential recursion blows past this; iterative stays under.
      {
        args: [PERF_FIB_N],
        expected: perfFibExpected,
        maxMs: 100,
      },
    ],
  },
  {
    id: 27,
    title: "Title from Slug",
    category: "strings",
    difficulty: "easy",
    instructions:
      'Complete unslug so it converts a-slug-like-this into "A Slug Like This".',
    fnName: "unslug",
    starterCode: `function unslug(slug) {
  // Write your solution here

}`,
    tests: [
      { args: ["hello-world"], expected: "Hello World" },
      { args: ["a"], expected: "A" },
    ],
  },
  {
    id: 28,
    title: "Greeting Component",
    category: "react",
    kind: "react",
    difficulty: "easy",
    instructions:
      'Complete the Greeting component so it renders an <h1> saying "Hello, <name>!" using the name prop.',
    fnName: "Greeting",
    starterCode: `function Greeting({ name }) {
  // Return your JSX here

}`,
    tests: [
      { args: [{ name: "Maria" }], expected: "Hello, Maria!" },
      { args: [{ name: "John" }], expected: "Hello, John!" },
    ],
  },
  {
    id: 29,
    title: "Item Counter Label",
    category: "react",
    kind: "react",
    difficulty: "easy",
    instructions:
      'Complete CartSummary so it renders "<n> items in cart" where n is the length of the items prop array.',
    fnName: "CartSummary",
    starterCode: `function CartSummary({ items }) {
  // Return your JSX here

}`,
    tests: [
      { args: [{ items: ["Pen", "Book", "Mug"] }], expected: "3 items in cart" },
      { args: [{ items: [] }], expected: "0 items in cart" },
    ],
  },
  {
    id: 30,
    title: "Conditional Status Badge",
    category: "react",
    kind: "react",
    difficulty: "easy",
    instructions:
      'Complete StatusBadge so it renders "Online" when the active prop is true and "Offline" when it is false.',
    fnName: "StatusBadge",
    starterCode: `function StatusBadge({ active }) {
  // Return your JSX here

}`,
    tests: [
      { args: [{ active: true }], expected: "Online" },
      { args: [{ active: false }], expected: "Offline" },
    ],
  },
  {
    id: 31,
    title: "Render a User List",
    category: "react",
    kind: "react",
    difficulty: "medium",
    instructions:
      "Complete UserList so it renders a <ul> with one <li> per user showing the user's name.",
    fnName: "UserList",
    starterCode: `function UserList({ users }) {
  // Return your JSX here

}`,
    tests: [
      {
        args: [
          {
            users: [
              { id: 1, name: "John" },
              { id: 2, name: "Maria" },
            ],
          },
        ],
        expected: "John Maria",
      },
      { args: [{ users: [{ id: 1, name: "Solo" }] }], expected: "Solo" },
    ],
  },
  {
    id: 32,
    title: "Click Counter",
    category: "react",
    kind: "react",
    difficulty: "medium",
    instructions:
      'Complete Counter so it renders "Count: <n>" followed by a <button> labeled "+" (in that order) that increments the count on every click. Start at 0. Use the useState hook (available as React.useState).',
    fnName: "Counter",
    starterCode: `function Counter() {
  // Return your JSX here — e.g. <p>Count: 0</p> plus a <button>

}`,
    tests: [
      { args: [{}], expected: "Count: 0 +" },
      { args: [{}], clickOn: "button", clicks: 3, expected: "Count: 3 +" },
    ],
  },
  {
    id: 33,
    title: "Show / Hide Toggle",
    category: "react",
    kind: "react",
    difficulty: "hard",
    instructions:
      'Complete Toggle so it renders a <button> labeled "Toggle" followed by a message (in that order) that switches between "Visible" and "Hidden" on each click. Start with "Visible". Use React.useState.',
    fnName: "Toggle",
    starterCode: `function Toggle() {
  // Return your JSX here

}`,
    tests: [
      { args: [{}], expected: "Toggle Visible" },
      { args: [{}], clickOn: "button", clicks: 1, expected: "Toggle Hidden" },
      { args: [{}], clickOn: "button", clicks: 2, expected: "Toggle Visible" },
    ],
  },
  {
    id: 34,
    title: "Active Users",
    category: "postgresql",
    kind: "sql",
    difficulty: "easy",
    instructions:
      "Write a query that returns the id, name, and active status of active users. Order the rows by id.",
    fnName: "query",
    starterCode: `-- SELECT active users
`,
    tests: [
      {
        args: [],
        setupSql: `
          CREATE TABLE users (id INT PRIMARY KEY, name TEXT, active BOOLEAN);
          INSERT INTO users VALUES
            (1, 'John', true),
            (2, 'Maria', false),
            (3, 'Peter', true);
        `,
        expected: [
          { id: 1, name: "John", active: true },
          { id: 3, name: "Peter", active: true },
        ],
      },
      {
        args: [],
        setupSql: `
          CREATE TABLE users (id INT PRIMARY KEY, name TEXT, active BOOLEAN);
          INSERT INTO users VALUES
            (4, 'Angela', false),
            (7, 'Noah', true),
            (2, 'Lina', true);
        `,
        expected: [
          { id: 2, name: "Lina", active: true },
          { id: 7, name: "Noah", active: true },
        ],
      },
    ],
  },
  {
    id: 35,
    title: "Orders for Customer",
    category: "postgresql",
    kind: "sql",
    difficulty: "easy",
    instructions:
      "Write a query that returns the id and total of every order placed by the customer named Maria. Order the rows by order id.",
    fnName: "query",
    starterCode: `-- SELECT Maria's orders
`,
    tests: [
      {
        args: [],
        setupSql: `
          CREATE TABLE customers (id INT PRIMARY KEY, name TEXT);
          CREATE TABLE orders (
            id INT PRIMARY KEY,
            customer_id INT REFERENCES customers(id),
            total INT
          );
          INSERT INTO customers VALUES (1, 'John'), (2, 'Maria'), (3, 'Peter');
          INSERT INTO orders VALUES
            (10, 2, 75),
            (11, 1, 40),
            (12, 2, 120);
        `,
        expected: [
          { id: 10, total: 75 },
          { id: 12, total: 120 },
        ],
      },
      {
        args: [],
        setupSql: `
          CREATE TABLE customers (id INT PRIMARY KEY, name TEXT);
          CREATE TABLE orders (
            id INT PRIMARY KEY,
            customer_id INT REFERENCES customers(id),
            total INT
          );
          INSERT INTO customers VALUES (2, 'John'), (7, 'Maria'), (9, 'Peter');
          INSERT INTO orders VALUES
            (20, 7, 55),
            (21, 2, 90),
            (22, 7, 140);
        `,
        expected: [
          { id: 20, total: 55 },
          { id: 22, total: 140 },
        ],
      },
    ],
  },
  {
    id: 36,
    title: "Count by Status",
    category: "postgresql",
    kind: "sql",
    difficulty: "medium",
    instructions:
      "Write a query that groups tickets by status and returns each status with its count as an integer column named count. Order the rows by status.",
    fnName: "query",
    starterCode: `-- Count tickets by status
`,
    tests: [
      {
        args: [],
        setupSql: `
          CREATE TABLE tickets (id INT PRIMARY KEY, status TEXT);
          INSERT INTO tickets VALUES
            (1, 'closed'),
            (2, 'open'),
            (3, 'open'),
            (4, 'pending');
        `,
        expected: [
          { status: "closed", count: 1 },
          { status: "open", count: 2 },
          { status: "pending", count: 1 },
        ],
      },
      {
        args: [],
        setupSql: `
          CREATE TABLE tickets (id INT PRIMARY KEY, status TEXT);
          INSERT INTO tickets VALUES
            (10, 'closed'),
            (11, 'closed'),
            (12, 'closed'),
            (13, 'open');
        `,
        expected: [
          { status: "closed", count: 3 },
          { status: "open", count: 1 },
        ],
      },
    ],
  },
  {
    id: 37,
    title: "Recent Posts",
    category: "postgresql",
    kind: "sql",
    difficulty: "medium",
    instructions:
      "Write a query that returns the id, title, and published_at date of posts published on or after 2024-01-01. Order newest posts first.",
    fnName: "query",
    starterCode: `-- SELECT recent posts
`,
    tests: [
      {
        args: [],
        setupSql: `
          CREATE TABLE posts (id INT PRIMARY KEY, title TEXT, published_at DATE);
          INSERT INTO posts VALUES
            (1, 'Old News', '2023-12-31'),
            (2, 'New Year', '2024-01-01'),
            (3, 'Spring Update', '2024-04-15');
        `,
        expected: [
          {
            id: 3,
            title: "Spring Update",
            published_at: new Date("2024-04-15T00:00:00.000Z"),
          },
          {
            id: 2,
            title: "New Year",
            published_at: new Date("2024-01-01T00:00:00.000Z"),
          },
        ],
      },
    ],
  },
  {
    id: 38,
    title: "Insert Returning",
    category: "postgresql",
    kind: "sql",
    difficulty: "medium",
    instructions:
      "Insert a product with id 1, name Mug, and price 9.5. Return the inserted row's id, name, and price.",
    fnName: "query",
    starterCode: `-- INSERT a product and RETURN it
`,
    tests: [
      {
        args: [],
        setupSql: `
          CREATE TABLE products (
            id SERIAL PRIMARY KEY,
            name TEXT,
            price NUMERIC
          );
        `,
        expected: [{ id: 1, name: "Mug", price: "9.5" }],
        verifySql: "SELECT id, name, price FROM products ORDER BY id;",
        verifyExpected: [{ id: 1, name: "Mug", price: "9.5" }],
      },
    ],
  },
  {
    id: 39,
    title: "Join and Filter",
    category: "postgresql",
    kind: "sql",
    difficulty: "medium",
    instructions:
      "Write a query that returns each customer name and matching order id for orders with a total greater than 100. Name the order id column order_id and order the rows by order id.",
    fnName: "query",
    starterCode: `-- Join customers and orders
`,
    tests: [
      {
        args: [],
        setupSql: `
          CREATE TABLE customers (id INT PRIMARY KEY, name TEXT);
          CREATE TABLE orders (
            id INT PRIMARY KEY,
            customer_id INT REFERENCES customers(id),
            total INT
          );
          INSERT INTO customers VALUES (1, 'John'), (2, 'Maria'), (3, 'Peter');
          INSERT INTO orders VALUES
            (20, 1, 90),
            (21, 2, 150),
            (22, 1, 220),
            (23, 3, 100);
        `,
        expected: [
          { name: "Maria", order_id: 21 },
          { name: "John", order_id: 22 },
        ],
      },
    ],
  },
  {
    id: 40,
    title: "Unique User Email",
    category: "prisma",
    kind: "prisma-schema",
    difficulty: "easy",
    instructions:
      "Write a Prisma schema with a User model. It must have an Int id marked @id and a String email marked @unique.",
    fnName: "schema",
    starterCode: `model User {
  // Add id and email fields
}`,
    tests: [
      {
        args: [],
        expected: {
          enums: [],
          models: [
            {
              name: "User",
              fields: [
                { name: "id", type: "Int", attributes: ["id"] },
                { name: "email", type: "String", attributes: ["unique"] },
              ],
            },
          ],
        },
      },
    ],
  },
  {
    id: 41,
    title: "User–Post 1-n",
    category: "prisma",
    kind: "prisma-schema",
    difficulty: "medium",
    instructions:
      "Write User and Post models for a one-to-many relationship. User needs posts Post[]. Post needs authorId Int and author User with @relation(fields: [authorId], references: [id]).",
    fnName: "schema",
    starterCode: `model User {
  // Add id and posts fields
}

model Post {
  // Add id, authorId, and author fields
}`,
    tests: [
      {
        args: [],
        expected: {
          enums: [],
          models: [
            {
              name: "User",
              fields: [{ name: "posts", type: "Post[]", attributes: [] }],
            },
            {
              name: "Post",
              fields: [
                { name: "authorId", type: "Int", attributes: [] },
                {
                  name: "author",
                  type: "User",
                  attributes: ["relation(fields:[authorId],references:[id])"],
                },
              ],
            },
          ],
        },
      },
    ],
  },
  {
    id: 42,
    title: "Role Enum",
    category: "prisma",
    kind: "prisma-schema",
    difficulty: "medium",
    instructions:
      "Write a Role enum with USER and ADMIN values, then add a User model with a role field of type Role.",
    fnName: "schema",
    starterCode: `enum Role {
  // Add USER and ADMIN
}

model User {
  // Add id and role fields
}`,
    tests: [
      {
        args: [],
        expected: {
          enums: [{ name: "Role", values: ["USER", "ADMIN"] }],
          models: [
            {
              name: "User",
              fields: [{ name: "role", type: "Role", attributes: [] }],
            },
          ],
        },
      },
    ],
  },
  {
    id: 43,
    title: "Active Users Args",
    category: "prisma",
    kind: "prisma-client",
    difficulty: "easy",
    instructions:
      "Return the arguments object for prisma.user.findMany(...) that selects active users.",
    fnName: "findActiveUsersArgs",
    starterCode: `function findActiveUsersArgs() {
  // Return args for prisma.user.findMany(...)

}`,
    tests: [
      {
        args: [],
        expected: { where: { active: true } },
      },
    ],
  },
  {
    id: 44,
    title: "Posts With Author",
    category: "prisma",
    kind: "prisma-client",
    difficulty: "medium",
    instructions:
      "Return the arguments object for prisma.post.findMany(...) that selects published posts and includes each post's author.",
    fnName: "findPublishedPostsArgs",
    starterCode: `function findPublishedPostsArgs() {
  // Return args for prisma.post.findMany(...)

}`,
    tests: [
      {
        args: [],
        expected: {
          where: { published: true },
          include: { author: true },
        },
      },
    ],
  },
  {
    id: 45,
    title: "Create Post Connect",
    category: "prisma",
    kind: "prisma-client",
    difficulty: "medium",
    instructions:
      'Return the arguments object for prisma.post.create(...) that creates a post titled "Hi" and connects it to the author with id 1.',
    fnName: "createPostArgs",
    starterCode: `function createPostArgs() {
  // Return args for prisma.post.create(...)

}`,
    tests: [
      {
        args: [],
        expected: {
          data: {
            title: "Hi",
            author: { connect: { id: 1 } },
          },
        },
      },
    ],
  },
  {
    id: 46,
    title: "Filter Active Users",
    category: "python",
    kind: "python",
    difficulty: "easy",
    instructions:
      "Complete get_active_users so it returns only users whose active property is true.",
    fnName: "get_active_users",
    starterCode: `def get_active_users(users):
    # Write your solution here
    pass`,
    tests: [
      {
        args: [
          [
            { id: 1, name: "John", active: true },
            { id: 2, name: "Maria", active: false },
            { id: 3, name: "Peter", active: true },
          ],
        ],
        expected: [
          { id: 1, name: "John", active: true },
          { id: 3, name: "Peter", active: true },
        ],
      },
      {
        args: [[{ id: 1, name: "Solo", active: false }]],
        expected: [],
      },
      { args: [[]], expected: [] },
    ],
  },
  {
    id: 47,
    title: "Word Lengths",
    category: "python",
    kind: "python",
    difficulty: "easy",
    instructions:
      "Complete word_lengths so it returns a list containing the length of each word.",
    fnName: "word_lengths",
    starterCode: `def word_lengths(words):
    # Write your solution here
    pass`,
    tests: [
      { args: [["hi", "world"]], expected: [2, 5] },
      { args: [[]], expected: [] },
    ],
  },
  {
    id: 48,
    title: "Group by Category",
    category: "python",
    kind: "python",
    difficulty: "medium",
    instructions:
      "Complete group_by_category so it returns a dict mapping each category to a list of product names in that category.",
    fnName: "group_by_category",
    starterCode: `def group_by_category(products):
    # Write your solution here
    pass`,
    tests: [
      {
        args: [
          [
            { name: "Laptop", category: "Electronics" },
            { name: "Shirt", category: "Clothing" },
            { name: "Phone", category: "Electronics" },
          ],
        ],
        expected: {
          Electronics: ["Laptop", "Phone"],
          Clothing: ["Shirt"],
        },
      },
      { args: [[]], expected: {} },
    ],
  },
  {
    id: 49,
    title: "Is Palindrome",
    category: "python",
    kind: "python",
    difficulty: "medium",
    instructions:
      "Complete is_palindrome so it ignores non-alphanumeric characters and case when checking whether text is a palindrome.",
    fnName: "is_palindrome",
    starterCode: `def is_palindrome(text):
    # Write your solution here
    pass`,
    tests: [
      { args: ["A man, a plan, a canal: Panama"], expected: true },
      { args: ["hello"], expected: false },
    ],
  },
  {
    id: 50,
    title: "Top N Frequencies",
    category: "python",
    kind: "python",
    difficulty: "medium",
    instructions:
      "Complete top_n_frequencies so it returns the top n [word, count] pairs ordered by count descending, then word ascending for ties.",
    fnName: "top_n_frequencies",
    starterCode: `def top_n_frequencies(words, n):
    # Write your solution here
    pass`,
    tests: [
      {
        args: [["a", "b", "a", "c", "b", "a"], 2],
        expected: [
          ["a", 3],
          ["b", 2],
        ],
      },
      {
        args: [["pear", "apple", "pear", "apple", "banana"], 3],
        expected: [
          ["apple", 2],
          ["pear", 2],
          ["banana", 1],
        ],
      },
    ],
  },
  {
    id: 51,
    title: "Flatten Nested Lists",
    category: "python",
    kind: "python",
    difficulty: "hard",
    instructions:
      "Complete flatten so it recursively flattens nested lists into a flat list of integers.",
    fnName: "flatten",
    starterCode: `def flatten(values):
    # Write your solution here
    pass`,
    tests: [
      { args: [[[1, [2, 3]], 4]], expected: [1, 2, 3, 4] },
      { args: [[]], expected: [] },
    ],
  },
  {
    id: 52,
    title: "Typed Active Users",
    category: "typescript",
    kind: "typescript",
    difficulty: "easy",
    instructions:
      "Complete getActiveUsers so it returns only users whose active property is true. Use the provided User type.",
    fnName: "getActiveUsers",
    starterCode: `type User = { id: number; name: string; active: boolean };

function getActiveUsers(users: User[]): User[] {
  // Write your solution here

}`,
    tests: [
      {
        args: [
          [
            { id: 1, name: "John", active: true },
            { id: 2, name: "Maria", active: false },
            { id: 3, name: "Peter", active: true },
          ],
        ],
        expected: [
          { id: 1, name: "John", active: true },
          { id: 3, name: "Peter", active: true },
        ],
      },
      {
        args: [[{ id: 1, name: "Solo", active: false }]],
        expected: [],
      },
      { args: [[]], expected: [] },
    ],
  },
  {
    id: 53,
    title: "Pluck Property",
    category: "typescript",
    kind: "typescript",
    difficulty: "easy",
    instructions:
      "Complete pluck so it returns an array of the given key's values from each item. The generic signature is already provided.",
    fnName: "pluck",
    starterCode: `function pluck<T, K extends keyof T>(items: T[], key: K): T[K][] {
  // Write your solution here

}`,
    tests: [
      {
        args: [
          [
            { id: 1, name: "Ada" },
            { id: 2, name: "Grace" },
          ],
          "name",
        ],
        expected: ["Ada", "Grace"],
      },
      {
        args: [
          [
            { id: 10, score: 90 },
            { id: 11, score: 85 },
          ],
          "score",
        ],
        expected: [90, 85],
      },
    ],
  },
  {
    id: 54,
    title: "Api Result Message",
    category: "typescript",
    kind: "typescript",
    difficulty: "medium",
    instructions:
      "Complete getMessage so it returns data when status is ok and message when status is error.",
    fnName: "getMessage",
    starterCode: `type ApiResult =
  | { status: "ok"; data: string }
  | { status: "error"; message: string };

function getMessage(result: ApiResult): string {
  // Write your solution here

}`,
    tests: [
      { args: [{ status: "ok", data: "Saved" }], expected: "Saved" },
      { args: [{ status: "error", message: "Not found" }], expected: "Not found" },
    ],
  },
  {
    id: 55,
    title: "Count By Role",
    category: "typescript",
    kind: "typescript",
    difficulty: "medium",
    instructions:
      "Complete countByRole so it returns an object mapping each role to how many employees have that role.",
    fnName: "countByRole",
    starterCode: `type Employee = { name: string; role: string };

function countByRole(employees: Employee[]): Record<string, number> {
  // Write your solution here

}`,
    tests: [
      {
        args: [
          [
            { name: "Ada", role: "Engineer" },
            { name: "Grace", role: "Engineer" },
            { name: "Linus", role: "Manager" },
          ],
        ],
        expected: { Engineer: 2, Manager: 1 },
      },
      { args: [[]], expected: {} },
    ],
  },
  {
    id: 56,
    title: "Parse User Id",
    category: "typescript",
    kind: "typescript",
    difficulty: "easy",
    instructions:
      "Complete parseUserId so it returns a number whether the input is a numeric string or already a number.",
    fnName: "parseUserId",
    starterCode: `function parseUserId(id: string | number): number {
  // Write your solution here

}`,
    tests: [
      { args: ["42"], expected: 42 },
      { args: [7], expected: 7 },
      { args: ["0"], expected: 0 },
    ],
  },
  {
    id: 57,
    title: "Omit Email",
    category: "typescript",
    kind: "typescript",
    difficulty: "medium",
    instructions:
      "Complete omitEmail so it returns each user without the email field. Use the provided User type.",
    fnName: "omitEmail",
    starterCode: `type User = { id: number; name: string; email: string };

function omitEmail(users: User[]): Omit<User, "email">[] {
  // Write your solution here

}`,
    tests: [
      {
        args: [
          [
            { id: 1, name: "Ada", email: "ada@example.com" },
            { id: 2, name: "Grace", email: "grace@example.com" },
          ],
        ],
        expected: [
          { id: 1, name: "Ada" },
          { id: 2, name: "Grace" },
        ],
      },
      { args: [[]], expected: [] },
    ],
  },
  {
    id: 58,
    title: "Format Full Name",
    category: "strings",
    difficulty: "easy",
    instructions:
      "Complete formatFullName so it returns a single display name from first and last. Trim each part, join with one space, and omit empty parts. If both are empty after trim, return an empty string.",
    fnName: "formatFullName",
    starterCode: `function formatFullName(first, last) {
  // Write your solution here

}`,
    tests: [
      { args: ["Ada", "Lovelace"], expected: "Ada Lovelace" },
      { args: ["  Grace  ", " Hopper "], expected: "Grace Hopper" },
      { args: ["Solo", ""], expected: "Solo" },
      { args: ["", "Madonna"], expected: "Madonna" },
      { args: ["  ", "  "], expected: "" },
    ],
  },
  {
    id: 59,
    title: "Pick Completed Tasks",
    category: "arrays",
    difficulty: "easy",
    instructions:
      "Complete getCompletedTitles so it returns the title of every task whose done property is true, in the same order as the input.",
    fnName: "getCompletedTitles",
    starterCode: `function getCompletedTitles(tasks) {
  // Write your solution here

}`,
    tests: [
      {
        args: [
          [
            { title: "Ship", done: true },
            { title: "Draft", done: false },
            { title: "Review", done: true },
          ],
        ],
        expected: ["Ship", "Review"],
      },
      {
        args: [[{ title: "Todo", done: false }]],
        expected: [],
      },
      { args: [[]], expected: [] },
    ],
  },
  {
    id: 60,
    title: "Build Query String",
    category: "objects",
    difficulty: "easy",
    instructions:
      "Complete buildQueryString so it turns a plain object into a query string like `a=1&b=x`. Skip keys whose value is null or undefined. Convert other values with String(...). Do not add a leading `?`. Key order may follow Object.keys order.",
    fnName: "buildQueryString",
    starterCode: `function buildQueryString(params) {
  // Write your solution here

}`,
    tests: [
      { args: [{ a: 1, b: "x" }], expected: "a=1&b=x" },
      { args: [{ q: "hi", page: null, sort: "asc" }], expected: "q=hi&sort=asc" },
      { args: [{ empty: undefined }], expected: "" },
      { args: [{}], expected: "" },
    ],
  },
  {
    id: 61,
    title: "Unique Tags",
    category: "arrays",
    difficulty: "easy",
    instructions:
      "Complete uniqueTags so it flattens an array of tag arrays into one list of unique tags, preserving first-seen order.",
    fnName: "uniqueTags",
    starterCode: `function uniqueTags(groups) {
  // Write your solution here

}`,
    tests: [
      {
        args: [
          [
            ["js", "ts"],
            ["ts", "react"],
            ["js"],
          ],
        ],
        expected: ["js", "ts", "react"],
      },
      { args: [[["a"], ["a", "b"]]], expected: ["a", "b"] },
      { args: [[]], expected: [] },
    ],
  },
  {
    id: 62,
    title: "Apply Discount",
    category: "logic",
    difficulty: "easy",
    instructions:
      "Complete applyDiscount so it returns price after a percent discount, rounded to 2 decimal places. Example: price 100 and percent 15 → 85.",
    fnName: "applyDiscount",
    starterCode: `function applyDiscount(price, percent) {
  // Write your solution here

}`,
    tests: [
      { args: [100, 15], expected: 85 },
      { args: [19.99, 10], expected: 17.99 },
      { args: [50, 0], expected: 50 },
      { args: [10, 100], expected: 0 },
    ],
  },
  {
    id: 63,
    title: "Newest Messages First",
    category: "arrays",
    difficulty: "easy",
    instructions:
      "Complete sortMessagesNewestFirst so it returns a new array of messages sorted by createdAt descending (newest first). Do not mutate the input array. createdAt values are ISO date strings.",
    fnName: "sortMessagesNewestFirst",
    starterCode: `function sortMessagesNewestFirst(messages) {
  // Write your solution here

}`,
    tests: [
      {
        args: [
          [
            { id: 1, createdAt: "2024-01-01T10:00:00.000Z" },
            { id: 2, createdAt: "2024-06-01T10:00:00.000Z" },
            { id: 3, createdAt: "2024-03-01T10:00:00.000Z" },
          ],
        ],
        expected: [
          { id: 2, createdAt: "2024-06-01T10:00:00.000Z" },
          { id: 3, createdAt: "2024-03-01T10:00:00.000Z" },
          { id: 1, createdAt: "2024-01-01T10:00:00.000Z" },
        ],
      },
      { args: [[]], expected: [] },
    ],
  },
  {
    id: 64,
    title: "Typed Format Full Name",
    category: "typescript",
    kind: "typescript",
    difficulty: "easy",
    instructions:
      "Complete formatFullName so it returns a display name from a Person. Trim each part, join with one space, and omit empty parts.",
    fnName: "formatFullName",
    starterCode: `type Person = { first: string; last: string };

function formatFullName(person: Person): string {
  // Write your solution here

}`,
    tests: [
      { args: [{ first: "Ada", last: "Lovelace" }], expected: "Ada Lovelace" },
      { args: [{ first: "  Grace  ", last: " Hopper " }], expected: "Grace Hopper" },
      { args: [{ first: "Solo", last: "" }], expected: "Solo" },
      { args: [{ first: "  ", last: "  " }], expected: "" },
    ],
  },
  {
    id: 65,
    title: "Active Product Names",
    category: "typescript",
    kind: "typescript",
    difficulty: "easy",
    instructions:
      "Complete getInStockNames so it returns the names of products where inStock is true, in input order.",
    fnName: "getInStockNames",
    starterCode: `type Product = { id: number; name: string; inStock: boolean };

function getInStockNames(products: Product[]): string[] {
  // Write your solution here

}`,
    tests: [
      {
        args: [
          [
            { id: 1, name: "Keyboard", inStock: true },
            { id: 2, name: "Mouse", inStock: false },
            { id: 3, name: "Monitor", inStock: true },
          ],
        ],
        expected: ["Keyboard", "Monitor"],
      },
      {
        args: [[{ id: 1, name: "Sold out", inStock: false }]],
        expected: [],
      },
    ],
  },
  {
    id: 66,
    title: "Merge Settings",
    category: "typescript",
    kind: "typescript",
    difficulty: "easy",
    instructions:
      "Complete mergeSettings so it returns a full Settings object by shallow-merging defaults with overrides. Override keys win when provided.",
    fnName: "mergeSettings",
    starterCode: `type Settings = { theme: string; pageSize: number; notifications: boolean };

function mergeSettings(
  defaults: Settings,
  overrides: Partial<Settings>
): Settings {
  // Write your solution here

}`,
    tests: [
      {
        args: [
          { theme: "light", pageSize: 20, notifications: true },
          { theme: "dark" },
        ],
        expected: { theme: "dark", pageSize: 20, notifications: true },
      },
      {
        args: [
          { theme: "light", pageSize: 20, notifications: true },
          { pageSize: 50, notifications: false },
        ],
        expected: { theme: "light", pageSize: 50, notifications: false },
      },
      {
        args: [
          { theme: "light", pageSize: 20, notifications: true },
          {},
        ],
        expected: { theme: "light", pageSize: 20, notifications: true },
      },
    ],
  },
  {
    id: 67,
    title: "Safe Divide",
    category: "typescript",
    kind: "typescript",
    difficulty: "easy",
    instructions:
      "Complete safeDivide so it returns a / b as a number, or null when b is 0.",
    fnName: "safeDivide",
    starterCode: `function safeDivide(a: number, b: number): number | null {
  // Write your solution here

}`,
    tests: [
      { args: [10, 2], expected: 5 },
      { args: [7, 0], expected: null },
      { args: [0, 5], expected: 0 },
      { args: [-9, 3], expected: -3 },
    ],
  },
  {
    id: 68,
    title: "Label By Status",
    category: "typescript",
    kind: "typescript",
    difficulty: "easy",
    instructions:
      'Complete statusLabel so it maps OrderStatus to a display string: pending → "Pending", shipped → "Shipped", cancelled → "Cancelled".',
    fnName: "statusLabel",
    starterCode: `type OrderStatus = "pending" | "shipped" | "cancelled";

function statusLabel(status: OrderStatus): string {
  // Write your solution here

}`,
    tests: [
      { args: ["pending"], expected: "Pending" },
      { args: ["shipped"], expected: "Shipped" },
      { args: ["cancelled"], expected: "Cancelled" },
    ],
  },
  {
    id: 69,
    title: "Paginate Items",
    category: "typescript",
    kind: "typescript",
    difficulty: "easy",
    instructions:
      "Complete paginate so it returns a 1-based page slice of items. pageSize is how many items per page. If the page is out of range, return an empty array. Do not mutate the input.",
    fnName: "paginate",
    starterCode: `function paginate<T>(items: T[], page: number, pageSize: number): T[] {
  // Write your solution here

}`,
    tests: [
      {
        args: [["a", "b", "c", "d", "e"], 1, 2],
        expected: ["a", "b"],
      },
      {
        args: [["a", "b", "c", "d", "e"], 2, 2],
        expected: ["c", "d"],
      },
      {
        args: [["a", "b", "c", "d", "e"], 3, 2],
        expected: ["e"],
      },
      {
        args: [["a", "b"], 5, 2],
        expected: [],
      },
    ],
  },
];

export function parseProblemIds(param: string | null): number[] {
  if (!param) return [];
  const valid = new Set(problems.map((p) => p.id));
  return [...new Set(param.split(",").map(Number))].filter((id) =>
    valid.has(id)
  );
}
