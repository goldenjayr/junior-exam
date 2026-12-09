import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text, type Tone } from "./kit";

type B = [label: string, sub?: string, tone?: Tone];
type Row = { title: string; tone: "good" | "bad" | "focus" | "base"; boxes: B[]; note?: string };

const rowH = 100;

/** Greedy word wrap for the small text inside a box (about 20 characters fit). */
function wrap(text: string, max = 20): string[] {
  const out: string[] = [];
  let line = "";
  for (const w of text.split(" ")) {
    if (line && (line + " " + w).length > max) {
      out.push(line);
      line = w;
    } else line = line ? line + " " + w : w;
  }
  if (line) out.push(line);
  return out.slice(0, 2);
}

/** Rows of three boxes joined by arrows: the steps of a flow, with a title and a note per row. */
function Flow({ rows, className }: { rows: Row[]; className?: string }) {
  const n = (r: Row) => r.boxes.length;
  return (
    <Diagram height={rows.length * rowH + 6} className={className}>
      {rows.map((r, i) => {
        const y = 8 + i * rowH;
        const w = n(r) === 3 ? 116 : 176;
        const gap = n(r) === 3 ? 18 : 24;
        const x0 = (400 - (n(r) * w + (n(r) - 1) * gap)) / 2;
        return (
          <g key={i}>
            <Text x={x0} y={y + 8} size={12} weight={700} tone={r.tone === "base" ? "fg" : r.tone} anchor="start">{r.title}</Text>
            {r.boxes.map((b, j) => {
              const x = x0 + j * (w + gap);
              return (
                <g key={j}>
                  <Box x={x} y={y + 16} w={w} h={56} tone={b[2] ?? (j === n(r) - 1 && r.tone !== "base" ? r.tone : "base")} />
                  <Text x={x + w / 2} y={y + (b[1] ? 38 : 48)} size={b[0].length > 14 ? 11 : 12} weight={700}>{b[0]}</Text>
                  {b[1] && wrap(b[1]).map((ln, k) => (
                    <Text key={k} x={x + w / 2} y={y + 52 + k * 12} size={10} weight={600} tone="subtle">{ln}</Text>
                  ))}
                  {j < n(r) - 1 && <Arrow from={[x + w, y + 44]} to={[x + w + gap, y + 44]} tone={r.tone === "base" ? "base" : r.tone} />}
                </g>
              );
            })}
            {r.note && <Text x={x0} y={y + 88} size={11} tone={r.tone === "base" ? "subtle" : r.tone} anchor="start">{r.note}</Text>}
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
        { title: "Sign in with a provider", tone: "good", boxes: [["Your app", "sends you to the provider"], ["Provider", "you approve; app gets a code"], ["Your app", "swaps code + secret for a token"]], note: "the app never sees your password" },
        { title: "Why PKCE", tone: "bad", boxes: [["Thief", "steals the code"], ["No secret", "cannot finish the swap"], ["Provider", "refuses"]], note: "the code alone is useless" },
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
        { title: "What an ORM does", tone: "focus", boxes: [["Your code", "prisma.user.findMany()"], ["ORM", "writes the SQL"], ["Database", "runs it, returns rows"]], note: "convenient, but still check the SQL it makes" },
        { title: "The trap", tone: "bad", boxes: [["A loop", "calls the ORM per item"], ["ORM", "one query each time"], ["100 trips", "instead of 1 or 2"]], note: "this is the N+1 problem" },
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
        { title: "When the main system fails", tone: "good", boxes: [["Primary", "serves traffic", "base"], ["Primary", "fails", "bad"], ["Standby", "takes over", "good"]], note: "the hard part: switch fast, lose no data" },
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
        { title: "In production", tone: "good", boxes: [["Pipeline", "checks out the repo"], ["migrate deploy", "applies saved files only"], ["Never here", "dev, reset or db push", "bad"]], note: "production only runs reviewed changes" },
      ]}
    />
  );
}

export function JwtAnatomy({ className }: QuizDiagramProps) {
  return (
    <Diagram height={196} className={className}>
      <Box x={8} y={14} w={116} h={52} label="header" sub="algorithm" size={12} subSize={10} />
      <Text x={133} y={44} size={16} weight={700}>.</Text>
      <Box x={142} y={14} w={116} h={52} label="payload" sub="user 42, expires 3pm" size={12} subSize={10} />
      <Text x={267} y={44} size={16} weight={700}>.</Text>
      <Box x={276} y={14} w={116} h={52} tone="focus" label="signature" sub="the server's stamp" size={12} subSize={10} />
      <Text x={200} y={92} size={11} tone="subtle">anyone can read it; only the server can stamp it</Text>
      <Arrow from={[200, 102]} to={[200, 122]} tone="bad" />
      <Box x={60} y={122} w={280} h={30} tone="bad" label="someone edits payload: user 1" size={12} />
      <Arrow from={[200, 152]} to={[200, 170]} tone="bad" />
      <Text x={200} y={188} size={12} weight={700} tone="bad">stamp no longer matches: rejected</Text>
    </Diagram>
  );
}

export function PromiseStates({ className }: QuizDiagramProps) {
  return (
    <Diagram height={170} className={className}>
      <Box x={8} y={52} w={104} h={54} label="Pending" sub="not ready yet" size={13} subSize={10} />
      <Arrow from={[112, 70]} to={[238, 36]} tone="good" label="succeeds" labelAt={[176, 44]} />
      <Arrow from={[112, 90]} to={[238, 124]} tone="bad" label="fails" labelAt={[176, 120]} />
      <Box x={238} y={12} w={154} h={48} tone="good" label="Fulfilled" sub=".then(value)" size={13} subSize={11} />
      <Box x={238} y={100} w={154} h={48} tone="bad" label="Rejected" sub=".catch(error)" size={13} subSize={11} />
      <Text x={8} y={160} size={11} tone="subtle" anchor="start">it settles once, then never changes</Text>
    </Diagram>
  );
}

export function ServerlessScaling({ className }: QuizDiagramProps) {
  const col = (x: number, title: string, n: number, tone: Tone) => (
    <g>
      <Text x={x + 54} y={16} size={12} weight={700}>{title}</Text>
      {Array.from({ length: Math.max(n, 1) }).map((_, i) => (
        <rect key={i} x={x + 6 + (i % 4) * 25} y={30 + Math.floor(i / 4) * 25} width={20} height={20} rx={4} className={n === 0 ? "fill-card-muted stroke-border" : tone === "good" ? "fill-emerald-500/15 stroke-emerald-600" : "fill-violet-500/15 stroke-violet-500"} strokeDasharray={n === 0 ? "3 3" : undefined} strokeWidth={1.5} />
      ))}
      <Text x={x + 54} y={104} size={11} tone="subtle">{n} {n === 1 ? "copy" : "copies"}</Text>
    </g>
  );
  return (
    <Diagram height={140} className={className}>
      {col(8, "Quiet", 0, "base")}
      {col(146, "Normal", 2, "good")}
      {col(284, "Spike", 8, "focus")}
      <Text x={200} y={128} size={11} tone="subtle">the provider adds and removes copies; each copy opens its own connections</Text>
    </Diagram>
  );
}

export function CspAllowlist({ className }: QuizDiagramProps) {
  const rows: [string, string, boolean][] = [["script from your own site", "runs", true], ["script an attacker injected inline", "blocked", false], ["script from evil.example", "blocked", false]];
  return (
    <Diagram height={170} className={className}>
      <Box x={8} y={8} w={384} h={30} tone="focus" label="Content-Security-Policy: script-src 'self'" size={12} />
      {rows.map(([t, v, ok], i) => (
        <g key={t}>
          <rect x={8} y={50 + i * 38} width={384} height={30} rx={7} className={ok ? "fill-emerald-500/10 stroke-emerald-600" : "fill-red-500/10 stroke-red-500"} strokeWidth={1.5} strokeDasharray={ok ? undefined : "4 3"} />
          <Text x={18} y={69 + i * 38} size={12} anchor="start">{t}</Text>
          <Text x={382} y={69 + i * 38} size={12} weight={700} tone={ok ? "good" : "bad"} anchor="end">{v}</Text>
        </g>
      ))}
      <Text x={200} y={166} size={11} tone="subtle">a list of what the browser may run</Text>
    </Diagram>
  );
}

export function HttpExchange({ className }: QuizDiagramProps) {
  return (
    <Diagram height={178} className={className}>
      <Box x={8} y={26} w={84} h={96} label="Client" sub="browser or app" size={13} subSize={10} />
      <Box x={308} y={26} w={84} h={96} label="Server" size={13} />
      <Arrow from={[92, 56]} to={[308, 56]} tone="focus" label="GET /orders/5" labelAt={[200, 48]} />
      <Arrow from={[308, 98]} to={[92, 98]} tone="good" label="200 OK + JSON" labelAt={[200, 120]} />
      <Text x={200} y={20} size={11} tone="subtle">request</Text>
      <Text x={200} y={80} size={11} tone="subtle">response</Text>
      <Text x={200} y={152} size={11} tone="subtle">method · address · then a status number and the data</Text>
      <Text x={200} y={168} size={11} tone="subtle">GET reads, POST creates, 404 means not found</Text>
    </Diagram>
  );
}

export function LatencyThroughput({ className }: QuizDiagramProps) {
  return (
    <Diagram height={150} className={className}>
      <Text x={100} y={16} size={12} weight={700}>Latency</Text>
      <Box x={8} y={26} w={56} h={34} label="client" size={11} />
      <Box x={136} y={26} w={56} h={34} label="server" size={11} />
      <Arrow from={[64, 43]} to={[136, 43]} tone="focus" />
      <Text x={100} y={80} size={11} tone="subtle">how long ONE request waits</Text>
      <Text x={100} y={96} size={12} weight={700} tone="focus">200 ms</Text>
      <Text x={300} y={16} size={12} weight={700}>Throughput</Text>
      {[0, 1, 2, 3, 4].map((i) => (
        <Arrow key={i} from={[236, 28 + i * 8]} to={[392, 28 + i * 8]} tone="good" width={1.25} />
      ))}
      <Text x={300} y={80} size={11} tone="subtle">how many requests finish per second</Text>
      <Text x={300} y={96} size={12} weight={700} tone="good">500 / s</Text>
      <Text x={200} y={136} size={11} tone="subtle">a fast single till has low latency and low throughput</Text>
    </Diagram>
  );
}

export function DeliveryGuarantees({ className }: QuizDiagramProps) {
  const cols: [string, string, string, Tone][] = [
    ["At most once", "may lose a message", "never repeats", "bad"],
    ["At least once", "never loses one", "may repeat: make it idempotent", "good"],
    ["Exactly once", "very hard to get", "= at-least-once + dedupe", "focus"],
  ];
  return (
    <Diagram height={140} className={className}>
      {cols.map(([t, a, b, tone], i) => {
        const x = 8 + i * 130;
        return (
          <g key={t}>
            <Box x={x} y={10} w={124} h={110} tone={tone} />
            <Text x={x + 62} y={34} size={12} weight={700}>{t}</Text>
            <Text x={x + 62} y={62} size={11} tone="subtle">{a}</Text>
            <Text x={x + 62} y={84} size={11} tone="subtle">{b.length > 24 ? b.slice(0, b.indexOf(":") + 1) : b}</Text>
            {b.length > 24 && <Text x={x + 62} y={100} size={11} tone="subtle">{b.slice(b.indexOf(":") + 2)}</Text>}
          </g>
        );
      })}
    </Diagram>
  );
}

export function VmVsContainer({ className }: QuizDiagramProps) {
  const stack = (x: number, title: string, layers: [string, Tone][], apps: string[]) => (
    <g>
      <Text x={x + 90} y={14} size={12} weight={700}>{title}</Text>
      {apps.map((a, i) => (
        <Box key={i} x={x + i * (180 / apps.length)} y={22} w={180 / apps.length - 4} h={44} label={a} size={10} />
      ))}
      {layers.map(([l, t], i) => (
        <Box key={l} x={x} y={72 + i * 34} w={176} h={30} tone={t} label={l} size={11} />
      ))}
    </g>
  );
  return (
    <Diagram height={190} className={className}>
      {stack(8, "Virtual machines", [["Hypervisor", "muted"], ["Hardware", "muted"]], ["App + own OS", "App + own OS"])}
      {stack(216, "Containers", [["Shared operating system", "muted"], ["Hardware", "muted"]], ["App", "App", "App"])}
      <Text x={96} y={170} size={11} tone="subtle">heavier, strongly separated</Text>
      <Text x={304} y={170} size={11} tone="subtle">lighter, start in seconds</Text>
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
        { title: "Lease + fencing token", tone: "good", boxes: [["A gets token 1", "B gets token 2"], ["Storage", "accepts only the newest token"], ["A's late write", "rejected"]], note: "the storage refuses stale holders" },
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
        { title: ".single()", tone: "bad", boxes: [["0 rows", "error", "bad"], ["1 row", "the row", "good"], ["2+ rows", "error", "bad"]] },
        { title: ".maybeSingle()", tone: "good", boxes: [["0 rows", "null, no error", "good"], ["1 row", "the row", "good"], ["2+ rows", "error", "bad"]] },
        { title: "Default row cap", tone: "focus", boxes: [["50,000 rows", "in the table"], ["API", "returns 1,000"], [".range(0, 999)", "pages onward"]], note: "no error, so it fails silently" },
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
        { title: "Setting up HTTPS", tone: "good", boxes: [["Browser", "says hello"], ["Server", "proves who it is"], ["Both", "agree a secret key"]] },
        { title: "Then every message", tone: "focus", boxes: [["Browser", "scrambles with the key"], ["Network", "listeners see noise"], ["Server", "unscrambles it"]], note: "SSH works the same way for logging in to servers" },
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
        { title: "With MFA or a passkey", tone: "good", boxes: [["Scammer", "has the password"], ["Second step", "code or device they lack"], ["Sign-in", "refused"]], note: "a passkey is also tied to the real site" },
      ]}
    />
  );
}

export function LockfileInstall({ className }: QuizDiagramProps) {
  return (
    <Flow
      className={className}
      rows={[
        { title: "npm install", tone: "base", boxes: [["package.json", "wants ^4.1.0"], ["Install", "picks the newest fit"], ["Lockfile", "records 4.1.7"]], note: "this can change the lockfile" },
        { title: "npm ci", tone: "good", boxes: [["Lockfile", "says exactly 4.1.7"], ["Clean install", "nothing else"], ["Same everywhere", "or it fails"]], note: "use it in CI for repeatable builds" },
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
        { title: "With ON CONFLICT", tone: "good", boxes: [["INSERT", "same email again"], ["ON CONFLICT", "DO NOTHING or DO UPDATE"], ["No error", "a repeat is harmless"]], note: "a webhook delivered twice is skipped" },
      ]}
    />
  );
}

export function SubqueryFlow({ className }: QuizDiagramProps) {
  return (
    <Flow
      className={className}
      rows={[
        { title: "A query inside a query", tone: "focus", boxes: [["Inner query", "customers in Paris"], ["List of ids", "(3, 8, 12)"], ["Outer query", "orders WHERE id IN list"]], note: "the inner answer feeds the outer question" },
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
        { title: "A lookalike package", tone: "bad", boxes: [["Agent", "names a package that does not exist"], ["Attacker", "publishes it first"], ["npm install", "runs their code"]], note: "install scripts execute on your machine" },
        { title: "A safe habit", tone: "good", boxes: [["Look it up", "does it exist, is it used?"], ["Pin + lockfile", "exact versions"], ["Review", "new dependencies"]] },
      ]}
    />
  );
}

export function UtcTimes({ className }: QuizDiagramProps) {
  return (
    <Flow
      className={className}
      rows={[
        { title: "One clock for storage", tone: "good", boxes: [["Event happens", "09:00 in New York"], ["Store UTC", "14:00Z"], ["Show per viewer", "15:00 in London"]], note: "convert to local time only for display" },
      ]}
    />
  );
}

export function FocusVisible({ className }: QuizDiagramProps) {
  return (
    <Flow
      className={className}
      rows={[
        { title: ":focus-visible", tone: "good", boxes: [["Tab key", "to a button"], ["Outline shows", "keyboard users see where they are"], ["Mouse click", "no outline needed"]] },
      ]}
    />
  );
}

export function JsErrors({ className }: QuizDiagramProps) {
  return (
    <Flow
      className={className}
      rows={[
        { title: "Before anything runs", tone: "bad", boxes: [["SyntaxError", "the code is not valid"], ["Nothing runs", "the whole file fails"], ["Fix the grammar", "e.g. a missing bracket"]] },
        { title: "While it runs", tone: "focus", boxes: [["ReferenceError", "a name does not exist"], ["TypeError", "wrong kind of value used"], ["Caught / crash", "try / catch"]] },
      ]}
    />
  );
}

export function NanFlow({ className }: QuizDiagramProps) {
  return (
    <Flow
      className={className}
      rows={[
        { title: "Not a Number", tone: "bad", boxes: [["Number('abc')", "no sensible number"], ["NaN", "NaN === NaN is false"], ["Test it", "Number.isNaN(x)"]], note: "it spreads: any maths with NaN is NaN" },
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
        { title: "A pattern over text", tone: "focus", boxes: [["Pattern", "\\d{3}-\\d{4}"], ["Text", "call 555-0199 now"], ["Match", "555-0199"]], note: "powerful, but a bad pattern can freeze a server" },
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
