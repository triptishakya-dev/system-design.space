type Decision = { prompt: string; options: [string, string]; correct: 0 | 1; feedback: [string, string] };
const d = (prompt: string, a: string, b: string, correct: 0 | 1, aFeedback: string, bFeedback: string): Decision => ({prompt, options: [a, b], correct, feedback: [aFeedback, bFeedback]});
export const lldDecisions: Record<string, Record<string, Decision>> = {
 'object-oriented-programming': {
  'Checkout succeeds': d('Where should the rule that a copy cannot be loaned twice be enforced?', 'In the domain operation and authoritative storage', 'Only by hiding the borrow button', 0, 'A domain operation expresses the invariant; storage coordination protects it across concurrent requests.', 'A client can be bypassed and two clients can race. Enforce the rule at the authoritative boundary.'),
  'Copy unavailable': d('What should checkout do when the copy is already loaned?', 'Return a failure without creating a loan', 'Create another loan and fix it later', 0, 'Rejecting the request preserves the active-loan invariant and gives the caller a useful result.', 'Creating a second active loan violates the rule; a separate reservation flow can express waiting.'),
 },
 'solid-principles': {
  'Separate responsibilities': d('A new email provider is added. Which component should change?', 'The notification implementation and its wiring', 'The checkout rules for every loan', 0, 'A notification implementation can change behind the contract while the checkout use case retains its responsibility.', 'Provider-specific details in loan policy couple unrelated reasons to change.'),
  'Check substitution': d('An implementation rejects inputs that the interface promises to accept. What should you do?', 'Review the contract and implementation', 'Assume it is safe because it implements the interface', 0, 'Substitutability includes behavioral promises, not just matching method signatures.', 'A matching type signature does not guarantee that callers can rely on the same preconditions and outcomes.'),
 },
 'uml-diagrams': {
  'Class view': d('Which diagram best shows the order of calls during checkout?', 'A sequence diagram', 'The class diagram alone', 0, 'A sequence diagram shows messages and their order over time, complementing the class relationships.', 'A class diagram describes static structure; it does not by itself show the order of runtime messages.'),
  'Sequence view': d('What does the sequence view tell you about database atomicity?', 'It must be specified separately', 'Every shown call is automatically one transaction', 0, 'A sequence can show where a transaction begins or ends if explicitly modeled, but the calls alone do not guarantee atomicity.', 'Sequential arrows do not imply a shared database transaction or prevent concurrent interference.'),
 },
 'creational-design-patterns': {
  'Builder creates a report': d('When is a builder useful here?', 'When several options need readable, validated construction', 'For every object, even one with a single required value', 0, 'A builder can make complex construction and invalid combinations explicit.', 'A simple constructor can be clearer when there are few options and no meaningful construction workflow.'),
  'Prototype copy': d('The template contains a mutable filter list. How should copying be designed?', 'Define whether that list is copied or intentionally shared', 'Always assume a shallow copy is independent', 0, 'Document and test copy semantics for nested mutable values.', 'A shallow copy can share the same mutable list, so changing the copy may change the template.'),
 },
 'structural-design-patterns': {
  'Adapt a payment provider': d('What must the adapter preserve?', 'Relevant provider outcomes, errors, and idempotency semantics', 'Only translate field names and ignore failures', 0, 'An adapter needs to map the behavior callers rely on, including uncertain or failed charges.', 'Ignoring failures or retry semantics can make the domain-facing contract misleading and unsafe.'),
  'Decorate a notifier': d('How does the logging wrapper add behavior?', 'It implements the notifier contract and delegates', 'It must modify the email notifier’s internal code', 0, 'A decorator can add behavior around a compatible object and pass the operation through.', 'Changing the underlying class is not required; composition allows behavior to be wrapped.'),
 },
 'behavioral-design-patterns': {
  'Change shipping strategy': d('What varies between the strategies?', 'The calculation algorithm behind a shared contract', 'The identity of the order itself', 0, 'Each strategy supplies a calculation behavior while the caller uses the same operation.', 'The order can remain the same; the selected algorithm is the intended point of variation.'),
  'Order state transition': d('A shipped order receives a cancel request. What should happen in this example?', 'Reject it and preserve the existing state', 'Silently move it to cancelled', 0, 'The state rule rejects cancellation after dispatch, leaving the order unchanged.', 'A transition must follow the specified lifecycle rule; the request is not enough to authorize it.'),
 },
 'dependency-injection': {
  'Production wiring': d('Who should construct the SQL repository?', 'The composition root or application wiring', 'The loan service during every method call', 0, 'The composition root selects and constructs the implementation and supplies it to the service.', 'Creating the concrete repository inside the service hides the dependency and couples policy to infrastructure.'),
  'Controlled test': d('What does a fake repository test prove?', 'Service behavior under the fake’s specified responses', 'The real database’s isolation and constraints', 0, 'A focused test can check service policy; separate integration tests should exercise the actual database.', 'A fake may not reproduce SQL, locking, constraints, or transaction behavior.'),
 },
 'repository-pattern': {
  'Save a loan': d('What ensures the copy claim and loan save commit together?', 'An explicitly shared transaction around both operations', 'Merely placing both methods on repository interfaces', 0, 'The transaction boundary must cover the actual operations and use the same transaction context.', 'Interfaces alone do not make operations atomic or ensure that they share a transaction.'),
  'Concurrent conflict': d('The version-checked update changes zero rows. What should the service do?', 'Handle it as a conflict and choose whether to reload or retry', 'Claim success and overwrite the newer record', 0, 'A zero-row result signals the expected version no longer matched; the caller decides how to proceed.', 'Reporting success would hide a lost update or conflict and can invalidate the user’s assumptions.'),
 },
 'clean-architecture': {
  'Checkout request': d('Where should the repository interface used by the use case belong?', 'With the use-case policy or an inward-facing contract', 'Only inside the SQL adapter', 0, 'The use case owns or depends on the contract it needs; the outer SQL adapter implements it.', 'If the use case must import a SQL-specific adapter, policy depends outward on infrastructure.'),
  'Test policy': d('After testing the use case with a fake, what remains?', 'Integration tests for the real adapters and storage', 'Nothing; the fake proves SQL mapping and transactions', 0, 'Boundary tests check actual SQL mapping, constraints, and transaction behavior beyond the fake.', 'A fake validates policy under controlled behavior, not the real database implementation.'),
 },
 'domain-driven-design': {
  'Loan a copy': d('How is the one-active-loan invariant protected across two processes?', 'Coordinate the authoritative write with a transaction or conditional claim', 'Rely only on an in-memory aggregate method', 0, 'The aggregate expresses the rule; an appropriate storage-level concurrency mechanism enforces it across processes.', 'Two processes can both load the same old state and pass a local check.'),
  'Two contexts': d('Two teams use “available” differently. What is a useful response?', 'Define each meaning in its context and translate at the boundary', 'Assume one shared term has identical behavior everywhere', 0, 'Explicit context boundaries and translation keep each model clear without pretending the meanings are identical.', 'A shared word can hide distinct business rules and create incorrect integrations.'),
 },
 'concurrency-fundamentals': {
  'Unsafe checkout': d('What allows two active loans in the unsafe interleaving?', 'Both requests read availability before either claim is enforced', 'The requests ran on different CPU cores only', 0, 'The read–check–write sequence is not atomic, so both requests can act on the same stale state.', 'The race can occur through interleaving even on a single core; parallel hardware is not required.'),
  'Atomic claim': d('After a successful claim, how should the loan be recorded?', 'Coordinate the claim and loan creation in an appropriate transaction', 'Write the loan later without handling failure', 0, 'The claim and loan should commit together when the invariant requires both; handle conflicts and rollback.', 'If the later write fails, the copy can remain claimed without a corresponding loan.'),
 },
 'lld-interview-practice': {
  'Parking entry': d('Two drivers request the final compatible spot. What protects allocation?', 'An atomic claim at the authoritative store', 'A preliminary availability search alone', 0, 'Both may see availability; an atomic claim determines which request wins and must be coordinated with ticket creation.', 'A search result can be stale by the time either request creates a ticket.'),
  'No suitable spot': d('What should the allocation service return when no spot is available?', 'A full or unavailable result with no ticket', 'A ticket without an assigned spot', 0, 'A clear failure preserves the ticket-to-spot invariant and lets the client handle capacity exhaustion.', 'Creating a ticket without an assigned spot breaks the intended entry model.'),
 },
};
