import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text, type Tone } from "./kit";

type B = [label: string, sub?: string, tone?: Tone];
type Row = {
  title: string;
  tone: "good" | "bad" | "focus" | "base";
  boxes: B[];
  note?: string;
  /** Tone of the note line when it should differ from the row (e.g. a warning under a good row). */
  noteTone?: "good" | "bad" | "focus" | "base";
  /** false: the boxes are side-by-side cases, not steps, so no arrows join them. */
  arrows?: boolean;
};

/** A row with a note line needs room for it; a row without one is shorter. */
const rowH = (r: Row) => (r.note ? 116 : 98);

/** Greedy word wrap for the small text inside a box (about 17 characters fit at 11px); "\n" forces a break. */
function wrap(text: string, max = 17): string[] {
  const out: string[] = [];
  for (const para of text.split("\n")) {
    let line = "";
    for (const w of para.split(" ")) {
      if (line && (line + " " + w).length > max) {
        out.push(line);
        line = w;
      } else line = line ? line + " " + w : w;
    }
    if (line) out.push(line);
  }
  return out.slice(0, 3);
}

const textTone = (t: Row["tone"]) => (t === "base" ? "subtle" : t);

/** Rows of two or three boxes joined by arrows: the steps of a flow, with a title and a note per row. */
function Flow({ rows, className }: { rows: Row[]; className?: string }) {
  const n = (r: Row) => r.boxes.length;
  const tops = rows.map((_, i) => 8 + rows.slice(0, i).reduce((a, r) => a + rowH(r), 0));
  const height = tops[rows.length - 1] + rowH(rows[rows.length - 1]) - 2;
  return (
    <Diagram height={height} className={className}>
      {rows.map((r, i) => {
        const y = tops[i];
        const w = n(r) === 3 ? 116 : 176;
        const gap = n(r) === 3 ? 18 : 24;
        const x0 = (400 - (n(r) * w + (n(r) - 1) * gap)) / 2;
        return (
          <g key={i}>
            <Text x={x0} y={y + 9} size={13} weight={700} tone={r.tone === "base" ? "fg" : r.tone} anchor="start">{r.title}</Text>
            {r.boxes.map((b, j) => {
              const x = x0 + j * (w + gap);
              const lines = b[1] ? wrap(b[1], w > 150 ? 26 : 17) : [];
              const top = y + 16 + (72 - (16 + lines.length * 13)) / 2 + 12;
              return (
                <g key={j}>
                  <Box x={x} y={y + 16} w={w} h={72} tone={b[2] ?? (j === n(r) - 1 && r.tone !== "base" ? r.tone : "base")} />
                  <Text x={x + w / 2} y={top} size={b[0].length > 14 ? 12 : 13} weight={700}>{b[0]}</Text>
                  {lines.map((ln, k) => (
                    <Text key={k} x={x + w / 2} y={top + 16 + k * 13} size={11} weight={600} tone="subtle">{ln}</Text>
                  ))}
                  {r.arrows !== false && j < n(r) - 1 && <Arrow from={[x + w, y + 52]} to={[x + w + gap, y + 52]} tone={r.tone === "base" ? "base" : r.tone} />}
                </g>
              );
            })}
            {r.note && <Text x={x0} y={y + 104} size={12} tone={textTone(r.noteTone ?? r.tone)} anchor="start">{r.note}</Text>}
          </g>
        );
      })}
    </Diagram>
  );
}

export function SqlInjection({ className }: QuizDiagramProps) {
  return (
    <Flow
      className={className}
      rows={[
        { title: "Glued into the SQL text", tone: "bad", boxes: [["Input", "x' OR 1=1 --"], ["Query text", "'… WHERE name=' + input"], ["Runs as code", "returns every user"]], note: "the input changed what the command does" },
        { title: "Sent as a separate value", tone: "good", boxes: [["Input", "x' OR 1=1 --"], ["Query", "WHERE name = $1"], ["Plain text", "no user has that name"]], note: "the database never mistakes it for a command" },
      ]}
    />
  );
}

export function XssFlow({ className }: QuizDiagramProps) {
  return (
    <Flow
      className={className}
      rows={[
        { title: "Shown as HTML", tone: "bad", boxes: [["Attacker", "posts a script"], ["Site", "shows it as HTML"], ["Every reader", "browser runs it"]], note: "the script acts with each reader's access" },
        { title: "Escaped on output", tone: "good", boxes: [["Attacker", "posts a script"], ["Site", "escapes it"], ["Every reader", "sees plain text"]], note: "the same text is now harmless" },
      ]}
    />
  );
}

export function CsrfFlow({ className }: QuizDiagramProps) {
  return (
    <Flow
      className={className}
      rows={[
        { title: "Cookie sent along", tone: "bad", boxes: [["Evil page", "hidden form to bank"], ["Your browser", "adds your login cookie"], ["Bank", "sees a valid request"]], note: "you never meant to send it" },
        { title: "SameSite cookie", tone: "good", boxes: [["Evil page", "same hidden form"], ["Your browser", "withholds the cookie"], ["Bank", "rejects: not signed in"]], note: "cross-site requests lose the cookie" },
      ]}
    />
  );
}

export function CorsFlow({ className }: QuizDiagramProps) {
  return (
    <Flow
      className={className}
      rows={[
        { title: "A page in the browser", tone: "focus", boxes: [["Page on a.com", "asks b.com for data"], ["b.com", "answers, with or without a header"], ["Browser", "hands it over only if allowed"]], note: "CORS is the browser's rule" },
        { title: "A script or curl", tone: "bad", boxes: [["Any program", "calls b.com directly"], ["b.com", "answers"], ["No browser", "so CORS does not apply"]], note: "it does not protect the API itself" },
      ]}
    />
  );
}

export function OauthFlow({ className }: QuizDiagramProps) {
  return (
    <Flow
      className={className}
      rows={[
        { title: "Sign in with a provider", tone: "good", boxes: [["Your app", "keeps a random verifier, sends its hash"], ["Provider", "you approve there; app gets a code"], ["Your app", "swaps code + verifier for a token"]], note: "the app never sees your password" },
        { title: "PKCE: a stolen code", tone: "good", boxes: [["Thief", "grabs the code on the way back", "bad"], ["No verifier", "only your app ever had it"], ["Provider", "refuses the swap"]], note: "the code alone is useless" },
      ]}
    />
  );
}

export function SessionCookie({ className }: QuizDiagramProps) {
  return (
    <Flow
      className={className}
      rows={[
        { title: "Signing in", tone: "base", boxes: [["Browser", "sends email + password"], ["Server", "saves session, sends an id"], ["Browser", "stores the id as a cookie"]], note: "the cookie is only a ticket number" },
        { title: "Every later request", tone: "good", boxes: [["Browser", "sends the cookie"], ["Server", "looks the id up"], ["Finds user 42", "request allowed"]], note: "no cookie or unknown id: treated as signed out" },
      ]}
    />
  );
}

export function WebhookFlow({ className }: QuizDiagramProps) {
  return (
    <Flow
      className={className}
      rows={[
        { title: "Polling", tone: "bad", boxes: [["Your app", "asks 'done yet?' every second"], ["Provider", "'no', 'no', 'no'…"], ["Wasted", "almost every request"]] },
        { title: "Webhook", tone: "good", boxes: [["Provider", "payment finishes"], ["Provider", "calls your URL"], ["Your app", "handles it; safe if repeated"]], note: "it may arrive twice, so make it idempotent" },
      ]}
    />
  );
}

export function OrmLayers({ className }: QuizDiagramProps) {
  return (
    <Flow
      className={className}
      rows={[
        { title: "What an ORM does", tone: "focus", boxes: [["Your code", "prisma.user\n.findMany()"], ["ORM", "writes the SQL"], ["Database", "runs it, returns rows"]], note: "convenient, but still check the SQL it makes" },
        { title: "The trap", tone: "bad", boxes: [["1 query", "loads 100 posts"], ["A loop", "asks for each post's author"], ["101 queries", "where 2 would do"]], note: "this is the N+1 problem: 1 + one per item" },
      ]}
    />
  );
}

export function CacheAside({ className }: QuizDiagramProps) {
  return (
    <Flow
      className={className}
      rows={[
        { title: "Cache hit", tone: "good", boxes: [["App", "asks the cache"], ["Cache", "has it"], ["App", "answers fast"]] },
        { title: "Cache miss", tone: "focus", boxes: [["Cache", "does not have it"], ["App", "loads from the database"], ["Cache", "saves a copy for next time"]], note: "clear the copy when the data changes" },
      ]}
    />
  );
}

export function Failover({ className }: QuizDiagramProps) {
  return (
    <Flow
      className={className}
      rows={[
        { title: "When the main system fails", tone: "good", boxes: [["Primary", "serves all traffic", "base"], ["Primary", "crashes", "bad"], ["Standby", "promoted, takes the traffic", "good"]], note: "the hard part: switch fast, lose no data" },
      ]}
    />
  );
}

export function MigrateFlow({ className }: QuizDiagramProps) {
  return (
    <Flow
      className={className}
      rows={[
        { title: "While developing", tone: "base", boxes: [["Edit schema", "schema.prisma"], ["migrate dev", "writes + applies a file"], ["Commit", "the file goes in git"]] },
        { title: "In production", tone: "good", boxes: [["Pipeline", "checks out the repo"], ["migrate deploy", "applies the saved files only"], ["Database", "matches the reviewed files"]], note: "never run migrate dev, reset or db push here", noteTone: "bad" },
      ]}
    />
  );
}

export function JwtAnatomy({ className }: QuizDiagramProps) {
  return (
    <Diagram height={204} className={className}>
      <Box x={8} y={12} w={100} h={56} label="header" sub="algorithm" size={13} subSize={11} />
      <Text x={116} y={46} size={18} weight={700}>.</Text>
      <Box x={124} y={12} w={148} h={56} label="payload" sub="user 42, expires 3pm" size={13} subSize={11} />
      <Text x={280} y={46} size={18} weight={700}>.</Text>
      <Box x={288} y={12} w={104} h={56} tone="focus" label="signature" sub="server's stamp" size={13} subSize={11} />
      <Text x={200} y={92} size={12} tone="subtle">anyone can read it; only the server can stamp it</Text>
      <Arrow from={[198, 100]} to={[198, 120]} tone="bad" />
      <Box x={50} y={122} w={300} h={34} tone="bad" label="someone edits the payload to user 1" size={12} />
      <Arrow from={[198, 156]} to={[198, 176]} tone="bad" />
      <Text x={200} y={194} size={13} weight={700} tone="bad">stamp no longer matches: rejected</Text>
    </Diagram>
  );
}
export function PromiseStates({ className }: QuizDiagramProps) {
  return (
    <Diagram height={172} className={className}>
      <Box x={8} y={50} w={110} h={58} label="Pending" sub="not ready yet" size={13} subSize={11} />
      <Arrow from={[118, 68]} to={[238, 36]} tone="good" label="succeeds" labelAt={[176, 42]} />
      <Arrow from={[118, 90]} to={[238, 124]} tone="bad" label="fails" labelAt={[166, 130]} />
      <Box x={238} y={10} w={154} h={50} tone="good" label="Fulfilled" sub=".then(value)" size={13} subSize={11} />
      <Box x={238} y={98} w={154} h={50} tone="bad" label="Rejected" sub=".catch(error)" size={13} subSize={11} />
      <Text x={8} y={166} size={12} tone="subtle" anchor="start">it settles once, then never changes</Text>
    </Diagram>
  );
}
export function ServerlessScaling({ className }: QuizDiagramProps) {
  const col = (x: number, title: string, n: number, tone: Tone) => (
    <g>
      <Text x={x + 54} y={16} size={13} weight={700}>{title}</Text>
      {Array.from({ length: Math.max(n, 1) }).map((_, i) => (
        <rect key={i} x={x + 6 + (i % 4) * 25} y={30 + Math.floor(i / 4) * 25} width={20} height={20} rx={4} className={n === 0 ? "fill-card-muted stroke-border" : tone === "good" ? "fill-emerald-500/15 stroke-emerald-600" : "fill-violet-500/15 stroke-violet-500"} strokeDasharray={n === 0 ? "3 3" : undefined} strokeWidth={1.5} />
      ))}
      <Text x={x + 54} y={102} size={12} tone="subtle">{n} {n === 1 ? "copy" : "copies"}</Text>
    </g>
  );
  return (
    <Diagram height={156} className={className}>
      {col(8, "Quiet", 0, "base")}
      {col(146, "Normal", 2, "good")}
      {col(284, "Spike", 8, "focus")}
      <Text x={200} y={128} size={12} tone="subtle">the provider adds and removes copies for you</Text>
      <Text x={200} y={146} size={12} weight={700} tone="bad">each copy opens its own database connections</Text>
    </Diagram>
  );
}

export function CspAllowlist({ className }: QuizDiagramProps) {
  const rows: [string, string, boolean][] = [["script from your own site", "runs", true], ["script an attacker injected inline", "blocked", false], ["script from evil.example", "blocked", false]];
  return (
    <Diagram height={180} className={className}>
      <Box x={8} y={8} w={384} h={30} tone="focus" label="Content-Security-Policy: script-src 'self'" size={12} />
      {rows.map(([t, v, ok], i) => (
        <g key={t}>
          <rect x={8} y={50 + i * 38} width={384} height={30} rx={7} className={ok ? "fill-emerald-500/10 stroke-emerald-600" : "fill-red-500/10 stroke-red-500"} strokeWidth={1.5} strokeDasharray={ok ? undefined : "4 3"} />
          <Text x={18} y={69 + i * 38} size={12} anchor="start">{t}</Text>
          <Text x={382} y={69 + i * 38} size={12} weight={700} tone={ok ? "good" : "bad"} anchor="end">{v}</Text>
        </g>
      ))}
      <Text x={200} y={174} size={12} tone="subtle">the browser runs only what the list allows</Text>
    </Diagram>
  );
}

export function HttpExchange({ className }: QuizDiagramProps) {
  return (
    <Diagram height={178} className={className}>
      <Box x={8} y={20} w={92} h={100} label="Client" sub="browser or app" size={13} subSize={11} />
      <Box x={300} y={20} w={92} h={100} label="Server" size={13} />
      <Arrow from={[100, 50]} to={[300, 50]} tone="focus" label="request: GET /orders/5" labelAt={[200, 42]} />
      <Arrow from={[300, 90]} to={[100, 90]} tone="good" label="response: 200 OK + JSON" labelAt={[200, 110]} />
      <Text x={200} y={148} size={12} tone="subtle">out: a method + address (GET reads, POST creates)</Text>
      <Text x={200} y={168} size={12} tone="subtle">back: a status + data (200 OK, 404 not found)</Text>
    </Diagram>
  );
}
export function LatencyThroughput({ className }: QuizDiagramProps) {
  return (
    <Diagram height={170} className={className}>
      <Text x={100} y={16} size={13} weight={700}>Latency</Text>
      <Box x={8} y={28} w={62} h={40} label="client" size={12} />
      <Box x={130} y={28} w={62} h={40} label="server" size={12} />
      <Arrow from={[70, 48]} to={[130, 48]} tone="focus" />
      <Text x={100} y={98} size={16} weight={700} tone="focus">200 ms</Text>
      <Text x={100} y={118} size={12} tone="subtle">how long ONE request takes</Text>
      <Text x={300} y={16} size={13} weight={700}>Throughput</Text>
      {[0, 1, 2, 3, 4].map((i) => (
        <Arrow key={i} from={[208, 32 + i * 8]} to={[330, 32 + i * 8]} tone="good" width={1.25} />
      ))}
      <Box x={330} y={28} w={62} h={40} label="server" size={12} />
      <Text x={300} y={98} size={16} weight={700} tone="good">500 / s</Text>
      <Text x={300} y={118} size={12} tone="subtle">how many finish each second</Text>
      <Text x={200} y={156} size={12} weight={700}>fast for one request ≠ many requests per second</Text>
    </Diagram>
  );
}
export function DeliveryGuarantees({ className }: QuizDiagramProps) {
  const cols: [string, string[], Tone][] = [
    ["At most once", ["may lose a message", "never repeats one"], "bad"],
    ["At least once", ["never loses one", "may repeat, so", "make it idempotent"], "good"],
    ["Exactly once", ["hard to truly get;", "in practice it is", "at-least-once", "+ dedupe"], "focus"],
  ];
  return (
    <Diagram height={140} className={className}>
      {cols.map(([t, lines, tone], i) => {
        const x = 8 + i * 130;
        return (
          <g key={t}>
            <Box x={x} y={8} w={124} h={124} tone={tone} />
            <Text x={x + 62} y={32} size={13} weight={700}>{t}</Text>
            {lines.map((ln, k) => (
              <Text key={k} x={x + 62} y={58 + k * 17} size={11} tone={ln.startsWith("at-least") || ln.startsWith("+") ? "fg" : "subtle"}>{ln}</Text>
            ))}
          </g>
        );
      })}
    </Diagram>
  );
}
export function VmVsContainer({ className }: QuizDiagramProps) {
  const stack = (x: number, title: string, layers: [string, Tone][], apps: [string, string?][]) => (
    <g>
      <Text x={x + 88} y={14} size={13} weight={700}>{title}</Text>
      {apps.map(([a, sub], i) => (
        <Box key={i} x={x + i * (180 / apps.length)} y={24} w={180 / apps.length - 4} h={48} label={a} sub={sub} tone={sub ? "focus" : "base"} size={12} subSize={11} />
      ))}
      {layers.map(([l, t], i) => (
        <Box key={l} x={x} y={78 + i * 36} w={176} h={30} tone={t} label={l} size={12} />
      ))}
    </g>
  );
  return (
    <Diagram height={186} className={className}>
      {stack(8, "Virtual machines", [["Hypervisor", "muted"], ["Hardware", "muted"]], [["App", "+ its own OS"], ["App", "+ its own OS"]])}
      {stack(216, "Containers", [["One shared OS", "focus"], ["Hardware", "muted"]], [["App"], ["App"], ["App"]])}
      <Text x={96} y={172} size={12} tone="subtle">heavier, strongly separated</Text>
      <Text x={304} y={172} size={12} tone="subtle">lighter, start in seconds</Text>
    </Diagram>
  );
}
export function IdorFlow({ className }: QuizDiagramProps) {
  return (
    <Flow
      className={className}
      rows={[
        { title: "No ownership check", tone: "bad", boxes: [["Alice", "asks for /invoices/6"], ["Server", "only checks she is signed in"], ["Bob's invoice", "sent to Alice"]], note: "guessing the id is enough" },
        { title: "Ownership checked", tone: "good", boxes: [["Alice", "asks for /invoices/6"], ["Server", "is invoice 6 Alice's?"], ["Refused", "404 or 403"]], note: "check the owner on every request" },
      ]}
    />
  );
}

export function TenantIsolation({ className }: QuizDiagramProps) {
  return (
    <Flow
      className={className}
      rows={[
        { title: "One shared lane", tone: "bad", boxes: [["Big tenant", "2 million jobs"], ["Shared queue", "everyone waits behind"], ["Small tenants", "wait for hours"]], note: "the noisy neighbour hogs the workers" },
        { title: "A cap per tenant", tone: "good", boxes: [["Big tenant", "limited to its share"], ["Fair scheduling", "each tenant gets turns"], ["Small tenants", "stay fast"]], note: "isolation stops one tenant hurting others" },
      ]}
    />
  );
}

export function LeaseFencing({ className }: QuizDiagramProps) {
  return (
    <Flow
      className={className}
      rows={[
        { title: "Lease only", tone: "bad", boxes: [["Worker A", "pauses; lease expires"], ["Worker B", "takes the lease, writes"], ["Worker A", "wakes and overwrites B"]], note: "A still believes it holds the lock" },
        { title: "Lease + fencing token", tone: "good", boxes: [["Tokens", "A got 1, then B got 2"], ["Storage", "has seen token 2 from B"], ["A's late write", "token 1 is old: rejected"]], note: "the storage refuses stale holders" },
      ]}
    />
  );
}

export function FloatVsDecimal({ className }: QuizDiagramProps) {
  return (
    <Flow
      className={className}
      rows={[
        { title: "Float", tone: "bad", boxes: [["0.1 + 0.2", "as Float"], ["Binary guess", "can't hold 0.1 exactly"], ["0.3000…0004", "off by a hair"]], note: "fine for measurements, wrong for money" },
        { title: "Decimal", tone: "good", boxes: [["0.1 + 0.2", "as Decimal"], ["Exact digits", "stored as written"], ["0.3", "exact"]], note: "use it for prices and totals" },
      ]}
    />
  );
}

export function EvalLoop({ className }: QuizDiagramProps) {
  return (
    <Flow
      className={className}
      rows={[
        { title: "Change, measure, decide", tone: "good", boxes: [["Change prompt", "or model"], ["Run eval set", "fixed questions + rubric"], ["Compare score", "ship or revert"]], note: "keep failures as a regression set" },
      ]}
    />
  );
}

export function SupabaseClientRows({ className }: QuizDiagramProps) {
  return (
    <Flow
      className={className}
      rows={[
        { title: ".single() when the query finds…", tone: "bad", arrows: false, boxes: [["0 rows", "error", "bad"], ["1 row", "returns the row", "good"], ["2+ rows", "error", "bad"]] },
        { title: ".maybeSingle() when the query finds…", tone: "good", arrows: false, boxes: [["0 rows", "null, no error", "good"], ["1 row", "returns the row", "good"], ["2+ rows", "error", "bad"]] },
        { title: "The default row cap", tone: "focus", boxes: [["50,000 rows", "in the table"], ["Plain select", "gets only the first 1,000", "bad"], [".range()", "asks for the next 1,000", "good"]], note: "the cap raises no error, so it fails silently" },
      ]}
    />
  );
}

export function PasswordHashing({ className }: QuizDiagramProps) {
  return (
    <Flow
      className={className}
      rows={[
        { title: "Saving a password", tone: "good", boxes: [["Password + salt", "salt is random, per user"], ["Slow hash", "bcrypt, deliberately slow"], ["Store the hash", "never the password"]], note: "a leak shows hashes, not passwords" },
        { title: "Signing in", tone: "base", boxes: [["Typed password", "+ the user's salt"], ["Hash it again", "same slow method"], ["Compare", "match means correct"]], note: "fast hashes would let attackers try billions" },
      ]}
    />
  );
}

export function TlsHandshake({ className }: QuizDiagramProps) {
  return (
    <Flow
      className={className}
      rows={[
        { title: "Setting up HTTPS", tone: "good", boxes: [["Browser", "says hello"], ["Server", "proves who it is with a certificate"], ["Both", "agree a secret key"]] },
        { title: "Then every message", tone: "focus", boxes: [["Browser", "scrambles with the key"], ["Network", "listeners see noise"], ["Server", "unscrambles it"]], note: "SSH uses the same idea to log in to servers" },
      ]}
    />
  );
}

export function ClickjackingFlow({ className }: QuizDiagramProps) {
  return (
    <Flow
      className={className}
      rows={[
        { title: "The trick", tone: "bad", boxes: [["Attacker page", "shows a 'Play' button"], ["Your site", "hidden in a see-through frame"], ["You click", "'Delete account'"]], note: "you clicked something you could not see" },
        { title: "The defence", tone: "good", boxes: [["Your site", "sends frame-ancestors 'none'"], ["Browser", "refuses to frame it"], ["Attacker", "gets a blank box"]], note: "CSP controls who may frame you" },
      ]}
    />
  );
}

export function PhishingFlow({ className }: QuizDiagramProps) {
  return (
    <Flow
      className={className}
      rows={[
        { title: "Phishing", tone: "bad", boxes: [["Fake email", "looks like your bank"], ["Fake site", "you type your password"], ["Scammer", "now has it"]] },
        { title: "With MFA or a passkey", tone: "good", boxes: [["Scammer", "has the password"], ["Second step", "your phone or passkey, which they lack"], ["Sign-in", "refused"]], note: "codes can be phished too; a passkey only works on the real site", noteTone: "base" },
      ]}
    />
  );
}

export function LockfileInstall({ className }: QuizDiagramProps) {
  return (
    <Flow
      className={className}
      rows={[
        { title: "npm install", tone: "base", boxes: [["package.json", "allows ^4.1.0 (any 4.x)"], ["npm install", "may resolve a newer 4.x"], ["Lockfile", "can be rewritten"]], note: "fine while adding packages on your laptop" },
        { title: "npm ci", tone: "good", boxes: [["Lockfile", "says exactly 4.1.7"], ["npm ci", "fresh node_modules,\nexact versions"], ["Same everywhere", "fails if lockfile is out of date"]], note: "use it in CI for repeatable builds" },
      ]}
    />
  );
}

export function OnConflict({ className }: QuizDiagramProps) {
  return (
    <Flow
      className={className}
      rows={[
        { title: "INSERT of a row that already exists", tone: "bad", boxes: [["INSERT", "same email again"], ["Unique rule", "would be broken"], ["Error", "the repeat fails"]] },
        { title: "With ON CONFLICT", tone: "good", boxes: [["INSERT", "same email again"], ["ON CONFLICT", "DO NOTHING\nor DO UPDATE"], ["No error", "a repeat is harmless"]], note: "a webhook delivered twice is skipped" },
      ]}
    />
  );
}

export function SubqueryFlow({ className }: QuizDiagramProps) {
  return (
    <Flow
      className={className}
      rows={[
        { title: "A query inside a query", tone: "focus", boxes: [["Inner query", "ids of customers in Paris"], ["Its answer", "(3, 8, 12)"], ["Outer query", "orders whose customer_id is in that list"]], note: "the inner answer feeds the outer question" },
      ]}
    />
  );
}

export function CronFlow({ className }: QuizDiagramProps) {
  return (
    <Flow
      className={className}
      rows={[
        { title: "Two servers, same schedule", tone: "bad", boxes: [["Server 1", "runs the 2 a.m. job"], ["Server 2", "runs it too"], ["Done twice", "double emails or charges"]] },
        { title: "With a lock", tone: "good", boxes: [["Both try", "to take a lock"], ["One wins", "the other skips"], ["Done once", "and safe to retry"]], note: "scheduled jobs should be idempotent" },
      ]}
    />
  );
}

export function DebugLoop({ className }: QuizDiagramProps) {
  return (
    <Flow
      className={className}
      rows={[
        { title: "Debugging as detective work", tone: "good", boxes: [["Reproduce", "make it fail on demand"], ["Narrow down", "halve the suspects"], ["Change one thing", "then re-test"]], note: "git bisect automates the narrowing over commits" },
      ]}
    />
  );
}

export function TyposquatFlow({ className }: QuizDiagramProps) {
  return (
    <Flow
      className={className}
      rows={[
        { title: "A lookalike or invented name", tone: "bad", boxes: [["A typo or an agent", "'reqeusts', or a name that never existed"], ["Attacker", "has published that exact name"], ["npm install", "runs their code"]], note: "install scripts execute on your machine" },
        { title: "A safe habit", tone: "good", boxes: [["Look it up", "real repo, real users?"], ["Pin + lockfile", "exact versions"], ["Review", "every new dependency"]] },
      ]}
    />
  );
}

export function UtcTimes({ className }: QuizDiagramProps) {
  return (
    <Flow
      className={className}
      rows={[
        { title: "One clock for storage", tone: "good", boxes: [["Event happens", "09:00 in New York (winter)"], ["Store UTC", "14:00Z"], ["Show per viewer", "23:00 in Tokyo"]], note: "convert to local time only for display" },
      ]}
    />
  );
}

export function FocusVisible({ className }: QuizDiagramProps) {
  return (
    <Flow
      className={className}
      rows={[
        { title: "Keyboard: Tab to a button", tone: "good", boxes: [["Tab key", "focus moves to the button"], [":focus-visible", "matches"], ["Outline shows", "you can see where you are"]] },
        { title: "Mouse: click the same button", tone: "base", boxes: [["Click", "focus moves to the button"], [":focus-visible", "usually does not match"], ["No outline", "the pointer shows where you are"]], note: "never remove outlines without a replacement" },
      ]}
    />
  );
}

export function JsErrors({ className }: QuizDiagramProps) {
  return (
    <Flow
      className={className}
      rows={[
        { title: "Before anything runs", tone: "bad", boxes: [["Typo in the code", "e.g. a missing bracket"], ["SyntaxError", "JS cannot parse the file"], ["Nothing runs", "not even line 1"]] },
        { title: "While it runs", tone: "focus", boxes: [["Lines 1-11 run", "fine"], ["Line 12 throws", "ReferenceError or TypeError"], ["Caught or crash", "try / catch decides"]], note: "Reference: unknown name · Type: wrong kind of value" },
      ]}
    />
  );
}

export function NanFlow({ className }: QuizDiagramProps) {
  return (
    <Flow
      className={className}
      rows={[
        { title: "Not a Number", tone: "bad", boxes: [["Number('abc')", "no sensible number"], ["NaN", "NaN === NaN is false"], ["Test it", "Number.isNaN(x)", "good"]], note: "it spreads: any maths with NaN is NaN" },
      ]}
    />
  );
}

export function PrismaQueries({ className }: QuizDiagramProps) {
  return (
    <Flow
      className={className}
      rows={[
        { title: "findUnique", tone: "good", boxes: [["Unique key", "id or email"], ["One lookup", "uses the index"], ["Row or null", "never a list"]] },
        { title: "findMany", tone: "focus", boxes: [["Filter", "where, orderBy"], ["Page", "take, skip or cursor"], ["A list", "possibly empty"]] },
      ]}
    />
  );
}

export function RegexFlow({ className }: QuizDiagramProps) {
  return (
    <Flow
      className={className}
      rows={[
        { title: "A pattern over text", tone: "focus", boxes: [["Pattern", "\\d{3}-\\d{4}\n3 digits, a dash,\nthen 4 digits"], ["Text", "call 555-0199 now"], ["Match", "555-0199"]], note: "powerful, but a bad pattern can freeze a server" },
      ]}
    />
  );
}

export function RefactorSafety({ className }: QuizDiagramProps) {
  return (
    <Flow
      className={className}
      rows={[
        { title: "Refactoring needs a safety net", tone: "good", boxes: [["Tests pass", "before"], ["Tidy the code", "behaviour unchanged"], ["Tests pass", "after"]], note: "no tests means no way to know nothing broke" },
      ]}
    />
  );
}
