import type { QuizQuestion } from "../types.ts";

export const pythonQuestions: QuizQuestion[] = [
  {
    id: 271, type: "single", topic: "python", difficulty: "easy",
    prompt: "What happens when this runs?\n\n```python\npoint = (1, 2)\npoint[0] = 5\n```",
    options: [
      { id: "a", label: "`point` becomes `(5, 2)`" },
      { id: "b", label: "A new tuple `(5, 2)` is created and bound to `point`" },
      { id: "c", label: "`TypeError`: tuples don't support item assignment" },
      { id: "d", label: "`IndexError`: index 0 is read-only" },
    ],
    correctId: "c",
    explanation:
      "Tuples are immutable, so item assignment raises `TypeError`. To get a changed tuple you build a new one, e.g. `point = (5, point[1])`.",
  },
  {
    id: 272, type: "single", topic: "python", difficulty: "easy",
    prompt:
      "What does this print?\n\n```python\ndef find_user(users, name):\n    for user in users:\n        if user[\"name\"] == name:\n            return user\n\nprint(find_user([], \"Ada\"))\n```",
    options: [
      { id: "a", label: "`False`" },
      { id: "b", label: "`None`" },
      { id: "c", label: "An empty line" },
      { id: "d", label: "`UnboundLocalError`" },
    ],
    correctId: "b",
    explanation:
      "A function that ends without reaching `return` returns `None`. Callers must check for it (`if user is None:`); it is falsy but is not `False`.",
  },
  {
    id: 273, type: "single", topic: "python", difficulty: "medium",
    prompt: "What does this print?\n\n```python\na = [1, 2]\nb = [1, 2]\nprint(a == b, a is b)\n```",
    options: [
      { id: "a", label: "`True True`" },
      { id: "b", label: "`False False`" },
      { id: "c", label: "`False True`" },
      { id: "d", label: "`True False`" },
    ],
    correctId: "d",
    explanation:
      "`==` compares values and `is` compares identity; these are two separate list objects with equal contents. Use `is` only for singletons such as `None`.",
  },
  {
    id: 274, type: "single", topic: "python", difficulty: "easy",
    prompt: "What does this print?\n\n```python\nuser = {\"name\": \"Ada\"}\nprint(user.get(\"email\", \"n/a\"), len(user))\n```",
    options: [
      { id: "a", label: "`n/a 1`" },
      { id: "b", label: "`n/a 2`" },
      { id: "c", label: "`None 1`" },
      { id: "d", label: "`KeyError: 'email'`" },
    ],
    correctId: "a",
    explanation:
      "`dict.get` returns the default for a missing key and does not insert it, so the length stays 1. `user[\"email\"]` would raise `KeyError`.",
  },
  {
    id: 275, type: "single", topic: "python", difficulty: "medium",
    prompt: "What does this print?\n\n```python\nitems = [\"a\", \"b\", \"c\", \"d\", \"e\"]\nprint(items[1:4], items[-2:])\n```",
    options: [
      { id: "a", label: "`['b', 'c', 'd', 'e'] ['d', 'e']`" },
      { id: "b", label: "`['b', 'c', 'd'] ['d', 'e']`" },
      { id: "c", label: "`['a', 'b', 'c', 'd'] ['e']`" },
      { id: "d", label: "`['b', 'c', 'd'] ['e', 'd']`" },
    ],
    correctId: "b",
    explanation:
      "A slice includes the start index and stops before the end index, so `1:4` gives indexes 1–3. `-2:` means from the second-to-last item to the end, in the original order.",
  },
  {
    id: 276, type: "single", topic: "python", difficulty: "medium",
    prompt:
      "What does this print?\n\n```python\ndef add(item, items=[]):\n    items.append(item)\n    return items\n\nadd(\"a\")\nprint(add(\"b\"))\n```",
    options: [
      { id: "a", label: "`['b']`" },
      { id: "b", label: "`['b', 'a']`" },
      { id: "c", label: "`['a', 'b']`" },
      { id: "d", label: "`TypeError`" },
    ],
    correctId: "c",
    explanation:
      "The default list is created once, when `def` runs, and every call that omits `items` shares it. Use `items=None` and create a new list inside the function.",
  },
  {
    id: 277, type: "single", topic: "python", difficulty: "easy",
    prompt:
      "What is the first line printed?\n\n```python\nfor i, name in enumerate([\"Ada\", \"Linus\"], start=1):\n    print(i, name)\n```",
    options: [
      { id: "a", label: "`0 Ada`" },
      { id: "b", label: "`1 Ada`" },
      { id: "c", label: "`1 Linus`" },
      { id: "d", label: "`(1, 'Ada')`" },
    ],
    correctId: "b",
    explanation:
      "`enumerate` yields `(index, value)` pairs, and `start=1` makes counting begin at 1. The tuple is unpacked into `i` and `name`, so it isn't printed as a tuple.",
  },
  {
    id: 278, type: "single", topic: "python", difficulty: "medium",
    prompt:
      "What does this print?\n\n```python\nusers = [{\"age\": 30}, {\"age\": 20}]\nusers = users.sort(key=lambda u: u[\"age\"])\nprint(users)\n```",
    options: [
      { id: "a", label: "`None`" },
      { id: "b", label: "`[{'age': 20}, {'age': 30}]`" },
      { id: "c", label: "`[{'age': 30}, {'age': 20}]`" },
      { id: "d", label: "`TypeError`: dicts can't be sorted" },
    ],
    correctId: "a",
    explanation:
      "`list.sort()` sorts in place and returns `None`, and assigning that result throws the list away. Either call `users.sort(...)` alone or use `users = sorted(users, key=...)`.",
  },
  {
    id: 279, type: "single", topic: "python", difficulty: "easy",
    prompt: "What does this print?\n\n```python\nname = \"  Ada  \"\nname.strip()\nprint(f\"[{name}]\")\n```",
    options: [
      { id: "a", label: "`[Ada]`" },
      { id: "b", label: "`[Ada  ]`" },
      { id: "c", label: "`[None]`" },
      { id: "d", label: "`[  Ada  ]`" },
    ],
    correctId: "d",
    explanation:
      "Strings are immutable, so `strip()` returns a new string, and here it is discarded. Write `name = name.strip()`.",
  },
  {
    id: 280, type: "single", topic: "python", difficulty: "medium",
    prompt:
      "This loop is slow. What single change helps most?\n\n```python\nblocked = load_blocked_ids()   # list of 100,000 ids\nfor event in events:            # 1,000,000 events\n    if event.user_id in blocked:\n        skip(event)\n```",
    options: [
      { id: "a", label: "Sort `blocked` first so `in` can stop early" },
      { id: "b", label: "Convert `blocked` to a `tuple` before the loop" },
      { id: "c", label: "Use `blocked.index(event.user_id)` instead of `in`" },
      { id: "d", label: "Convert `blocked` to a `set` once, before the loop" },
    ],
    correctId: "d",
    explanation:
      "`in` on a list or tuple scans every item (O(n)), while a set uses hashing (average O(1)). Sorting doesn't help because `in` on a list still scans from the start.",
  },
  {
    id: 281, type: "multi", topic: "python", difficulty: "easy",
    prompt: "Which values are falsy in Python? (select all)",
    options: [
      { id: "a", label: "`0`" },
      { id: "b", label: '`""`' },
      { id: "c", label: "`[]`" },
      { id: "d", label: "`{}`" },
      { id: "e", label: "`None`" },
      { id: "f", label: "`[0]`" },
      { id: "g", label: '`"0"`' },
    ],
    correctIds: ["a", "b", "c", "d", "e"],
    explanation:
      "Zero, empty strings and collections, and `None` are falsy. A non-empty list is truthy even if it holds `0`, and `\"0\"` is a non-empty string, so `if value:` can't tell a missing value from `0`.",
  },
  {
    id: 282, type: "multi", topic: "python", difficulty: "medium",
    prompt:
      "Which statements are true? (select all)\n\n```python\ndef log(*args, **kwargs):\n    print(args, kwargs)\n\nlog(1, 2, level=\"info\")\n```",
    options: [
      { id: "a", label: "`args` is the tuple `(1, 2)`" },
      { id: "b", label: "`kwargs` is the dict `{'level': 'info'}`" },
      { id: "c", label: "`args` is the list `[1, 2]`" },
      { id: "d", label: "`log(level=\"info\", 1)` is also a valid call" },
    ],
    correctIds: ["a", "b"],
    explanation:
      "`*args` collects extra positional arguments into a tuple and `**kwargs` collects keyword arguments into a dict. Positional arguments can't follow keyword ones, so option d is a `SyntaxError`.",
  },
  {
    id: 283, type: "multi", topic: "python", difficulty: "medium",
    prompt:
      "Which statements about this code are true? (select all)\n\n```python\ndef load(path):\n    try:\n        with open(path) as f:\n            return json.load(f)\n    except:\n        return {}\n    finally:\n        print(\"done\")\n```",
    options: [
      { id: "a", label: "A file with invalid JSON silently becomes `{}`" },
      { id: "b", label: "`done` prints even when the `try` block returns" },
      { id: "c", label: "The bare `except:` also catches `KeyboardInterrupt`" },
      { id: "d", label: "`finally` runs only when an exception was raised" },
    ],
    correctIds: ["a", "b", "c"],
    explanation:
      "`finally` always runs, even after a `return`. A bare `except:` catches everything, including Ctrl+C and typos in your own code, so catch specific errors such as `FileNotFoundError` and `json.JSONDecodeError`.",
  },
  {
    id: 284, type: "multi", topic: "python", difficulty: "medium",
    prompt: "Which statements about imports are correct? (select all)",
    options: [
      { id: "a", label: "After `import math`, you call `math.sqrt(9)`" },
      { id: "b", label: "After `from math import sqrt`, you call `sqrt(9)`" },
      { id: "c", label: "`from math import *` makes application code clearer" },
      { id: "d", label: "A module's top-level code runs once per process, however often it is imported" },
      { id: "e", label: "`import utils` inside a function reruns `utils`'s top-level code on each call" },
    ],
    correctIds: ["a", "b", "d"],
    explanation:
      "Python caches loaded modules in `sys.modules`, so later imports, including ones inside functions, reuse the same module object. Wildcard imports hide where names come from and can silently shadow others.",
  },
  {
    id: 285, type: "boolean", topic: "python", difficulty: "easy",
    prompt: "True or false: `None == False` evaluates to `True`.",
    correct: false,
    explanation:
      "Both are falsy in an `if`, but they are different values, so `==` is `False`. Test for a missing value with `x is None`, not `not x` or `x == False`.",
  },
  {
    id: 286, type: "boolean", topic: "python", difficulty: "easy",
    prompt:
      "True or false: the file is closed when the block exits, even if `process` raises an exception.\n\n```python\nwith open(\"data.txt\") as file:\n    process(file.read())\n```",
    correct: true,
    explanation:
      "The file object is a context manager, and `with` calls its cleanup on every exit, normal or exceptional. A plain `open()` without `with` relies on you remembering `close()`.",
  },
  {
    id: 287, type: "boolean", topic: "python", difficulty: "medium",
    prompt:
      "True or false: this removes the zero entries from `stock`.\n\n```python\nstock = {\"apples\": 3, \"pears\": 0, \"plums\": 5}\nfor name in stock:\n    if stock[name] == 0:\n        del stock[name]\n```",
    correct: false,
    explanation:
      "Deleting keys while iterating raises `RuntimeError: dictionary changed size during iteration`. Iterate over a copy (`for name in list(stock):`) or build a new dict with a comprehension.",
  },
  {
    id: 288, type: "fill", topic: "python", difficulty: "easy",
    prompt:
      "Fill in the format spec so this prints `3.14`.\n\n```python\nprice = 3.14159\nprint(f\"{price:____}\")\n```",
    accept: [".2f", "0.2f", ".3", ".3g"],
    placeholder: "format spec",
    explanation:
      "`.2f` means fixed-point with 2 decimal places. The part after `:` in an f-string field is a format spec, the same mini-language `format()` uses.",
  },
  {
    id: 289, type: "fill", topic: "python", difficulty: "easy",
    prompt:
      "Fill in the built-in that pairs items from both lists.\n\n```python\nfor name, score in ____([\"Ada\", \"Linus\"], [90, 85]):\n    print(name, score)\n```",
    accept: ["zip"],
    placeholder: "function name",
    explanation:
      "`zip` yields tuples of corresponding items and stops at the shortest input. Pass `strict=True` if lists of different lengths should raise an error instead.",
  },
  {
    id: 290, type: "fill", topic: "python", difficulty: "medium",
    prompt:
      "Fill in the default that gives each call its own list.\n\n```python\ndef add(item, items=____):\n    if items is None:\n        items = []\n    items.append(item)\n    return items\n```",
    accept: ["None"],
    placeholder: "value",
    explanation:
      "Defaults are evaluated once, so a `[]` default would be shared by every call. `None` is an immutable placeholder, and the function creates a new list each time it is omitted.",
  },
  {
    id: 291, type: "fill", topic: "python", difficulty: "easy",
    prompt:
      "Fill in the conventional first parameter.\n\n```python\nclass Counter:\n    def __init__(self):\n        self.count = 0\n\n    def increment(____):\n        self.count += 1\n```",
    accept: ["self"],
    placeholder: "parameter name",
    explanation:
      "Python passes the instance as the first argument of an instance method, and by convention it is named `self`. Leaving it out makes `counter.increment()` raise `TypeError: ... takes 0 positional arguments but 1 was given`.",
  },
  {
    id: 292, type: "order", topic: "python", difficulty: "easy",
    prompt: "Order the usual steps for reading a text file safely:",
    items: [
      { id: "with", label: "Open it with a `with` block" },
      { id: "read", label: "Read or iterate over its contents" },
      { id: "exit", label: "Leave the block so it is closed" },
    ],
    correctOrder: ["with", "read", "exit"],
    explanation:
      "Open the file through its context manager, use it inside the block, then let the context manager close it. Reading after the block fails because the file is already closed.",
  },
  {
    id: 293, type: "order", topic: "python", difficulty: "medium",
    prompt:
      "Order the lines this prints:\n\n```python\ndef parse(text):\n    try:\n        print(\"try\")\n        return int(text)\n    except ValueError:\n        print(\"except\")\n        return None\n    finally:\n        print(\"finally\")\n\nprint(\"result\", parse(\"x\"))\n```",
    items: [
      { id: "try", label: "`try`" },
      { id: "except", label: "`except`" },
      { id: "finally", label: "`finally`" },
      { id: "result", label: "`result None`" },
    ],
    correctOrder: ["try", "except", "finally", "result"],
    explanation:
      "`int(\"x\")` raises `ValueError`, so the `except` block runs and prepares to return `None`. `finally` runs before the function actually returns, so it prints before the caller does.",
  },
  {
    id: 294, type: "snippet", topic: "python", difficulty: "easy",
    prompt: "`numbers = [1, 2, 3, 4]`. Which snippet gives `[4, 16]`, the squares of the even numbers?",
    snippets: [
      { id: "a", code: "[n * n if n % 2 == 0 else 0 for n in numbers]" },
      { id: "b", code: "[n * n for n in numbers if n % 2 == 0]" },
      { id: "c", code: "[n * n if n % 2 == 0 for n in numbers]" },
    ],
    correctId: "b",
    explanation:
      "A filtering `if` goes after the `for` clause. An `if/else` before `for` transforms every item instead (giving `[0, 4, 0, 16]`), and an `if` without `else` there is a `SyntaxError`.",
  },
  {
    id: 295, type: "snippet", topic: "python", difficulty: "medium",
    prompt: "Which snippet builds a 3×3 grid where `grid[0][0] = 1` changes only the first row?",
    snippets: [
      { id: "a", code: "grid = [[0] * 3] * 3" },
      { id: "b", code: "row = [0] * 3\ngrid = [row, row, row]" },
      { id: "c", code: "grid = [[0] * 3 for _ in range(3)]" },
    ],
    correctId: "c",
    explanation:
      "The comprehension creates a new inner list on each iteration. `[[0] * 3] * 3` and `[row, row, row]` hold three references to one list, so changing one row changes all three.",
  },
  {
    id: 296, type: "snippet", topic: "python", difficulty: "medium",
    prompt: "Which snippet counts how many times each word appears in `words`?",
    snippets: [
      { id: "a", code: `counts = {}\nfor word in words:\n    counts[word] += 1` },
      { id: "b", code: `counts = dict.fromkeys(words, 0)\nfor word in words:\n    counts[word] =+ 1` },
      { id: "c", code: `counts = {}\nfor word in words:\n    counts[word] = counts.get(word, 0) + 1` },
    ],
    correctId: "c",
    explanation:
      "`get(word, 0)` supplies 0 for a new key (as does `collections.Counter`). `+= 1` on a missing key raises `KeyError`, and `=+ 1` is just `= +1`, so every count ends up 1.",
  },
  {
    id: 297, type: "match", topic: "python", difficulty: "easy",
    prompt: "Match each collection to its main characteristic.",
    left: [{ id: "list", label: "list" }, { id: "tuple", label: "tuple" }, { id: "dict", label: "dict" }, { id: "set", label: "set" }],
    right: [{ id: "r1", label: "ordered and mutable sequence" }, { id: "r2", label: "ordered and immutable sequence" }, { id: "r3", label: "key-value mapping" }, { id: "r4", label: "unique values with fast membership checks" }],
    pairs: { list: "r1", tuple: "r2", dict: "r3", set: "r4" },
    explanation:
      "Pick the collection by how the data is used: a list for an ordered, changing sequence, a tuple for a fixed record, a dict for lookup by key, and a set for uniqueness and fast `in` checks.",
  },
  {
    id: 298, type: "match", topic: "python", difficulty: "medium",
    prompt: "Match each tool to its usual loop use.",
    left: [{ id: "range", label: "range" }, { id: "enumerate", label: "enumerate" }, { id: "zip", label: "zip" }, { id: "items", label: "dict.items()" }],
    right: [{ id: "r1", label: "generate a sequence of integers" }, { id: "r2", label: "pair an index with each value" }, { id: "r3", label: "combine corresponding values from iterables" }, { id: "r4", label: "iterate over dictionary key-value pairs" }],
    pairs: { range: "r1", enumerate: "r2", zip: "r3", items: "r4" },
    explanation:
      "These replace index juggling such as `for i in range(len(xs)): xs[i]`. `enumerate` gives the index and value together, and `dict.items()` gives each key with its value.",
  },
  {
    id: 299, type: "hotspot", topic: "python", difficulty: "medium",
    prompt: "`total_price([{\"price\": 5}])` raises an exception. Click the line that raises it.",
    code: `def total_price(cart):
    total = 0
    for item in cart:
        total += item["price"] * item.get("qty", 1)
    discount = cart.get("discount", 0)
    return total - discount`,
    regions: [
      { id: "r1", label: "Line 2: total = 0", startLine: 2, endLine: 2 },
      { id: "r2", label: "Line 3: loop over cart", startLine: 3, endLine: 3 },
      { id: "r3", label: "Line 4: price × qty", startLine: 4, endLine: 4 },
      { id: "r4", label: "Line 5: cart.get discount", startLine: 5, endLine: 5 },
      { id: "r5", label: "Line 6: return", startLine: 6, endLine: 6 },
    ],
    correctRegionId: "r4",
    explanation:
      "`cart` is a list, so `cart.get` raises `AttributeError: 'list' object has no attribute 'get'`. Line 4 is fine because each item is a dict, and `.get(\"qty\", 1)` covers the missing key.",
  },
  {
    id: 300, type: "output", topic: "python", difficulty: "medium",
    prompt: "What does this print?",
    code: `values = [10, 20, 30, 40]
print(values[-1], values[1:-1])`,
    accept: ["40 [20, 30]", "40 [20,30]"],
    explanation:
      "`-1` is the last item, and the slice `1:-1` runs from index 1 up to but not including the last item. `print` separates its two arguments with a space.",
  },
];
