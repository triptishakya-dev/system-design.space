export type VisualStep = { from: number; to: number | null; state: 'flow' | 'blocked' | 'local'; label: string; note: string };
const flow = (from: number, to: number, label: string, note: string): VisualStep => ({from,to,state:'flow',label,note});
const blocked = (from: number, to: number, label: string, note: string): VisualStep => ({from,to,state:'blocked',label,note});
const local = (at: number, label: string, note: string): VisualStep => ({from:at,to:null,state:'local',label,note});
// Each path depicts one explicitly chosen interaction or state, not a complete deployment topology.
export const hldVisuals: Record<string, Record<string, VisualStep[]>> = {
 'hld-fundamentals': {
  'First design': [local(0,'Define the problem','A useful requirement identifies the actor and observable result before components are chosen.'),flow(0,1,'Submit a request','The application owns the rules for processing the customer request.'),flow(1,2,'Measure the write path','Measure both application and storage time under the assumed workload.')],
  'Payment timeout': [flow(0,1,'Request payment','A stable operation ID identifies the intended payment across attempts.'),blocked(0,1,'No timely response','The provider may have committed even though the application did not receive a response.'),flow(0,2,'Reconcile the outcome','Use the provider’s supported lookup or idempotent retry contract before deciding the final state.')],
 },
 'monolithic-architecture': {
  'Modular checkout': [flow(0,1,'Submit order','The whole application is one deployable unit; the order module has a distinct responsibility.'),flow(1,2,'Call module interface','This example is an in-process call, so it does not introduce a service network boundary.'),flow(1,3,'Write order','A transaction only covers operations actually enlisted in the same database boundary.')],
  'Scale whole application': [flow(0,1,'Route sale traffic','The router directs work to a healthy application instance.'),flow(0,2,'Route to another copy','Both copies contain all modules and need access to the state required by requests.'),flow(2,3,'Shared database dependency','Adding instances can increase contention at the database rather than remove it.')],
 },
 'microservices-architecture': {
  'Independent services': [flow(0,1,'Submit order','The order service owns its order contract and workflow.'),flow(1,2,'Request product data','A service call introduces a network boundary and a separate failure mode.'),flow(1,3,'Persist owned state','Other services should use published interfaces rather than depend on private tables.')],
  'Dependency timeout': [flow(0,1,'Request payment','The caller associates the request with a stable operation identity.'),blocked(0,1,'Response deadline exceeded','A timeout does not reveal whether the remote side committed.'),flow(0,2,'Resolve uncertainty','Reconciliation and provider-supported idempotency connect retries to the original operation.')],
 },
 'service-communication': {
  'Synchronous price lookup': [flow(0,1,'Request price','The caller waits for the response during the checkout path.'),local(0,'Wait with deadline','A deadline bounds resource use; it does not guarantee the dependency responds.'),flow(0,2,'Return checkout result','The customer’s latency includes the dependency call and any application work.')],
  'Async confirmation': [flow(0,1,'Publish confirmation','The order can complete before a worker sends a confirmation if requirements allow.'),flow(1,2,'Deliver work','The worker processes the message independently of the checkout request.'),flow(1,2,'Redeliver if needed','An acknowledgement failure can cause a repeat; the effect must tolerate duplicates.')],
 },
 'service-discovery': {
  'Instance discovered': [flow(2,1,'Register endpoint','Registration associates an instance address with the stable service name.'),flow(0,1,'Resolve service','The registry provides candidate endpoints; the client applies its selection policy.'),flow(0,2,'Connect to instance','An endpoint can fail after discovery, so calls still need deadlines and error handling.')],
  'Stale endpoint': [flow(1,0,'Previously cached address','The client retains an endpoint obtained before the failure.'),blocked(0,2,'Connection fails','A cached endpoint can outlive the instance’s actual readiness.'),flow(0,1,'Refresh candidates','Refreshing discovery and retrying only safe operations can move traffic away from stale endpoints.')],
 },
 'api-design-at-scale': {
  'Paged catalog': [flow(0,1,'Request first page','The API validates the limit and the caller’s access.'),flow(1,2,'Query in stable order','The ordering must be defined so a cursor identifies a meaningful continuation.'),flow(0,1,'Request next page','A cursor can continue the query; authorization is still checked on each request.')],
  'Order retry': [flow(0,1,'Submit key K','The key identifies one intended order for this caller and request.'),blocked(1,0,'Committed response lost','The stored order can exist even though the client sees a timeout.'),flow(0,1,'Retry the same key','The server returns the saved outcome for a matching request instead of creating a second order.')],
 },
 'database-architecture': {
  'Order and cache': [flow(0,1,'Persist order','The transactional store is authoritative for the order in this example.'),flow(0,2,'Check reusable copy','A cached product value follows its own freshness policy.'),local(1,'Restore from backup','An independent retained copy and a tested restore protect against errors replicas can copy.')],
  'Read replica lag': [flow(0,1,'Commit update','The primary acknowledges a write according to its configured durability guarantees.'),blocked(1,2,'Update not yet applied','Asynchronous replication leaves the replica behind the primary.'),flow(2,0,'Return older value','A replica read can be stale until the update is applied.')],
 },
 'distributed-caching': {
  'Cache-aside miss': [flow(0,1,'Lookup misses','The application owns the cache-aside read path.'),flow(0,2,'Load source','The database supplies the authoritative product value in this example.'),flow(0,1,'Populate cache','A TTL limits reuse, but does not prevent the source changing before expiry.')],
  'Cache outage': [blocked(0,1,'Cache unavailable','The application must stop waiting after its timeout.'),flow(0,2,'Fall back to source','Fallback keeps some reads working when the database has capacity.'),local(2,'Protect source capacity','A miss storm can overload the database; bound concurrent fallback work.')],
 },
 'data-consistency': {
  'Replica lag': [flow(0,1,'Write status','The primary commits the new value.'),blocked(1,2,'Replica is behind','The update is not yet visible on this replica.'),flow(2,0,'Read old status','A successful read can still return a prior value.')],
  'Read own write': [flow(0,1,'Write status','The client receives a completed write from the primary.'),flow(0,1,'Read via suitable path','This example uses the primary for the following read to meet the session requirement.'),flow(1,2,'Replica catches up','A later replica read needs an actual guarantee that the required version is visible.')],
 },
 'cap-theorem': {
  'Reject isolated writes': [blocked(1,2,'Partition separates sides','Healthy nodes can be unable to communicate; the split is not the same as a node crash.'),flow(0,1,'Write on authoritative side','This illustrative policy accepts work only where it can safely coordinate.'),local(2,'Reject or delay','The isolated side cannot both accept uncoordinated writes and preserve the stated guarantee.')],
  'Accept both sides': [blocked(1,2,'Partition separates sides','The two sides cannot exchange the updates during this interval.'),flow(0,1,'Local write at A','The example also permits a concurrent write at B; neither side sees the other yet.'),flow(1,2,'Resolve after reconnect','The application needs a defined conflict policy; accepting writes alone does not specify it.')],
 },
 'distributed-transactions': {
  'Saga succeeds': [flow(0,1,'Reserve inventory','The reservation is a committed local action, not a global transaction.'),flow(0,2,'Request payment','Payment is another independent operation with its own outcome.'),local(0,'Confirm order','The coordinator records the completed workflow after required steps succeed.')],
  'Payment fails': [flow(0,1,'Reserve inventory','The reservation must be identifiable so a later release can target it.'),flow(2,0,'Confirmed payment failure','A confirmed failure differs from a timeout with an uncertain result.'),flow(0,1,'Release reservation','Compensation is a new operation that needs retries and monitoring if it fails.')],
 },
 'eventual-consistency-in-practice': {
  'Delayed status': [flow(0,1,'Update status','The primary commits a new status.'),blocked(1,2,'Replica has old version','The update has not yet been applied by the replica.'),flow(1,2,'Apply update','Convergence depends on delivery or repair and the configured conflict policy.')],
  'Conflicting updates': [blocked(0,1,'Concurrent updates','The replicas accept changes without seeing each other during this example.'),flow(0,2,'Send version for resolution','The resolver examines the relevant versions and business rules.'),flow(2,1,'Apply resolved state','A merge or selection needs a documented policy and may lose information.')],
 },
 'distributed-messaging': {
  'Partitioned processing': [flow(0,1,'Publish keyed event','A key can place related records in the same ordering scope.'),flow(1,2,'Deliver to consumer','A consumer group distributes assigned work according to broker semantics.'),local(2,'Record progress','Commit progress after the appropriate processing point; replay can still occur after a crash.')],
  'Crash before acknowledgement': [flow(1,2,'Apply effect','The consumer performs work identified by a stable event ID.'),blocked(1,0,'Acknowledgement missing','A crash between effect and acknowledgement can cause redelivery.'),flow(1,2,'Check event identity','Deduplication must be consistent with the effect; external providers need their own protection.')],
 },
 'fault-tolerance': {
  'Slow dependency': [flow(0,2,'Call with deadline','A request budget bounds how long this caller waits.'),blocked(0,2,'Deadline exceeded','The remote operation may still complete after the caller times out.'),flow(1,0,'Circuit opens','The breaker rejects calls after its configured threshold; it does not repair the dependency.')],
  'Retry safely': [flow(0,1,'Submit operation K','The key identifies a single intended effect.'),blocked(1,0,'Response timed out','The application or store may already have completed the write.'),flow(0,1,'Retry operation K','The same key lets the server return the recorded result for a matching retry.')],
 },
 'high-availability': {
  'Active–passive failover': [flow(0,1,'Route to active','The active instance serves the initial traffic.'),blocked(0,1,'Active unavailable','Health detection takes time and may not reveal every dependency failure.'),flow(0,2,'Route to promoted standby','The standby must have sufficient capacity and a safe view of state before serving writes.')],
  'Active–active failure': [flow(0,1,'Route part of traffic','Region B also serves traffic in this scenario; neither region is assumed unlimited.'),blocked(0,1,'Region A unavailable','The router detects a failure and changes its routing decision.'),flow(0,2,'Route to region B','The surviving region needs enough capacity, valid data, and functioning dependencies.')],
 },
};
