export type Snapshot = { label: string; value: string }[];
const v = (a: string, av: string, b: string, bv: string): Snapshot => [{label:a,value:av},{label:b,value:bv}];
// Snapshots describe only the illustrated example; they are not live system state.
export const distributedStates: Record<string, Record<string, Snapshot[]>> = {
 'distributed-systems-fundamentals': {
  'Request succeeds': [v('Client','Request sent','Store','Not yet written'),v('Application','Waiting for write','Store','Write in progress'),v('Store','Write confirmed','Client','Result received')],
  'Reply lost': [v('Store','Operation recorded','Client','No result yet'),v('Store','Operation recorded','Client','Timed out'),v('Operation key','Reused on retry','Server','Returns saved result')],
 },
 'distributed-consensus': {
  'Majority elects leader': [v('Cluster size','3 members','Candidate A','Requests votes'),v('Votes for A','2 of 3','Majority needed','2 of 3'),v('Term leader','A, under election rules','Node C','Vote not needed in this example')],
  'Isolated candidate': [v('Candidate A','Cannot reach B or C','B and C','Can communicate'),v('Votes available to A','1 of 3','Majority needed','2 of 3'),v('Minority A','Cannot commit alone','B and C','May elect under protocol rules')],
 },
 'distributed-coordination': {
  'Current lease holder': [v('Lease holder','B','Issued token','8'),v('Request token','8','Resource','Checks generation'),v('Highest accepted token','8','Write','Accepted under resource policy')],
  'Stale worker resumes': [v('Worker B token','8','Highest accepted token','8'),v('Worker A token','7','Resource decision','Reject stale token'),v('Highest accepted token','8','Stale write','No effect')],
 },
 'distributed-id-generation': {
  'Time-based ID': [v('Worker identity','12 in this example','Scope','Uniquely assigned'),v('ID fields','Time + worker + sequence','Clock','Used under generator policy'),v('Sequence','Within configured limit','Exhaustion','Wait or reject by policy')],
  'Clock moves backward': [v('Current time','Earlier than last time','Generator','Detects rollback'),v('Generator','Waits or rejects by policy','ID combination','Not blindly reused'),v('Caller','Receives result or error','Availability','May be reduced during rollback')],
 },
 'apache-kafka-architecture': {
  'Publish and consume': [v('Record key','Order key','Ordering scope','Selected partition'),v('Group','Assigned consumer reads','Record','Not yet committed as processed'),v('Consumer progress','Offset committed','Replay','Possible according to commit and retention')],
  'Consumer crashes': [v('Business effect','Applied','Offset','Not yet committed'),v('Consumer','Crashed','Offset','Still uncommitted'),v('Record','Read again after reassignment','Effect','Deduplicate or make idempotent')],
 },
 'message-delivery-guarantees': {
  'At-most-once loss': [v('Message','Delivered','Effect','Not yet applied'),v('Acknowledgement','Recorded early','Effect','Still pending'),v('Consumer','Crashed','Effect','May be lost')],
  'Deduplicated retry': [v('Event ID','73','Local effect + ID','Committed together'),v('Acknowledgement','Missing','Local effect','Already committed'),v('Event ID','73 redelivered','Local effect','Not repeated under deduplication')],
 },
 'data-replication-strategies': {
  'Leader–follower lag': [v('Leader','Update accepted','Follower','Previous value'),v('Replication','Delayed in example','Follower','Still behind'),v('Follower read','Older value','Client guarantee','Depends on read policy')],
  'Concurrent leaders': [v('Leader A','Local update','Leader B','Concurrent local update'),v('Resolver','Sees concurrent versions','Business outcome','Not yet resolved'),v('Conflict policy','Applied','Replicas','Repaired according to policy')],
 },
 'distributed-databases': {
  'Partitioned read': [v('Request','Key-based read','Routing','Selects partition'),v('Partition','Handles request','Read mode','Depends on configured guarantee'),v('Client','Receives result','Visibility','Depends on database and read mode')],
  'Hot partition': [v('Requests','Concentrated on key A','Partition B','May have spare capacity'),v('Partition A','Saturated in example','Other capacity','Does not automatically split the key'),v('Investigation','Measure skew','Mitigation','Depends on access pattern')],
 },
 'distributed-transaction-patterns': {
  'Transactional outbox': [v('Order','Committed','Outbox row','Committed in same local transaction'),v('Outbox row','Read by relay','Publication','May succeed before progress is saved'),v('Relay progress','May be uncertain after crash','Consumer','Must handle duplicate publication')],
  'Payment uncertain': [v('Operation ID','K','Payment','Requested'),v('Response','Timed out','Payment outcome','Unknown'),v('Workflow','Reconciles or retries safely','Final outcome','Set after verification')],
 },
 'event-sourcing': {
  'Rebuild an order': [v('Source','Order event stream','Aggregate','Loading events'),v('Aggregate','Events applied in stream order','State','Reconstructed'),v('Projection','Applies events','Read model','May lag the source')],
  'Snapshot and replay': [v('Snapshot version','10','Aggregate','Loaded through v10'),v('Events to apply','Version 11 onward','Snapshot','An optimization'),v('Aggregate','Reconstructed','Version','Current after replay')],
 },
 'cqrs-architecture': {
  'Update and project': [v('Source','Update committed','Read model','Not yet updated'),v('Projector','Applies change','Read model','Catching up'),v('Read model','Updated in example','Freshness','Depends on projector progress')],
  'Projection delayed': [v('Source','New status committed','Read model','Previous status'),v('Projector','Delayed','Read model','Stale'),v('Projector','Resumes processing','Read model','Catches up under stated assumptions')],
 },
 'distributed-failure-handling': {
  'Lost reply': [v('Operation','Committed with key K','Client','Waiting'),v('Reply','Lost or delayed','Client outcome','Unknown'),v('Retry','Uses key K','Service','Returns recorded result')],
  'Stale leader fenced': [v('New leader token','8','Highest accepted token','8'),v('Old leader token','7','Resource decision','Reject stale write'),v('Current leader token','8','Resource','Checks every relevant write')],
 },
};
