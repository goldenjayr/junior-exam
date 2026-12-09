import type { QuizQuestion } from "../types.ts";

export const reactQuestions: QuizQuestion[] = [
  {
    id: 91,
    type: "single",
    topic: "react",
    difficulty: "easy",
    prompt:
      'Rendering `<Greeting name="Ada" />` shows nothing on screen and logs no error. Why?\n\n```jsx\nfunction Greeting({ name }) {\n  <h1>Hello, {name}</h1>;\n}\n```',
    options: [
      { id: "a", label: "`name` must be read as `props.name`; destructured props are not supported" },
      { id: "b", label: "The JSX is never returned, so the component returns `undefined`" },
      { id: "c", label: "A component must wrap its output in a `<>` fragment" },
      { id: "d", label: "The `<h1>` element needs a `key` prop" },
    ],
    correctId: "b",
    explanation:
      "A component renders whatever it returns; this body evaluates the JSX and throws it away, and returning `undefined` renders nothing. Destructuring props is fine, and fragments are only needed to return several siblings.",
  },
  {
    id: 92,
    type: "single",
    topic: "react",
    difficulty: "easy",
    prompt:
      "Clicking this button never changes its label. What is the right fix?\n\n```jsx\nfunction Toggle() {\n  let on = false;\n  return (\n    <button onClick={() => { on = !on; }}>\n      {on ? \"ON\" : \"OFF\"}\n    </button>\n  );\n}\n```",
    options: [
      { id: "a", label: "Keep `on` in a `useRef` so the new value survives renders" },
      { id: "b", label: "Move `let on` outside the component so it isn't reset" },
      { id: "c", label: "Keep `on` in `useState` and toggle it with the setter" },
      { id: "d", label: "Change `let` to `var` so the variable is hoisted" },
    ],
    correctId: "c",
    explanation:
      "Only a state setter both stores the value and tells React to re-render. A ref or a module variable keeps the new value, but nothing re-renders, so the label still says OFF.",
  },
  {
    id: 93,
    type: "single",
    topic: "react",
    difficulty: "medium",
    prompt:
      "What does this clock display over time?\n\n```jsx\nfunction Clock() {\n  const [now, setNow] = useState(Date.now());\n  useEffect(() => {\n    const id = setInterval(() => setNow(now + 1000), 1000);\n    return () => clearInterval(id);\n  }, []);\n  return <p>{now}</p>;\n}\n```",
    options: [
      { id: "a", label: "It moves forward one second, then stays frozen" },
      { id: "b", label: "It moves forward one second every second" },
      { id: "c", label: "It never changes from the first value" },
      { id: "d", label: "It speeds up as a new interval starts on each render" },
    ],
    correctId: "a",
    explanation:
      "The effect runs once, so its callback keeps the first render's `now` and sets the same `now + 1000` on every tick; after the first change nothing differs. `setNow(n => n + 1000)` fixes it, and the empty dependency array means no extra intervals are created.",
  },
  {
    id: 94,
    type: "single",
    topic: "react",
    difficulty: "medium",
    prompt:
      "What is `form` on the next render?\n\n```jsx\nconst [form, setForm] = useState({ name: \"\", email: \"\" });\n\nfunction handleName(e) {\n  setForm({ name: e.target.value }); // user typed \"Ada\"\n}\n```",
    options: [
      { id: "a", label: '`{ name: "Ada", email: "" }`' },
      { id: "b", label: '`{ name: "", email: "" }` until the next event' },
      { id: "c", label: '`{ name: "Ada" }`' },
      { id: "d", label: "React throws an error because `email` is missing from the new object" },
    ],
    correctId: "c",
    explanation:
      "A `useState` setter replaces the whole value; it does not merge objects like class `setState` did, so `email` is lost. Write `setForm({ ...form, name: e.target.value })` (or the updater form) to keep the other fields.",
  },
  {
    id: 95,
    type: "single",
    topic: "react",
    difficulty: "hard",
    prompt:
      "The user ticks the checkbox on the first row (\"Buy milk\"). Then a new todo is added to the start of `todos`. What does the screen show?\n\n```jsx\nfunction TodoList({ todos }) {\n  return (\n    <ul>\n      {todos.map((todo, i) => (\n        <li key={i}>\n          <input type=\"checkbox\" /> {todo.text}\n        </li>\n      ))}\n    </ul>\n  );\n}\n```",
    options: [
      { id: "a", label: "The tick moves down with \"Buy milk\" to the second row" },
      { id: "b", label: "The first row is still ticked but now shows the new todo" },
      { id: "c", label: "Every checkbox resets because the list changed length and remounted" },
      { id: "d", label: "React warns about duplicate keys and drops the new row" },
    ],
    correctId: "b",
    explanation:
      "React matches rows by key; key 0 still exists, so it keeps the first `<li>` and its checked DOM input and only swaps the text. Using a stable `key={todo.id}` would move the tick with \"Buy milk\".",
  },
  {
    id: 96,
    type: "multi",
    topic: "react",
    difficulty: "easy",
    prompt: "Which changes cause a component to re-render? (select all)",
    options: [
      { id: "a", label: "Calling its `useState` setter with a new value" },
      { id: "b", label: "Assigning a new value to a ref's `.current`" },
      { id: "c", label: "Its parent re-renders and passes a new prop value" },
      { id: "d", label: "Changing a module-level variable it reads" },
      { id: "e", label: "A new value from the nearest context provider it reads" },
    ],
    correctIds: ["a", "c", "e"],
    explanation:
      "State updates, parent re-renders, and context changes schedule a render. Writing `ref.current` or a plain variable changes data React doesn't track, so the screen stays stale.",
  },
  {
    id: 97,
    type: "multi",
    topic: "react",
    difficulty: "medium",
    prompt: "Which lines break the Rules of Hooks? (select all)",
    options: [
      { id: "a", label: "`if (isAdmin) { const [log] = useState([]); }`" },
      { id: "b", label: "`if (show) { const theme = use(ThemeContext); }`" },
      { id: "c", label: "`items.map(item => useMemo(() => format(item), [item]))`" },
      { id: "d", label: "`const [rows] = useState(() => buildRows(data));`" },
      { id: "e", label: "`function onClick() { useEffect(() => track()); }`" },
    ],
    correctIds: ["a", "c", "e"],
    explanation:
      "Hooks must run at the top level of a component or custom hook in the same order every render, so calls inside `if`, a callback, or an event handler are invalid. `use` is the exception that may be called conditionally, and a lazy initializer function in `useState` is fine.",
  },
  {
    id: 98,
    type: "multi",
    topic: "react",
    difficulty: "medium",
    prompt:
      "Which statements about this React 19 code are true? (select all)\n\n```jsx\nconst AuthContext = createContext(null);\n\nfunction App() {\n  const [user, setUser] = useState(null);\n  return (\n    <AuthContext value={{ user, setUser }}>\n      <Page />\n    </AuthContext>\n  );\n}\n```",
    options: [
      { id: "a", label: "Rendering `<AuthContext>` directly works as the provider" },
      { id: "b", label: "`value` is a new object on every `App` render, so every consumer re-renders too" },
      { id: "c", label: "A consumer still re-renders if a `memo` component sits between it and `App`" },
      { id: "d", label: "A component outside `<AuthContext>` that reads it throws an error" },
      { id: "e", label: "Context keeps `user` alive, so `useState` here is optional" },
    ],
    correctIds: ["a", "b", "c"],
    explanation:
      "React 19 lets `<Context>` act as its own provider, and consumers re-render whenever `value` changes identity, even past `memo` parents. A consumer outside any provider gets the default (`null` here) rather than an error, and context only passes the state down; it does not store it.",
  },
  {
    id: 99,
    type: "boolean",
    topic: "react",
    difficulty: "easy",
    prompt:
      "`name` is `\"\"` before the click. True or false: this handler logs `\"Ada\"`.\n\n```jsx\nfunction handleClick() {\n  setName(\"Ada\");\n  console.log(name);\n}\n```",
    correct: false,
    explanation:
      "`name` is a constant for this render, so the log prints `\"\"`; only the next render sees `\"Ada\"`. Use the value you just passed to the setter if you need it right away.",
  },
  {
    id: 100,
    type: "boolean",
    topic: "react",
    difficulty: "medium",
    prompt:
      "True or false: after a click, the screen shows the new item.\n\n```jsx\nconst [items, setItems] = useState([\"a\"]);\n\nfunction add() {\n  items.push(\"b\");\n  setItems(items);\n}\n```",
    correct: false,
    explanation:
      "`setItems` gets the same array reference, `Object.is` reports no change, and React skips the update, so the screen still shows only `a`. Create a new array: `setItems([...items, \"b\"])`.",
  },
  {
    id: 101,
    type: "boolean",
    topic: "react",
    difficulty: "easy",
    prompt:
      "True or false: when `count` is `0`, this renders nothing.\n\n```jsx\n<div>{count && <Badge count={count} />}</div>\n```",
    correct: false,
    explanation:
      "`0 && …` evaluates to `0`, and React renders the number, so a stray \"0\" appears. Use `count > 0 && …` or a ternary.",
  },
  {
    id: 102,
    type: "fill",
    topic: "react",
    difficulty: "easy",
    prompt:
      "This button deletes the item as soon as it renders, without a click. Write the corrected `onClick` value.\n\n```jsx\n<button onClick={handleDelete(id)}>Delete</button>\n```\n\n`<button onClick={____}>`",
    accept: [
      "() => handleDelete(id)",
      "()=>handleDelete(id)",
      "() =>handleDelete(id)",
      "()=> handleDelete(id)",
      "() => { handleDelete(id) }",
      "() => { handleDelete(id); }",
      "() => {handleDelete(id)}",
      "() => {handleDelete(id);}",
      "(e) => handleDelete(id)",
      "(e)=>handleDelete(id)",
      "e => handleDelete(id)",
      "e=>handleDelete(id)",
      "(event) => handleDelete(id)",
      "handleDelete.bind(null, id)",
      "handleDelete.bind(null,id)",
    ],
    placeholder: "() => …",
    explanation:
      "`handleDelete(id)` runs during render and passes its return value as the handler. Wrapping it in an arrow function passes a function that React calls only on click.",
  },
  {
    id: 103,
    type: "fill",
    topic: "react",
    difficulty: "medium",
    prompt:
      "Fill in the hook so the button can focus the input.\n\n```jsx\nfunction Search() {\n  const inputRef = ____(null);\n  return (\n    <>\n      <input ref={inputRef} />\n      <button onClick={() => inputRef.current.focus()}>Focus</button>\n    </>\n  );\n}\n```",
    accept: ["useRef", "React.useRef"],
    placeholder: "hook name",
    explanation:
      "`useRef` returns an object whose `.current` React points at the DOM node, and it persists across renders without causing them. `useState` is the wrong tool here because storing a DOM node in state would trigger a needless re-render.",
  },
  {
    id: 104,
    type: "fill",
    topic: "react",
    difficulty: "medium",
    prompt:
      "Which React 19 hook returns this tuple for a form action?\n\n```jsx\nconst [state, formAction, isPending] = ____(saveProfile, { error: null });\n\nreturn <form action={formAction}>…</form>;\n```",
    accept: ["useActionState", "React.useActionState"],
    placeholder: "hook name",
    explanation:
      "`useActionState(action, initialState)` returns the latest result, a wrapped action for `<form action>`, and a pending flag. `useFormStatus` only reads the pending state of a parent form and doesn't take an action.",
  },
  {
    id: 105,
    type: "order",
    topic: "react",
    difficulty: "medium",
    prompt:
      "Order what happens the first time this component appears:\n\n```jsx\nfunction User({ id }) {\n  const [user, setUser] = useState(null);\n  useEffect(() => {\n    fetchUser(id).then(setUser);\n  }, [id]);\n  return user ? <h1>{user.name}</h1> : <Spinner />;\n}\n```",
    items: [
      { id: "render", label: "The component runs and returns `<Spinner />`" },
      { id: "commit", label: "React puts the spinner into the DOM" },
      { id: "effect", label: "The effect runs and calls `fetchUser(id)`" },
      { id: "resolve", label: "The promise resolves and `setUser` schedules an update" },
      { id: "rerender", label: "The component runs again and returns the `<h1>`" },
    ],
    correctOrder: ["render", "commit", "effect", "resolve", "rerender"],
    explanation:
      "Rendering only calculates the UI; React commits it to the DOM, then runs effects. That is why the first paint always shows the spinner, even if the data comes back quickly.",
  },
  {
    id: 106,
    type: "order",
    topic: "react",
    difficulty: "easy",
    prompt:
      "Two sibling components each keep their own copy of `filter` and drift out of sync. Order the steps to lift the state up:",
    items: [
      { id: "identify", label: "Find the state both siblings need" },
      { id: "move", label: "Move it into their closest common parent" },
      { id: "pass", label: "Pass the value and an update handler down as props" },
    ],
    correctOrder: ["identify", "move", "pass"],
    explanation:
      "Lifting state leaves one source of truth in the parent, and the children read and update it through props. Passing props down first would fail because the parent doesn't own the state yet.",
  },
  {
    id: 107,
    type: "snippet",
    topic: "react",
    difficulty: "easy",
    prompt:
      "`names` is an array of `{ id, label }` objects. Which snippet renders them as list items?",
    snippets: [
      {
        id: "a",
        code: `names.map(n => <li key={n.id}>{n.label}</li>)`,
      },
      {
        id: "b",
        code: `names.forEach(n => <li key={n.id}>{n.label}</li>)`,
      },
      {
        id: "c",
        code: `for (const n of names) return <li key={n.id}>{n.label}</li>`,
      },
    ],
    correctId: "a",
    explanation:
      "`map` returns an array of elements for React to render. `forEach` returns `undefined`, and a `return` inside the loop stops after the first item.",
  },
  {
    id: 108,
    type: "snippet",
    topic: "react",
    difficulty: "medium",
    prompt: "Which effect keeps calling `tick` every second while mounted and stops it on unmount?",
    snippets: [
      {
        id: "a",
        code: `useEffect(() => {\n  const id = setInterval(tick, 1000);\n  return clearInterval(id);\n}, []);`,
      },
      {
        id: "b",
        code: `useEffect(() => {\n  setInterval(tick, 1000);\n}, []);`,
      },
      {
        id: "c",
        code: `useEffect(() => {\n  const id = setInterval(tick, 1000);\n  return () => clearInterval(id);\n}, []);`,
      },
      {
        id: "d",
        code: `useEffect(() => {\n  clearInterval(setInterval(tick, 1000));\n}, []);`,
      },
    ],
    correctId: "c",
    explanation:
      "The effect must return a cleanup function. `return clearInterval(id)` calls it right away and returns `undefined`, so the timer never ticks, and with no cleanup at all it keeps running after unmount.",
  },
  {
    id: 109,
    type: "match",
    topic: "react",
    difficulty: "easy",
    prompt: "Match each hook to its primary use.",
    left: [
      { id: "state", label: "useState" },
      { id: "effect", label: "useEffect" },
      { id: "memo", label: "useMemo" },
      { id: "cb", label: "useCallback" },
    ],
    right: [
      { id: "r1", label: "local component state" },
      { id: "r2", label: "sync with external systems / side effects" },
      { id: "r3", label: "memoize a computed value" },
      { id: "r4", label: "memoize a function identity" },
    ],
    pairs: { state: "r1", effect: "r2", memo: "r3", cb: "r4" },
    explanation:
      "`useMemo` caches the result of a calculation, while `useCallback` caches the function itself. That function identity matters when it is passed to a `memo` child.",
  },
  {
    id: 110,
    type: "match",
    topic: "react",
    difficulty: "medium",
    prompt: "Match each term to its meaning.",
    left: [
      { id: "props", label: "props" },
      { id: "state", label: "state" },
      { id: "jsx", label: "JSX" },
      { id: "key", label: "key" },
    ],
    right: [
      { id: "r1", label: "inputs from the parent (read-only)" },
      { id: "r2", label: "data owned by the component that can change" },
      { id: "r3", label: "syntax a compiler turns into element-creating calls" },
      { id: "r4", label: "identity hint for matching list items across renders" },
    ],
    pairs: { props: "r1", state: "r2", jsx: "r3", key: "r4" },
    explanation:
      "Props flow in from the parent and state is owned locally. JSX compiles to `jsx()` or `createElement` calls, and `key` lets React keep the right item's state when a list changes.",
  },
  {
    id: 111,
    type: "hotspot",
    topic: "react",
    difficulty: "medium",
    prompt:
      "ESLint's `react-hooks/rules-of-hooks` reports exactly one line in this component. Click it.",
    code: `function Profile({ user }) {
  const [tab, setTab] = useState("info");
  if (!user) return <p>Sign in</p>;
  const [draft, setDraft] = useState(user.bio);
  return (
    <Editor tab={tab} draft={draft} onTab={setTab} onDraft={setDraft} />
  );
}`,
    regions: [
      { id: "r1", label: "Line 1: function signature", startLine: 1, endLine: 1 },
      { id: "r2", label: "Line 2: first useState", startLine: 2, endLine: 2 },
      { id: "r3", label: "Line 3: early return", startLine: 3, endLine: 3 },
      { id: "r4", label: "Line 4: second useState", startLine: 4, endLine: 4 },
      { id: "r5", label: "Line 6: render Editor", startLine: 6, endLine: 6 },
    ],
    correctRegionId: "r4",
    explanation:
      "The early return on line 3 means the hook on line 4 runs only for some renders, so it is called conditionally. The return itself is legal; move the second `useState` above it.",
  },
  {
    id: 112,
    type: "hotspot",
    topic: "react",
    difficulty: "hard",
    prompt:
      "After clicking Move, the label still says London. Click the line that causes it.",
    code: `const CityLabel = memo(({ address }) => <p>{address.city}</p>);

function Profile() {
  const [user, setUser] = useState({ name: "Ada", address: { city: "London" } });
  function moveTo(city) {
    const next = { ...user };
    next.address.city = city;
    setUser(next);
  }
  return (
    <>
      <CityLabel address={user.address} />
      <button onClick={() => moveTo("Paris")}>Move</button>
    </>
  );
}`,
    regions: [
      { id: "r1", label: "Line 1: memo CityLabel", startLine: 1, endLine: 1 },
      { id: "r2", label: "Line 4: useState", startLine: 4, endLine: 4 },
      { id: "r3", label: "Line 6: shallow copy", startLine: 6, endLine: 6 },
      { id: "r4", label: "Line 7: next.address.city = city", startLine: 7, endLine: 7 },
      { id: "r5", label: "Line 8: setUser(next)", startLine: 8, endLine: 8 },
      { id: "r6", label: "Line 12: CityLabel props", startLine: 12, endLine: 12 },
    ],
    correctRegionId: "r4",
    explanation:
      "The spread on line 6 copies only the top level, so line 7 mutates the existing `address` object. `CityLabel` gets the same reference and `memo` skips it. Copy the nested object too: `{ ...user, address: { ...user.address, city } }`.",
  },
  {
    id: 113,
    type: "output",
    topic: "react",
    difficulty: "easy",
    prompt: "The button shows 0. The user clicks it once. What number does it show now?",
    code: `function Counter() {
  const [n, setN] = useState(0);
  function handleClick() {
    setN(n + 1);
    setN(n + 1);
    setN(n + 1);
  }
  return <button onClick={handleClick}>{n}</button>;
}`,
    accept: ["1"],
    explanation:
      "All three calls read the same `n` (0) from this render, so each one asks for 1. Use `setN(c => c + 1)` three times to get 3.",
  },
  {
    id: 114,
    type: "output",
    topic: "react",
    difficulty: "medium",
    prompt:
      "In development, inside `<StrictMode>`, what does this log when the component first mounts? List the messages in order, separated by commas.",
    code: `useEffect(() => {
  console.log("connect");
  return () => console.log("disconnect");
}, []);`,
    accept: [
      "connect, disconnect, connect",
      "connect,disconnect,connect",
      "connect disconnect connect",
      "connect; disconnect; connect",
      "connect -> disconnect -> connect",
      "connect → disconnect → connect",
      '"connect", "disconnect", "connect"',
    ],
    hint: "Strict Mode stress-tests effects in development.",
    explanation:
      "In development, Strict Mode runs each effect, its cleanup, and the effect again to expose missing cleanup. Production mounts once and logs only `connect`.",
  },
  {
    id: 115,
    type: "single",
    topic: "react",
    difficulty: "hard",
    prompt:
      "Selecting one row re-renders every `Row`, even though `Row` uses `memo` and `items` didn't change. Why? (No React Compiler.)\n\n```jsx\nconst Row = memo(function Row({ item, onSelect }) {\n  return <li onClick={onSelect}>{item.label}</li>;\n});\n\nfunction List({ items }) {\n  const [selected, setSelected] = useState(null);\n  return items.map(item => (\n    <Row key={item.id} item={item} onSelect={() => setSelected(item.id)} />\n  ));\n}\n```",
    options: [
      { id: "a", label: "`memo` compares props deeply, and comparing the large `item` objects fails every time" },
      { id: "b", label: "A state change in a parent re-renders all children, whatever `memo` says" },
      { id: "c", label: "Each render creates a new `onSelect` function, so the shallow prop check fails" },
      { id: "d", label: "The `key` changes on every render, so React remounts each `Row`" },
    ],
    correctId: "c",
    explanation:
      "`memo` compares each prop with `Object.is`, and the inline arrow is a new function every render. Skipping is exactly what `memo` does for a re-rendering parent, but only when the props are unchanged, which `useCallback` (or the React Compiler) provides here.",
  },
  {
    id: 116,
    type: "single",
    topic: "react",
    difficulty: "easy",
    prompt:
      "What happens when the user types in this input?\n\n```jsx\nfunction NameField() {\n  const [name, setName] = useState(\"Ada\");\n  return <input value={name} />;\n}\n```",
    options: [
      { id: "a", label: "The text changes but `name` keeps the old value" },
      { id: "b", label: "The text stays \"Ada\", and React warns there's no `onChange`" },
      { id: "c", label: "React calls `setName` automatically with whatever text the user typed" },
      { id: "d", label: "The input becomes uncontrolled after the first keystroke" },
    ],
    correctId: "b",
    explanation:
      "A `value` prop makes the input controlled, so React keeps showing `name` and, with no `onChange` to update it, typing does nothing. Add `onChange={e => setName(e.target.value)}`, or use `defaultValue` for an uncontrolled input.",
  },
  {
    id: 117,
    type: "single",
    topic: "react",
    difficulty: "medium",
    prompt:
      "The `roomId` prop changes from `\"a\"` to `\"b\"`. What happens to the connection?\n\n```jsx\nfunction ChatRoom({ roomId }) {\n  useEffect(() => {\n    const conn = connect(roomId);\n    return () => conn.close();\n  }, []);\n  return <h1>Room {roomId}</h1>;\n}\n```",
    options: [
      { id: "a", label: "It closes room a and connects to room b" },
      { id: "b", label: "It connects to room b but leaves room a open" },
      { id: "c", label: "React throws because `roomId` is missing from the array" },
      { id: "d", label: "It stays connected to room a" },
    ],
    correctId: "d",
    explanation:
      "With `[]` the effect runs only on mount, so the heading says b while the socket is still on a. React doesn't check dependencies at runtime; the `exhaustive-deps` lint rule flags it, and `[roomId]` fixes it.",
  },
  {
    id: 118,
    type: "multi",
    topic: "react",
    difficulty: "medium",
    prompt:
      "`Header` and `Footer` both call this custom hook. Which statements are true? (select all)\n\n```jsx\nfunction useOnlineStatus() {\n  const [online, setOnline] = useState(navigator.onLine);\n  useEffect(() => {\n    const update = () => setOnline(navigator.onLine);\n    window.addEventListener(\"online\", update);\n    window.addEventListener(\"offline\", update);\n    return () => {\n      window.removeEventListener(\"online\", update);\n      window.removeEventListener(\"offline\", update);\n    };\n  }, []);\n  return online;\n}\n```",
    options: [
      { id: "a", label: "`Header` and `Footer` share one `online` state value" },
      { id: "b", label: "Each component gets its own state and its own listeners" },
      { id: "c", label: "Its `use` prefix lets the linter check Hook rules for it and its callers" },
      { id: "d", label: "Because it is a custom hook, it may be called inside an `if`" },
    ],
    correctIds: ["b", "c"],
    explanation:
      "A custom hook shares logic, not state: every call runs its own `useState` and `useEffect`. It contains hooks, so it follows the same top-level rules as any hook, and the `use` name is how tools know that.",
  },
  {
    id: 119,
    type: "boolean",
    topic: "react",
    difficulty: "easy",
    prompt:
      "True or false: this is safe because each component receives its own copy of its props.\n\n```jsx\nfunction Price({ product }) {\n  product.price = Math.round(product.price);\n  return <span>{product.price}</span>;\n}\n```",
    correct: false,
    explanation:
      "Props are passed by reference, so this changes the parent's `product` object during render, which can cause stale or inconsistent UI. Compute a local value instead: `const price = Math.round(product.price)`.",
  },
  {
    id: 120,
    type: "snippet",
    topic: "react",
    difficulty: "medium",
    prompt:
      "Which snippet keeps `count` correct with no extra render and no chance of drifting out of sync with `items`?",
    snippets: [
      {
        id: "a",
        code: `const [items, setItems] = useState([]);
const [count, setCount] = useState(0);
useEffect(() => {
  setCount(items.length);
}, [items]);`,
      },
      {
        id: "b",
        code: `const [items, setItems] = useState([]);
const count = items.length;`,
      },
      {
        id: "c",
        code: `const [items, setItems] = useState([]);
const [count, setCount] = useState(0);
// call setCount(count + 1) wherever an item is added`,
      },
    ],
    correctId: "b",
    explanation:
      "Values you can compute from existing state should be computed during render. The effect version renders once with a stale count and then again, and the manual version breaks as soon as one code path forgets to update it.",
  },
];
