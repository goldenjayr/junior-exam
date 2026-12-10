import type { QuizQuestion } from "../types.ts";

/**
 * Cloud Fundamentals (ids 658–672): shared responsibility, IAM and least privilege, storage and
 * secrets, networks and SSRF, scaling and zones, cost and infrastructure as code. Examples use
 * AWS names where a name is needed; the ideas carry over to GCP and Azure. Generic invented scenarios.
 */
export const cloudQuestions: QuizQuestion[] = [
  {
    id: 658,
    type: "single",
    topic: "cloud",
    difficulty: "easy",
    prompt:
      "A team moves its Postgres database from its own server to a managed database service from a cloud provider.\n\nWhich job is still the team's?",
    options: [
      { id: "a", label: "Patching the operating system the database runs on" },
      { id: "b", label: "Replacing a failed disk in the data center" },
      { id: "c", label: "Deciding who can connect and what each database user may do" },
      { id: "d", label: "Guarding the building where the servers sit" },
    ],
    correctId: "c",
    explanation:
      "This is the shared responsibility model: the provider secures the cloud itself, and you secure what you put in it. With a managed database the provider looks after the building, the hardware, the host operating system and database patching, which it applies in a maintenance window you choose. Your data, who can reach it over the network, which users exist and what they may do are still yours. The more managed the service, the less you own, but access to your data is always your job.",
    tags: { level: "junior", skill: "concept", domains: ["architecture", "security"] },
  },
  {
    id: 659,
    type: "hotspot",
    topic: "cloud",
    difficulty: "medium",
    prompt:
      "A function reads new photos from the `uploads-raw` bucket and writes thumbnails to the `uploads-thumbs` bucket. This IAM policy, which lists what an identity may do, is attached to it.\n\nWhich part breaks least privilege?",
    code: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::uploads-raw/*"
    },
    {
      "Effect": "Allow",
      "Action": "s3:*",
      "Resource": "arn:aws:s3:::*"
    }
  ]
}`,
    regions: [
      { id: "r1", label: "Line 2: IAM policy language version", startLine: 2, endLine: 2 },
      { id: "r2", label: "Line 6: read action on raw uploads", startLine: 6, endLine: 6 },
      { id: "r3", label: "Line 7: the raw uploads bucket", startLine: 7, endLine: 7 },
      { id: "r4", label: "Lines 11–12: second statement's action and resource", startLine: 11, endLine: 12 },
    ],
    correctRegionId: "r4",
    explanation:
      "`s3:*` on `arn:aws:s3:::*` allows every storage action, including deleting objects and changing who may access a bucket, on every bucket in the account, and on any other bucket that trusts it. If the function is ever tricked or its credentials leak, all of that is exposed. It only needs `s3:PutObject` on `arn:aws:s3:::uploads-thumbs/*`. The first statement is already tight: one read action on one bucket's objects. `2012-10-17` is the current IAM policy language version, not a date to update.",
    tags: { level: "mid", skill: "spot-the-flaw", domains: ["security", "authn-authz"] },
  },
  {
    id: 660,
    type: "single",
    topic: "cloud",
    difficulty: "medium",
    prompt:
      "Users upload a photo of their ID, stored in a storage bucket. Each user should be able to view only their own. To make the images load, a developer made the bucket publicly readable and gave every file a long random name.\n\nWhat is the right fix?",
    options: [
      { id: "a", label: "Keep it public but make the random names even longer" },
      { id: "b", label: "Put a CDN in front of the public bucket" },
      { id: "c", label: "Make it private; the server checks ownership, then returns a short-lived signed URL" },
      { id: "d", label: "Make it private and ship read-only access keys in the frontend" },
    ],
    correctId: "c",
    explanation:
      "A public bucket means anyone with a file's address can read it, and addresses leak through logs, browser history, shared links and referrer headers. Keep the bucket private, check on the server that the signed-in user owns the file, then hand back a presigned (signed) URL that works for a few minutes. A CDN in front of a public bucket is still public. Keys shipped in the frontend are readable by everyone, so read-only keys would let anyone read every user's ID.",
    tags: { level: "mid", skill: "tradeoff", domains: ["security", "authn-authz"] },
  },
  {
    id: 661,
    type: "boolean",
    topic: "cloud",
    difficulty: "medium",
    prompt:
      "A bucket is accidentally made publicly readable. It already uses the default encryption at rest (SSE-S3), where the storage service manages the keys entirely.\n\nThat encryption stops strangers from reading the files.",
    correct: false,
    explanation:
      "Encryption at rest protects the stored bytes, for example if a disk or backup is taken. The storage service decrypts automatically for every request it allows, and a public bucket allows everyone, so strangers get plain files. Access control is what protects data from the outside. On AWS, if objects are encrypted with a KMS key instead (AWS managed or customer managed), every read must be signed by someone allowed to use that key, so anonymous reads fail. That is a real second gate, but it does not replace keeping the bucket private.",
    tags: { level: "mid", skill: "concept", domains: ["security"] },
  },
  {
    id: 662,
    type: "single",
    topic: "cloud",
    difficulty: "easy",
    prompt:
      "A containerized API running in the cloud needs a database password.\n\nWhere should the password live?",
    options: [
      { id: "a", label: "In a secrets manager, read at startup using the service's own cloud identity" },
      { id: "b", label: "In a `.env` file committed to the private repository" },
      { id: "c", label: "Copied into the Docker image at build time" },
      { id: "d", label: "In the deploy script, as a plain-text variable" },
    ],
    correctId: "a",
    explanation:
      "A secrets manager stores the password encrypted, records every read in an audit log, and can rotate it. The container gets permission to read it through the role (identity) it runs as, so no other key has to be stored anywhere. A private repository is copied to every laptop and CI runner, and git history keeps the password after it is deleted. Anyone who can pull the image can read files baked into it. A plain-text deploy script has the same problem as the repository.",
    tags: { level: "junior", skill: "convention", domains: ["security", "config-env"] },
  },
  {
    id: 663,
    type: "single",
    topic: "cloud",
    difficulty: "hard",
    prompt:
      "A CI pipeline deploys to the cloud with a long-lived access key stored as a repository secret. A review asks the team to stop relying on a key that never expires.\n\nWhat is the best replacement?",
    options: [
      { id: "a", label: "Rotate the same kind of key by hand every 90 days" },
      { id: "b", label: "Trust the CI's signed identity token (OIDC) and issue short-lived credentials for one role" },
      { id: "c", label: "Give the pipeline admin rights so the key never needs changing" },
      { id: "d", label: "Store the key encrypted inside the repository instead" },
    ],
    correctId: "b",
    explanation:
      "Major CI systems can sign a short token that says 'this is repository X, branch Y'. The cloud account is set to trust that issuer (OIDC federation) and swaps the token for credentials that last about an hour, for a role whose trust rule can name the repository and branch. There is no stored key to leak, and a stolen credential soon expires. Rotating by hand still leaves a valid key around for months. Admin rights make any leak worse. An encrypted key in the repository is still a long-lived key, now with its decryption secret somewhere else.",
    tags: { level: "senior", skill: "tradeoff", domains: ["security", "ci-cd", "authn-authz"] },
  },
  {
    id: 664,
    type: "multi",
    topic: "cloud",
    difficulty: "hard",
    prompt:
      "An app on a cloud server has an 'import image from URL' feature: the server downloads whatever URL the user enters. On AWS, an attacker enters `http://169.254.169.254/latest/meta-data/iam/security-credentials/`, the address of the server's metadata service, to try to steal its credentials. This is SSRF (server-side request forgery: tricking a server into making requests for you).\n\nWhich changes reduce the risk? (select all)",
    options: [
      { id: "a", label: "Require metadata service v2 (IMDSv2), which needs a session token first" },
      { id: "b", label: "Resolve the host, block private and link-local addresses, and check again after each redirect" },
      { id: "c", label: "Give the server's role only the permissions it needs" },
      { id: "d", label: "Reject URLs whose text contains `169.254.169.254`" },
      { id: "e", label: "Only accept `https://` URLs from users" },
    ],
    correctIds: ["a", "b", "c"],
    explanation:
      "IMDSv2 only answers requests that first get a token with a PUT request and send it back in a header, which a simple fetch-this-URL bug can't do. Checking the resolved IP address, not the text, blocks internal targets however they are spelled, and redirects must be checked too because an allowed site can redirect to an internal one. Least privilege limits the damage if credentials are stolen anyway. A text check misses other spellings such as `http://2852039166/` (the same address as one number) or a domain name that points to it. Requiring HTTPS doesn't help, since an attacker's HTTPS site can redirect to the internal address.",
    tags: { level: "senior", skill: "spot-the-flaw", domains: ["security"] },
  },
  {
    id: 665,
    type: "match",
    topic: "cloud",
    difficulty: "medium",
    prompt:
      "A team sketches the network for a web app on AWS: a load balancer in front, app servers behind it, and a database at the back.\n\nMatch each network piece to what it does.",
    left: [
      { id: "vpc", label: "VPC" },
      { id: "public", label: "Public subnet" },
      { id: "private", label: "Private subnet" },
      { id: "sg", label: "Security group" },
      { id: "nat", label: "NAT gateway" },
    ],
    right: [
      { id: "net", label: "Your own private network in the cloud, split into smaller ranges" },
      { id: "edge", label: "Has a route to the internet; where the load balancer sits" },
      { id: "inside", label: "No route in from the internet; where app servers and the database sit" },
      { id: "fw", label: "A firewall on each resource that lists which traffic may come in" },
      { id: "out", label: "Lets servers without public addresses call out without being reachable" },
    ],
    pairs: { vpc: "net", public: "edge", private: "inside", sg: "fw", nat: "out" },
    explanation:
      "A VPC (virtual private cloud) is your isolated network, divided into subnets. A subnet is public when its route table sends traffic to an internet gateway, so internet-facing pieces like the load balancer go there. App servers and databases go in private subnets, which the internet can't reach directly. Security groups are allow-lists attached to each resource; they are stateful, so replies to allowed traffic get through automatically. A NAT gateway lets private servers download updates or call APIs while staying unreachable from outside.",
    tags: { level: "mid", skill: "concept", domains: ["architecture", "security"] },
  },
  {
    id: 666,
    type: "single",
    topic: "cloud",
    difficulty: "medium",
    prompt:
      "A cloud database's security group allows port 5432 from `0.0.0.0/0` (every address on the internet). The team says the strong password is enough.\n\nWhat is the best fix?",
    options: [
      { id: "a", label: "Move Postgres to an unusual port so scanners miss it" },
      { id: "b", label: "Keep the rule and require TLS for every connection" },
      { id: "c", label: "Keep the rule, since a strong password stops attackers anyway" },
      { id: "d", label: "Allow 5432 only from the app servers' security group, in a private subnet" },
    ],
    correctId: "d",
    explanation:
      "Only the app servers need to reach the database, so allow only them. A security group rule can name another security group as its source, which keeps working as app servers come and go. The database also belongs in a private subnet with no public address. With the port open, anyone can try passwords and exploit any Postgres bug that doesn't need a login. Scanners check every port, so moving it hides nothing. TLS protects data in transit but leaves the database open to the world.",
    tags: { level: "mid", skill: "spot-the-flaw", domains: ["security", "data"] },
  },
  {
    id: 667,
    type: "order",
    topic: "cloud",
    difficulty: "medium",
    prompt:
      "A developer finds a cloud access key with wide permissions committed to a public repository three hours ago.\n\nPut the response in order.",
    items: [
      { id: "revoke", label: "Deactivate the leaked key" },
      { id: "audit", label: "Read the audit log for everything the key did since the leak" },
      { id: "cleanup", label: "Remove anything the attacker created, such as new users or servers" },
      { id: "prevent", label: "Add secret scanning and switch to short-lived credentials" },
    ],
    correctOrder: ["revoke", "audit", "cleanup", "prevent"],
    explanation:
      "Bots scan public repositories for keys within minutes, so stop the key first, and also revoke any sessions it started (on AWS, a deny policy on credentials issued before now), because temporary credentials made with the key keep working after it is deactivated. Deleting the commit doesn't help, because the key is already copied. Next, the audit log (CloudTrail on AWS) shows what the key was used for, which tells you what to clean up. Attackers often create extra users or keys to keep access, and start servers to mine cryptocurrency, so remove all of it, then rotate anything they could have read. Last, fix the cause: scan commits for secrets and use short-lived credentials so a leak expires on its own.",
    tags: { level: "mid", skill: "incident", domains: ["security", "incident-response"] },
  },
  {
    id: 668,
    type: "single",
    topic: "cloud",
    difficulty: "medium",
    prompt:
      "Workers take jobs from a queue and spend most of each job waiting on a slow outside API. They autoscale when average CPU passes 70%. During a busy hour the queue grows to 50,000 jobs, CPU stays at 15%, and no workers are added.\n\nWhat should the scaling rule follow?",
    options: [
      { id: "a", label: "Average CPU, with the threshold lowered to 20%" },
      { id: "b", label: "Average memory use across the workers" },
      { id: "c", label: "A fixed schedule that adds workers every weekday morning" },
      { id: "d", label: "Queue backlog per worker, or the age of the oldest job" },
    ],
    correctId: "d",
    explanation:
      "Scale on the signal that shows the real bottleneck. These workers are waiting, not computing, so CPU stays low however far behind they fall. Backlog per worker (or how long the oldest job has waited) shows directly that work is piling up. A lower CPU threshold would still miss the backlog and would add workers on quiet days. Memory has the same problem as CPU. A schedule can't react to an unplanned spike. Also check the outside API's rate limit, since more workers can't go faster than it allows.",
    tags: { level: "mid", skill: "tradeoff", domains: ["architecture", "queues-async", "observability"] },
  },
  {
    id: 669,
    type: "single",
    topic: "cloud",
    difficulty: "easy",
    prompt:
      "An app runs on one server and one database in a single availability zone (one or more separate data centers within a cloud region). The zone has an outage and the app is down for four hours.\n\nWhat is the usual first step to survive the loss of one zone?",
    options: [
      { id: "a", label: "Move to a larger, more reliable server in the same zone" },
      { id: "b", label: "App servers in two or more zones behind a load balancer, and a database standby in another zone" },
      { id: "c", label: "Back up the database every night to another region" },
      { id: "d", label: "Run full copies of the app in several regions around the world" },
    ],
    correctId: "b",
    explanation:
      "A region is made of several zones that are physically separate but close and well connected, so spreading across zones is cheap and fast. The load balancer stops sending traffic to the failed zone, and a managed multi-zone database fails over to its standby in about a minute or two. A bigger server fails with its zone. A nightly backup gets the data back but means hours of downtime and up to a day of lost writes. Multiple regions protect against a whole region failing, but cost much more and are a later step.",
    explainIllustration: {
      kind: "svg",
      diagram: "failover",
      alt: "When the primary database fails, a standby takes over",
      caption: "The standby lives in another zone",
    },
    tags: { level: "junior", skill: "concept", domains: ["architecture"] },
  },
  {
    id: 670,
    type: "multi",
    topic: "cloud",
    difficulty: "medium",
    prompt:
      "A startup's cloud bill doubled. It has steady production traffic, test environments that run around the clock, terabytes of old logs that nobody reads, and nightly batch jobs that can safely be retried.\n\nWhich changes cut cost without hurting production reliability? (select all)",
    options: [
      { id: "a", label: "A lifecycle rule that moves old logs to cheaper archive storage, then deletes them" },
      { id: "b", label: "Turn test environments off at night and on weekends" },
      { id: "c", label: "Run the nightly batch jobs on spot instances" },
      { id: "d", label: "Run the production database on spot instances" },
      { id: "e", label: "Turn off automated database backups" },
    ],
    correctIds: ["a", "b", "c"],
    explanation:
      "Archive storage costs a fraction of standard storage for large files that are rarely read (millions of tiny files can cost more to move than they save), and a lifecycle rule moves and deletes it automatically. Test environments that sit idle for most of the week cost money for nothing. Spot instances are spare capacity at a large discount that the provider can take back at short notice, which suits retryable batch work. That same interruption makes them a poor fit for a production database. Turning off backups saves little and risks losing everything. For the steady production load, a commitment discount (savings plan or reserved capacity) is another safe saving.",
    tags: { level: "mid", skill: "tradeoff", domains: ["architecture"] },
  },
  {
    id: 671,
    type: "single",
    topic: "cloud",
    difficulty: "easy",
    prompt:
      "A rarely used serverless API takes about 2 seconds to answer the first request after a quiet spell. Requests right after it take 40 ms.\n\nWhat causes the slow first request?",
    options: [
      { id: "a", label: "The database empties its cache when nobody uses it" },
      { id: "b", label: "A cold start: the provider creates a new instance and loads the code" },
      { id: "c", label: "The DNS record for the API expires every few minutes" },
      { id: "d", label: "The CDN deletes its copy whenever traffic stops" },
    ],
    correctId: "b",
    explanation:
      "Serverless platforms shut instances down when they are idle. The next request has to wait while a new one starts the runtime, loads your code and runs your setup, such as opening database connections. Later requests reuse the warm instance. To soften it, keep a minimum number of instances warm (provisioned concurrency or minimum instances, which you pay for), ship less code, and do less work at startup. DNS lookups and CDN misses cost far less than 2 seconds, and a cold database cache slows queries but doesn't explain an instant recovery.",
    explainIllustration: {
      kind: "svg",
      diagram: "serverless-scaling",
      alt: "The provider runs no copies when quiet and adds copies as traffic arrives",
      caption: "From zero copies, the first request waits for one to start",
    },
    tags: { level: "junior", skill: "concept", domains: ["architecture"] },
  },
  {
    id: 672,
    type: "single",
    topic: "cloud",
    difficulty: "easy",
    prompt:
      "A team creates its servers, networks and permissions by clicking through the cloud console. A new engineer suggests defining them as code (for example with Terraform) instead.\n\nWhat is the main benefit?",
    options: [
      { id: "a", label: "Changes are reviewed, versioned and repeatable, so environments can be rebuilt the same way" },
      { id: "b", label: "Servers defined in code start and run faster than console-made ones" },
      { id: "c", label: "The provider bills resources created through code at a lower rate" },
      { id: "d", label: "Engineers no longer need any cloud permissions to make changes" },
    ],
    correctId: "a",
    explanation:
      "Infrastructure as code puts every server, network rule and permission in files. Changes go through pull requests like any other code, git history shows who changed what and why, and the same files can rebuild an environment or create a matching staging copy. Console clicks leave no review and are easy to forget. The resources themselves run and cost the same either way. Someone, usually the CI pipeline, still needs permission to apply the changes; the difference is that people stop making them by hand.",
    tags: { level: "junior", skill: "concept", domains: ["release-engineering", "config-env"] },
  },
];
