export type Scenario = "normal" | "failure" | "recovery" | "spike" | "deploy" | "sticky" | "routing";
export type Algorithm = "round" | "weighted" | "least" | "weightedLeast" | "ip" | "consistent" | "random";
export type State = "healthy" | "failed" | "starting" | "draining";
export type Step = { name: string; title: string; explanation: string; trace: string; from: number; to: number; states?: State[]; kind?: string; metrics?: string[]; selected?: number };
export const scenarios: [Scenario, string][] = [["normal", "Normal traffic"], ["failure", "Server failure"], ["recovery", "Server recovery"], ["spike", "Traffic spike"], ["deploy", "Deployment and draining"], ["sticky", "Sticky session"], ["routing", "L7 path routing"]];
export const algorithms: Record<Algorithm, { label: string; sequence: number[]; metrics: string[]; reason: string }> = {
  round: { label: "Round Robin", sequence: [2, 3, 4], metrics: ["Turn 1", "Turn 2", "Turn 3"], reason: "Each request goes to the next eligible server in rotation." },
  weighted: { label: "Weighted Round Robin", sequence: [2, 2, 3, 4], metrics: ["Weight 2", "Weight 1", "Weight 1"], reason: "With weights 2:1:1, this example uses the sequence A, A, B, C." },
  least: { label: "Least Connections", sequence: [3], metrics: ["8 connections", "3 connections", "6 connections"], reason: "B has the fewest active connections (3), so it receives the next connection." },
  weightedLeast: { label: "Weighted Least Connections", sequence: [3], metrics: ["8 / weight 2 = 4", "3 / weight 1 = 3", "6 / weight 1 = 6"], reason: "Compare active connections divided by weight: A is 4, B is 3, C is 6. B has the lowest ratio in this example." },
  ip: { label: "IP Hash", sequence: [4, 4, 4], metrics: ["Eligible", "Eligible", "Client IP → C"], reason: "In this example the client's IP maps to C. The same IP usually maps to the same backend while the pool and configuration stay stable." },
  consistent: { label: "Consistent Hashing", sequence: [4, 4, 4], metrics: ["Ring node A", "Ring node B", "user:42 → C"], reason: "The example key user:42 maps to C on a hash ring. When membership changes, consistent hashing aims to remap only part of the keys." },
  random: { label: "Random", sequence: [3, 2, 4], metrics: ["Eligible", "Eligible", "Eligible"], reason: "Each request independently picks an eligible server at random. The displayed sequence is one possible set of draws." },
};
const serverNames = ["", "", "A", "B", "C"];
const healthy: State[] = ["healthy", "healthy", "healthy"];
export function makeSteps(scenario: Scenario, algorithm: Algorithm, randomSequence: number[] = [3, 2, 4], randomEligible = 2): Step[] {
  const choice = algorithm === "random" ? { ...algorithms.random, sequence: randomSequence } : algorithms[algorithm];
  const step = (name: string, title: string, explanation: string, trace: string, from: number, to: number, states = healthy, kind = "Request", metrics = choice.metrics): Step => ({ name, title, explanation, trace, from, to, states, kind, metrics });
  const states = scenario === "recovery" ? ["healthy", "failed", "healthy"] as State[] : scenario === "spike" ? ["healthy", "healthy", "starting"] as State[] : healthy;
  const initial = step("Request", "A client sends a request", "The browser connects to the application's public entry point.", "Client → load balancer", 0, 1, states);
  if (scenario === "normal") {
    const first = choice.sequence[0];
    const distribution = choice.sequence.map(i => serverNames[i]).join(" → ");
    const steps = [initial,
      { ...step("Choose", `Choose a backend: ${choice.label}`, choice.reason, `${choice.label} → server ${serverNames[first]}`, 1, 1, healthy, "Selection"), selected: first },
      step("Forward", "Forward to the selected server", `The balancer sends this request to server ${serverNames[first]}.`, `Balancer → ${serverNames[first]}`, 1, first),
      step("Response", "Return the server response", "The server responds through the balancer to the client.", `${serverNames[first]} → balancer → client · 200 OK`, first, 0, healthy, "Response"),
    ];
    if (algorithm !== "least" && algorithm !== "weightedLeast") {
      choice.sequence.slice(1).forEach((server, index) => {
        steps.push(step(`Request ${index + 2}`, `Route request ${index + 2}`, (algorithm === "ip" || algorithm === "consistent") ? algorithm === "ip" ? "The same client IP maps to the same backend while the pool and configuration remain stable." : "The same key maps to the same backend while the pool and configuration remain stable." : choice.reason, `Request ${index + 2} → ${serverNames[server]} · sequence: ${distribution}`, 1, server));
      });
    } else {
      steps.push(step("Compare", "Connection counts change", "These counts are a snapshot; future choices change as connections open and close.", algorithm === "weightedLeast" ? "Snapshot: A 8/2 = 4 · B 3/1 = 3 · C 6/1 = 6" : "Snapshot: B has 3, C has 6, A has 8 connections", 1, 1));
    }
    return steps;
  }
  const bOut: State[] = ["healthy", "failed", "healthy"];
  const bDrain: State[] = ["healthy", "draining", "healthy"];
  const cStart: State[] = ["healthy", "healthy", "starting"];
  const availableTarget = algorithm === "ip" || algorithm === "consistent" || algorithm === "least" ? 4 : algorithm === "random" ? randomEligible : 2;
  const availableReason = algorithm === "least" ? "B is not eligible; C has 6 connections versus A's 8."
    : algorithm === "weightedLeast" ? "B is not eligible; A's 8/2 = 4 is lower than C's 6/1 = 6."
    : algorithm === "ip" ? "B is not eligible; this example maps the client IP to C in the remaining pool."
    : algorithm === "consistent" ? "B is not eligible; this example's key maps to C on the updated ring."
    : algorithm === "random" ? `B is not eligible; this example randomly selects ${serverNames[availableTarget]} from A and C.`
    : "B is not eligible for new requests; in this example A is next in the rotation.";
  const target = choice.sequence[0];
  const branches: Record<Exclude<Scenario, "normal">, Step[]> = {
    failure: [step("Check", "A health check fails", "B fails the configured number of checks; a single failure need not remove it.", "Health check → B · threshold exceeded", 1, 3, bOut, "Health check"), step("Remove", "Remove B from the eligible pool", "B stops receiving new requests; existing connections depend on configuration.", "Eligible: A, C · B unhealthy", 1, 1, bOut, "Status"), step("Forward", "Select a healthy server", availableReason, `${choice.label}: balancer → ${serverNames[availableTarget]}`, 1, availableTarget, bOut)],
    recovery: [step("Recover", "B starts responding again", "B remains out of rotation while recovery is checked.", "Health check → B · not yet eligible", 1, 3, bOut, "Health check"), step("Verify", "B passes the recovery threshold", "After enough successful checks, B becomes healthy.", "B: recovery threshold passed", 1, 3, healthy, "Health check"), step("Select", "Choose from the restored pool", choice.reason, `${choice.label} → ${serverNames[target]}`, 1, target)],
    spike: [step("Demand", "Traffic rises", "A sustained scaling signal indicates that more capacity is needed. C is not ready yet.", "Traffic rises → scaling policy", 0, 1, cStart, "Traffic"), step("Start", "Start server C", "C cannot receive traffic until it passes readiness checks.", "C starting → readiness check", 1, 4, cStart, "Health check"), step("Ready", "C joins the pool", "C passes readiness checks and is now eligible for new requests; shared dependencies also need capacity.", "C ready → eligible: A, B, C", 1, 4, healthy, "Health check"), step("Select", "Choose from the expanded pool", choice.reason, `${choice.label} → ${serverNames[target]}`, 1, target)],
    deploy: [step("Drain", "Remove B from new traffic", "B continues its existing work but receives no new requests.", "B: draining · eligible: A, C", 1, 1, bDrain, "Status"), step("Forward", "Route new traffic elsewhere", availableReason, `${choice.label}: balancer → ${serverNames[availableTarget]}`, 1, availableTarget, bDrain), step("Finish", "Finish in-flight work", "B can finish within the drain timeout; long-lived connections may be closed at the deadline.", "B → balancer · existing response", 3, 1, bDrain, "Response"), step("Deploy", "Update and check B", "After draining, B is updated and passes readiness checks before rejoining.", "Deploy → readiness → pool", 1, 3, healthy, "Health check")],
    sticky: [step("Assign", "Assign a session", `${choice.reason} The balancer associates this client's cookie with server ${serverNames[target]}.`, `New session → ${serverNames[target]}`, 1, target), step("Return", "The session returns", `The same cookie directs this request back to ${serverNames[target]} while it is available; affinity takes precedence over a fresh selection.`, `Same session → ${serverNames[target]}`, 1, target), step("Failure", "Consider server failure", `If ${serverNames[target]} fails, local session data may be lost. A shared session store can help another server continue.`, `${serverNames[target]} fails → session recovery depends on storage`, target, target, healthy.map((v, i) => i === target - 2 ? "failed" : v) as State[], "Status")],
    routing: [step("Inspect", "Read the HTTP path", "An L7 balancer reads the HTTP request and applies a path rule before selecting a backend.", "GET /api/products", 0, 1), step("API", "Route to the API pool", "The path selects the API pool. In this simplified example that pool contains only server A, so every algorithm selects A.", "/api → API pool → A", 1, 2), step("Images", "Route to the image pool", "A separate /images request selects the image pool. This pool contains only B in the example.", "/images → image pool → B", 1, 3)],
  };
  return [initial, ...branches[scenario]];
}

