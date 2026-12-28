type ScenarioVisual = { traces: [string, string, string]; outcome: string };
type TopicVisual = { nodes: Record<string, string>; scenarios: Record<string, ScenarioVisual> };
// These are illustrative states, not live infrastructure or measured results.
export const buildingBlockVisuals: Record<string, TopicVisual> = {
  'caching-fundamentals': { nodes: { Client:'Requests a product through the application.', Cache:'Keeps a reusable copy under a key until it expires or is evicted.', Database:'Holds the authoritative product record in this example.' }, scenarios: {
    'Cache hit': { traces:['GET product:42 → cache lookup','cache product:42 → usable copy','database price changed → cached copy may lag'], outcome:'The customer gets a fast response, but a fresh TTL does not prove the price matches the database.' },
    'Miss or unavailable': { traces:['cache lookup → miss or timeout','application → database → product record','many misses → increased database traffic'], outcome:'The source can answer the request, provided it has enough capacity and the fallback is bounded.' },
  } },
  'redis-architecture': { nodes: { App:'Makes Redis requests and decides how to handle failures.', Redis:'Stores a temporary product copy in memory.', Database:'Holds the authoritative product record in this cache example.', Primary:'Accepts writes and sends replication updates.', Replica:'Receives and applies updates; it may lag the primary.' }, scenarios: {
    'Catalog cache': { traces:['GET product:42 → Redis','miss → database read → SET with TTL','expiry or eviction → next lookup misses'], outcome:'The application can reconstruct the cache entry from the database; the Redis copy is not the authoritative record.' },
    'Primary fails': { traces:['write → primary acknowledgement','primary fails before replica receives write','replica promoted → acknowledged write may be absent'], outcome:'The service may recover on the replica, but an asynchronous replication gap can lose an acknowledged write.' },
  } },
  'cdn-architecture': { nodes: { Browser:'Requests an image and displays the response.', 'Edge cache':'Stores eligible responses near users and checks its cache key and freshness.', Origin:'Owns the original image and supplies it when needed.' }, scenarios: {
    'Edge hit': { traces:['GET /images/apple-v2.webp → edge','matching fresh object → cache hit','edge → browser: image response'], outcome:'The origin does not need to serve this request; the edge still follows the configured freshness rules.' },
    'Edge miss': { traces:['GET image → no usable cached copy','edge → origin: fetch image','origin → edge → browser; cache if permitted'], outcome:'The image can be cached for later requests, but this request depends on a working origin.' },
  } },
  'database-indexing': { nodes: { 'Order query':'Requests orders for one customer sorted by date.', 'Table scan':'Examines table rows to evaluate the filter.', 'Customer/date index':'Orders keys by customer and then date, helping suitable lookups.', 'Matching rows':'The records that satisfy the query.' }, scenarios: {
    'Without index': { traces:['WHERE customer_id = 42 ORDER BY date','scan rows → test customer_id','matching rows → sort if needed → result'], outcome:'The database may do substantial scan work; a scan can still be efficient for small tables or broad queries.' },
    'Composite index': { traces:['WHERE customer_id = 42 ORDER BY date','seek customer_id 42 → scan its date range','retrieve matching rows → result'], outcome:'A suitable index can reduce read work, while writes must maintain the index.' },
  } },
  'database-replication': { nodes: { Writer:'Submits a database write.', Primary:'Accepts writes and sends changes to replicas.', Replica:'Applies changes and may serve reads or be promoted.' }, scenarios: {
    'Replica catches up': { traces:['writer → primary: commit change','primary → replica: replicate change','replica applies change → updated read'], outcome:'A replica read can be stale until the change has been applied.' },
    'Primary fails early': { traces:['primary → writer: write acknowledged','primary fails; replica has not received write','replica promoted → write missing'], outcome:'Failover restores a writer, but the acknowledged change may be lost in this asynchronous example.' },
  } },
  'database-partitioning': { nodes: { 'Customer ID':'Identifies the customer whose orders are routed.', 'Hash routing':'Maps a customer key to a shard.', 'Shard A':'Holds one portion of the horizontally partitioned data.', 'Shard B':'Holds another portion of the horizontally partitioned data.', 'Order date':'Provides the range key in the date-based example.', 'Range routing':'Selects a partition from the order date.', 'Old orders':'Represents earlier date partitions.', 'Current orders':'Receives orders for the active date range.' }, scenarios: {
    'Hash customers': { traces:['customer_id 42 → partition key','hash(42) → example shard A','customer 42 query → shard A'], outcome:'A single-customer query can target one shard, but a very busy customer can still create a hot key.' },
    'Date range': { traces:['new order → today’s date','today → current date partition','new writes cluster → current partition hot'], outcome:'Date ranges make time-based access convenient but can concentrate recent writes.' },
  } },
  'database-transactions': { nodes: { Application:'Begins a transaction and handles its result.', 'Order row':'Records the order inside the transaction.', 'Order items':'Records individual products and quantities inside the same transaction.', 'Invalid item':'Violates a constraint and causes the example write to fail.' }, scenarios: {
    'Commit order': { traces:['BEGIN','INSERT order; INSERT order items','COMMIT → all database changes visible'], outcome:'The related database changes commit together; a separate payment service is outside this local transaction.' },
    'Rollback order': { traces:['BEGIN; INSERT order','INSERT item → constraint error','ROLLBACK → no partial order'], outcome:'The failed transaction leaves no partially committed order rows.' },
  } },
  'message-queues': { nodes: { 'Order service':'Produces a confirmation message after an order.', Queue:'Stores and delivers messages according to its configured semantics.', Worker:'Processes a message and acknowledges it after success.', 'Email provider':'Receives a request to send a confirmation.', 'Processed record':'Tracks a stable operation ID to help prevent duplicate local effects.' }, scenarios: {
    'Successful delivery': { traces:['order service → queue: confirmation message','queue → worker → email provider','worker → queue: acknowledge'], outcome:'The checkout request avoids waiting for email, while delivery and monitoring happen asynchronously.' },
    'Worker crashes': { traces:['queue → worker: deliver message','worker crashes before acknowledgement → redelivery','consumer checks operation ID → avoid duplicate effect'], outcome:'The message can be delivered again, so the consumer must tolerate duplicates and handle external effects carefully.' },
  } },
  'event-driven-architecture': { nodes: { 'Order service':'Produces an event describing an order that was placed.', 'Event broker':'Distributes the event to subscribed consumers.', Fulfillment:'Uses the order event to begin preparation.', Notifications:'Uses the order event to create a customer confirmation.', Consumer:'Processes an event and applies its own effect.', 'Processed IDs':'Tracks event identities to recognize repeated delivery.' }, scenarios: {
    'Order placed': { traces:['order service → broker: OrderPlaced','broker → fulfillment and notifications','consumers perform independent work'], outcome:'Multiple consumers react without direct calls from the order service; tracking the complete workflow becomes important.' },
    'Duplicate event': { traces:['order service → broker: event ID 73','broker → consumer: event ID 73 again','processed ID 73 → skip repeated effect'], outcome:'Stable event identity and consistent deduplication help avoid repeating an effect.' },
  } },
  'object-storage': { nodes: { Client:'Uploads or requests the image.', 'Upload URL':'A time-limited, scoped authorization to upload a specific object.', 'Object store':'Stores objects by key and metadata.', 'Prior version':'An earlier object version retained when versioning and policy permit.' }, scenarios: {
    'Upload image': { traces:['app authorizes → scoped upload URL','client → object store: PUT image','authorized GET → image bytes'], outcome:'The client can upload directly; anyone holding the URL can use its permitted operation until it expires.' },
    'Recover an overwrite': { traces:['PUT same key → new current version','inspect retained versions → earlier copy','restore prior version according to policy'], outcome:'A retained version can aid recovery, provided versioning was enabled and retention has not removed it.' },
  } },
  'rate-limiting': { nodes: { Client:'Makes requests subject to a configured policy.', 'Token bucket':'Tracks a bounded supply of tokens that refills over time.', API:'Processes allowed requests.' }, scenarios: {
    'Tokens available': { traces:['bucket capacity 10; refill 1 token/second','request consumes one available token','request allowed → API'], outcome:'A full bucket allows a short burst while the refill rate limits sustained traffic.' },
    'Bucket empty': { traces:['burst consumes remaining tokens','no token → HTTP 429','wait for refill → retry with backoff'], outcome:'Requests are rejected until capacity replenishes; distributed enforcement needs coordinated state.' },
  } },
  'api-gateways': { nodes: { 'Mobile client':'Sends API requests and handles responses.', 'API gateway':'Applies configured policies and routes requests to backend services.', 'Catalog service':'Returns product data after its own relevant checks.', 'Order service':'Handles order requests and persists order state.' }, scenarios: {
    'Catalog request': { traces:['client → gateway: GET /products','authenticate and route → catalog','catalog → gateway → client: response'], outcome:'Common routing and policy live at the gateway; backend authorization and availability still matter.' },
    'Backend unavailable': { traces:['client → gateway: POST /orders','gateway → order service: timeout','gateway → client: error; outcome may be uncertain'], outcome:'A timed-out write may already have committed, so retries require a safe operation identity and limits.' },
  } },
};
