export type ExerciseStep = { title: string; text: string; active: number[]; interaction: string; state: [string, string][] };
export type ExerciseScenario = { name: string; outcome: string; tradeoff: string; steps: ExerciseStep[] };
export type Exercise = { title: string; intro: string; nodes: {name:string; role:string}[]; scenarios: ExerciseScenario[]; question: {prompt:string; choices:[string,string]; correct:number; explanations:[string,string]} };
export const exercises: Record<string, Exercise> = {
  outbox: {
    title:'Follow an outbox event', intro:'Compare a normal delivery with a relay crash. The diagram represents durable state, not a running broker.',
    nodes:[{name:'Order service',role:'Writes the business record and event in one transaction.'},{name:'Database',role:'Durably stores the order and outbox row together.'},{name:'Relay',role:'Publishes committed rows and records delivery after acknowledgement.'},{name:'Consumer',role:'Handles events and deduplicates their stable IDs.'}],
    scenarios:[
      {name:'Normal delivery',outcome:'The consumer applies the event once in this example.',tradeoff:'The broker receives the event asynchronously after the database commit.',steps:[
        {title:'Commit together',text:'The service commits order ord_42 and event evt_91 atomically.',active:[0,1],interaction:'Order service → Database: order + outbox row',state:[['Order','Committed'],['Event','Pending publication']]},
        {title:'Publish and acknowledge',text:'The relay reads the committed row, publishes it, and receives a broker acknowledgment.',active:[1,2],interaction:'Database → Relay → Broker: evt_91',state:[['Outbox','Marked delivered'],['Broker','Event acknowledged']]},
        {title:'Apply once',text:'The consumer records evt_91 and applies its database-local update in one transaction.',active:[3],interaction:'Consumer: deduplicate + apply',state:[['Processed IDs','evt_91'],['Consumer effect','Committed once']]},
      ]},
      {name:'Crash after publish',outcome:'The broker may deliver duplicate copies; an atomic consumer deduplication record prevents a second local effect.',tradeoff:'Retries and deduplication require storage and operational monitoring.',steps:[
        {title:'Commit together',text:'The service commits the order and evt_91 in the same transaction.',active:[0,1],interaction:'Order service → Database: order + evt_91',state:[['Order','Committed'],['Event','Pending publication']]},
        {title:'Publish, then crash',text:'The broker accepts the event, but the relay crashes before recording the acknowledgment.',active:[1,2],interaction:'Relay → Broker: evt_91; checkpoint not recorded',state:[['Broker','Event accepted'],['Outbox','Still pending']]},
        {title:'Retry and deduplicate',text:'After restart the relay republishes the same ID. If the first copy was already applied, the consumer skips the duplicate.',active:[2,3],interaction:'Relay → Consumer: evt_91 again',state:[['Deliveries','Two possible'],['Consumer effect','Once if first copy committed']]},
      ]},
    ],question:{prompt:'What prevents a duplicate external payment when the relay retries?',choices:['A local processed-event row alone','A provider idempotency contract and reconciliation'],correct:1,explanations:['A local database row cannot atomically control an external payment.','A stable provider key and reconciliation address the separate external boundary.']},
  },
  indexes: {
    title:'Explore an index choice', intro:'Compare illustrative access paths. PostgreSQL chooses a plan using statistics and estimated costs; these are not measured plans.',
    nodes:[{name:'Query',role:'Filters rows and may request an ordering and limit.'},{name:'B-tree',role:'Orders index entries by the first key, then subsequent keys.'},{name:'Table',role:'Stores row data and visibility information.'},{name:'Result',role:'Returns matching rows, possibly after a separate sort.'}],
    scenarios:[
      {name:'One user, newest first',outcome:'A user-first index can support both the equality restriction and this order.',tradeoff:'Heap visits and a different planner choice remain possible.',steps:[
        {title:'Choose the query',text:'Find the latest 20 orders for user 42.',active:[0],interaction:'WHERE user_id = 42 ORDER BY created_at DESC LIMIT 20',state:[['Equality','user_id = 42'],['Order','created_at descending']]},
        {title:'Find the group',text:'A B-tree on (user_id, created_at DESC) groups this user’s entries together.',active:[0,1],interaction:'Query → B-tree: seek user 42',state:[['Leading key','Bound by equality'],['Next key','Ordered timestamps']]},
        {title:'Return candidates',text:'An index scan can stop after 20 matching entries; the planner may choose another path.',active:[1,2,3],interaction:'B-tree → Table → Result',state:[['Separate sort','May be avoided'],['Plan','Cost-dependent']]},
      ]},
      {name:'Open orders across users',outcome:'A status-first timestamp index is a candidate for this different query.',tradeoff:'A separate index consumes space and adds write maintenance.',steps:[
        {title:'Choose the query',text:'Find the latest 20 open orders across all users.',active:[0],interaction:"WHERE status = 'open' ORDER BY created_at DESC",state:[['Equality','status = open'],['Order','Global timestamp']]},
        {title:'Inspect user-first order',text:'Entries grouped by user are not globally ordered by timestamp across all users.',active:[0,1],interaction:'Query → B-tree: (user_id, created_at)',state:[['Leading key','user_id is unbound'],['Global order','Not provided by this ordering']]},
        {title:'Compare a candidate',text:'Test (status, created_at DESC), and compare EXPLAIN results and write costs with representative data.',active:[1,2,3],interaction:'Candidate index → matching open rows',state:[['Candidate','status, created_at DESC'],['Plan','Not guaranteed']]},
      ]},
    ],question:{prompt:'Does a matching index force PostgreSQL to use it?',choices:['Yes, always','No, the planner compares estimated costs'],correct:1,explanations:['The optimizer can choose a scan and sort if it estimates that to be cheaper.','Statistics, selectivity, limits and cost estimates influence the selected plan.']},
  },
  raft: {
    title:'Explore quorum and commitment',intro:'Follow a three-voter cluster through a successful replication or a partition. Entries and timings are illustrative.',
    nodes:[{name:'Client',role:'Submits a command and may retry if a response is lost.'},{name:'A · leader',role:'Replicates entries and advances commit index under Raft’s rules.'},{name:'B · follower',role:'Persists entries and participates in elections.'},{name:'C · follower',role:'Persists entries and participates in elections.'}],
    scenarios:[
      {name:'Majority replication',outcome:'A current-term entry is committed once stored on a majority.',tradeoff:'A majority acknowledgment does not mean every follower has applied the entry.',steps:[
        {title:'Append locally',text:'Leader A appends an entry from its current term; it is not committed yet.',active:[0,1],interaction:'Client → A: command',state:[['Stored copies','A only'],['Committed','No']]},
        {title:'Replicate to B',text:'B accepts and durably stores the matching entry, then acknowledges A.',active:[1,2],interaction:'A → B: AppendEntries; B → A: acknowledgment',state:[['Stored copies','A + B'],['Quorum','2 of 3']]},
        {title:'Commit and notify',text:'A commits the current-term entry and communicates its commit index in subsequent AppendEntries.',active:[1,2,3],interaction:'A → followers: commit index',state:[['Committed','Yes'],['Follower application','After learning commit']]},
      ]},
      {name:'Leader isolated',outcome:'The minority cannot commit; the majority may elect a leader if election rules are met.',tradeoff:'The isolated side sacrifices availability to preserve safety.',steps:[
        {title:'Leader has contact',text:'A is leader in a stable three-voter cluster.',active:[1,2,3],interaction:'A → B, C: heartbeats',state:[['Cluster','Connected'],['Quorum','2 of 3']]},
        {title:'Partition',text:'A is isolated from B and C. It may temporarily still believe it is leader.',active:[1],interaction:'A — network partition — B, C',state:[['A reachable voters','1 of 3'],['A can commit new entry','No']]},
        {title:'Majority election',text:'B and C can elect an eligible leader in a later term if a candidate receives both votes.',active:[2,3],interaction:'B ↔ C: election votes',state:[['Majority side','2 of 3'],['Election','Possible, not automatic']]},
      ]},
    ],question:{prompt:'Can a leader commit an older-term entry solely by counting replicas?',choices:['Yes, majority storage always suffices','No; the current-term commitment rule matters'],correct:1,explanations:['Counting replicas alone is insufficient for an older-term entry.','A later current-term entry committed on a majority also commits preceding entries.']},
  },
  cache: {
    title:'Explore a hot-key expiration',intro:'Compare uncoordinated cache misses with a shared refresh. Counts are an illustrative workload, not a benchmark.',
    nodes:[{name:'Readers',role:'Concurrent requests for the same cached value.'},{name:'Cache',role:'Stores the value until expiry, eviction or invalidation.'},{name:'Refresh',role:'Loads from the origin; single-flight can share one in-process load.'},{name:'Database',role:'The authoritative origin for this example.'}],
    scenarios:[
      {name:'Uncoordinated misses',outcome:'Many readers can issue duplicate origin queries during the same refresh window.',tradeoff:'This is simple to implement but can overload the origin.',steps:[
        {title:'Fresh hit',text:'Readers receive the cached value without querying the database.',active:[0,1],interaction:'Readers → Cache: hit',state:[['Cache','Fresh'],['Origin queries','0 for these hits']]},
        {title:'Key expires',text:'The same hot key expires and many readers observe a miss at once.',active:[0,1],interaction:'Readers → Cache: concurrent misses',state:[['Cache','Expired'],['Waiters','Many']]},
        {title:'Duplicate loads',text:'At 500 requests/s and a 0.2-second refresh, roughly 100 arrivals can overlap in a simplified example.',active:[0,2,3],interaction:'Readers → Refresh → Database: duplicate queries',state:[['Estimated arrivals','≈ 100'],['Origin pressure','High']]},
      ]},
      {name:'Coalesced refresh',outcome:'One in-process loader refreshes the key while local waiters share its result.',tradeoff:'Cross-process coordination and failure deadlines need additional design.',steps:[
        {title:'Key expires',text:'Multiple readers miss the same key at roughly the same time.',active:[0,1],interaction:'Readers → Cache: concurrent misses',state:[['Cache','Expired'],['Waiters','Many']]},
        {title:'One loader',text:'One process-local refresh starts; other local callers wait or receive policy-permitted stale data.',active:[0,2,3],interaction:'Refresh → Database: one shared load',state:[['In-process loads','1'],['Waiters','Bounded wait or stale']]},
        {title:'Publish result',text:'The loader updates the cache and releases local waiters; failures follow a defined policy.',active:[0,1,2],interaction:'Refresh → Cache → Readers',state:[['Cache','Refreshed on success'],['Origin load','Coalesced per process']]},
      ]},
    ],question:{prompt:'What does TTL jitter primarily help with?',choices:['Spreading expiry of many keys','Coordinating all readers of a single hot key'],correct:0,explanations:['Jitter spreads expirations across time; it should respect maximum freshness limits.','One hot key can still stampede when it expires; coalescing addresses duplicate loads.']},
  },
  idempotency: {
    title:'Trace a payment retry',intro:'Follow a stable request key across a provider response or a timeout. The local database and provider are separate boundaries.',
    nodes:[{name:'Client',role:'Reuses one key for retries of the same intended operation.'},{name:'API',role:'Validates scope and request fingerprint, then manages the attempt.'},{name:'Key store',role:'Atomically reserves a unique scoped key and records its state.'},{name:'Provider',role:'Processes the external payment under its own contract.'}],
    scenarios:[
      {name:'Successful payment',outcome:'A retry with the same key and fingerprint can return the stored result.',tradeoff:'The service must store and retain enough state for its retry contract.',steps:[
        {title:'Reserve key',text:'The API atomically inserts a pending record for merchant, operation and key K.',active:[0,1,2],interaction:'Client → API → Key store: reserve K',state:[['Key K','Pending'],['Fingerprint','Amount + relevant inputs']]},
        {title:'Call provider',text:'The service sends a stable provider key where supported and receives success.',active:[1,3],interaction:'API → Provider: charge using stable key',state:[['Provider outcome','Succeeded'],['Local state','Pending until recorded']]},
        {title:'Save and replay',text:'The API stores the completed result. A matching retry returns it under the API contract.',active:[0,1,2],interaction:'API → Key store: completed response',state:[['Key K','Completed'],['Matching retry','Replay result']]},
      ]},
      {name:'Provider response lost',outcome:'The attempt remains uncertain until provider status or a supported retry establishes the outcome.',tradeoff:'Recovery can take time; a local lease expiry does not prove the charge failed.',steps:[
        {title:'Reserve key',text:'The API reserves K and saves the request fingerprint before the external call.',active:[0,1,2],interaction:'Client → API → Key store: reserve K',state:[['Key K','Pending'],['External attempt','Recorded']]},
        {title:'Response lost',text:'The provider accepts the charge, but its response is lost before the API receives it.',active:[1,3],interaction:'API → Provider: charge; response lost',state:[['Provider','Accepted in this example'],['API outcome','Unknown']]},
        {title:'Reconcile',text:'A worker checks provider status or retries the same provider operation under its contract, then records the result.',active:[1,2,3],interaction:'API ↔ Provider: status or same-key retry',state:[['Local state','Unknown until confirmed'],['Fresh charge','Do not start blindly']]},
      ]},
    ],question:{prompt:'What should happen when key K is reused with a different amount?',choices:['Return the old payment silently','Reject the mismatched fingerprint'],correct:1,explanations:['Silently mapping a different intent to the old payment is misleading and unsafe.','Compare canonical relevant inputs and reject mismatched key reuse under the API contract.']},
  },
};

// Connections describe only the displayed participants; the interaction text names any external service.
export type ExerciseLink = { from: number | string; to: number | string | null; blocked?: boolean };
export const exerciseLinks: Record<string, ExerciseLink[][][]> = {
  outbox: [
    [[{from:0,to:1}], [{from:1,to:2},{from:2,to:'Broker'}], [{from:'Broker',to:3}]],
    [[{from:0,to:1}], [{from:2,to:'Broker'}], [{from:2,to:'Broker'},{from:'Broker',to:3}]],
  ],
  indexes: [
    [[{from:0,to:null}], [{from:0,to:1}], [{from:1,to:2},{from:2,to:3}]],
    [[{from:0,to:null}], [{from:0,to:1}], [{from:1,to:2},{from:2,to:3}]],
  ],
  raft: [
    [[{from:0,to:1}], [{from:1,to:2},{from:2,to:1}], [{from:1,to:2},{from:1,to:3}]],
    [[{from:1,to:2},{from:1,to:3}], [{from:1,to:2,blocked:true},{from:1,to:3,blocked:true}], [{from:2,to:3},{from:3,to:2}]],
  ],
  cache: [
    [[{from:0,to:1}], [{from:0,to:1}], [{from:0,to:2},{from:2,to:3}]],
    [[{from:0,to:1}], [{from:2,to:3}], [{from:2,to:1},{from:1,to:0}]],
  ],
  idempotency: [
    [[{from:0,to:1},{from:1,to:2}], [{from:1,to:3}], [{from:1,to:2}]],
    [[{from:0,to:1},{from:1,to:2}], [{from:1,to:3}], [{from:1,to:3},{from:3,to:1},{from:1,to:2}]],
  ],
};
