export type Scenario = 'browse' | 'traffic' | 'failure' | 'cache' | 'requirements';
export type Choices = { scaling: 'larger' | 'multiple'; resilience: 'one' | 'two'; reads: 'database' | 'cache'; traffic: 'normal' | 'sale'; freshness: 'flexible' | 'fresh'; budget: 'tight' | 'larger' };
export type NodeId = 'customer' | 'router' | 'app' | 'app2' | 'cache' | 'database';
export type Step = { name: string; title: string; explanation: string; path: string; active: NodeId[]; status?: Partial<Record<NodeId, string>> };
export const initialChoices: Choices = { scaling: 'larger', resilience: 'one', reads: 'database', traffic: 'normal', freshness: 'flexible', budget: 'tight' };
export const scenarios: readonly (readonly [Scenario, string])[] = [['browse', 'View a product'], ['traffic', 'A busy store'], ['failure', 'A server fails'], ['cache', 'Faster product browsing'], ['requirements', 'Choose requirements']];
const step = (name: string, title: string, explanation: string, path: string, active: NodeId[], status?: Step['status']): Step => ({ name, title, explanation, path, active, status });
export function makeSteps(scenario: Scenario, c: Choices): Step[] {
  if (scenario === 'browse') return [
    step('Select', 'A customer opens a product', 'The browser or phone is the client: it starts the request.', 'Customer selects a product', ['customer']),
    step('Request', 'The client asks the application', 'A request travels over the network to the application server.', 'Customer → Application', ['customer', 'app']),
    step('Look up', 'The application asks for data', 'The server applies application logic and asks the database for the product record.', 'Application → Database', ['app', 'database']),
    step('Return', 'The database returns the product', 'The database returns the stored information to the application.', 'Database → Application', ['database', 'app']),
    step('Display', 'The customer sees the result', 'The application sends a response; the client displays the product.', 'Application → Customer', ['app', 'customer']),
  ];
  if (scenario === 'traffic') return [
    step('Demand', 'More customers arrive', 'During an illustrative sale, many customers request products at once.', 'More customers → application', ['customer', 'app']),
    step('Bottleneck', 'The application is busy', 'In this example the application server is the limiting component. A bottleneck is the part limiting progress.', 'Application capacity reached', ['app'], { app: 'Busy' }),
    step('Choose', c.scaling === 'larger' ? 'Scale up: use a larger server' : 'Scale out: add another server', c.scaling === 'larger' ? 'A larger machine gives this application instance more resources. A single machine still has limits and can fail.' : 'A routing mechanism can share work between two application instances. Both instances and the router need capacity.', c.scaling === 'larger' ? 'Larger application server' : 'Router → Application A or B', c.scaling === 'larger' ? ['app'] : ['router', 'app', 'app2']),
    step('Check', 'Look beyond the application', 'The shared database may still become the bottleneck. Measure the whole request path before assuming the change is enough.', 'Both choices → shared database', ['database'], { database: 'Shared dependency' }),
  ];
  if (scenario === 'failure') return [
    step('Working', 'The store receives a request', 'The application and database begin in a working state.', 'Customer → Application → Database', ['customer', 'app', 'database']),
    step('Failure', 'Application A becomes unavailable', 'The request in progress may fail or be interrupted.', 'Application A unavailable', ['app'], { app: 'Unavailable' }),
    step('Respond', c.resilience === 'one' ? 'There is no second application' : 'Route a new request to application B', c.resilience === 'one' ? 'With only one application instance, new requests cannot be served by that instance until it recovers.' : 'After the routing mechanism detects the failure, it can send a new request to healthy B if B has enough capacity.', c.resilience === 'one' ? 'Customer → unavailable A' : 'Customer → Router → Application B', c.resilience === 'one' ? ['customer', 'app'] : ['customer', 'router', 'app2'], { app: 'Unavailable' }),
    step('Dependency', 'The database is still shared', 'A second application instance does not protect against every failure. The routing mechanism and database also need a suitable failure plan.', 'Applications → shared database', ['database'], { app: 'Unavailable', database: 'Shared dependency' }),
  ];
  if (scenario === 'cache') return [
    step('Request', 'A customer views a product', 'The store needs a product record to answer the request.', 'Customer → Application', ['customer', 'app']),
    ...(c.reads === 'database' ? [
      step('Read', 'Read directly from the database', 'The application requests the current stored record. Repeated reads also reach the database in this simplified example.', 'Application → Database', ['app', 'database']),
      step('Repeat', 'Another customer asks again', 'The application reads the database again. This is simpler than maintaining a cache, but repeated reads add work.', 'Application → Database again', ['app', 'database']),
      step('Update', 'A product price changes', 'A later direct database read can see the updated record, subject to the database and transaction behavior.', 'Updated database → Application', ['database', 'app']),
    ] : [
      step('Miss', 'The cache has no copy yet', 'On this cache miss, the application reads the database and stores a reusable copy in the cache.', 'Application → Cache miss → Database', ['app', 'cache', 'database'], { cache: 'Miss' }),
      step('Hit', 'A later request finds the copy', 'The application can reuse the cached record, reducing repeated database reads for this request.', 'Application → Cache hit', ['app', 'cache'], { cache: 'Hit' }),
      step('Update', 'The stored price changes', 'The cached copy may be stale. The application needs a freshness or invalidation strategy appropriate to the product data.', 'Database updated · Cache may be stale', ['database', 'cache'], { cache: 'May be stale' }),
    ]),
  ];
  const needsTwo = c.traffic === 'sale' || c.budget === 'larger';
  return [
    step('Goal', 'Start with the store’s goals', 'Customers need to browse products and place orders. The choices above are example constraints, not measurements.', 'Browse products · Place orders', ['customer', 'app']),
    step('Demand', c.traffic === 'sale' ? 'Plan for a busy sale' : 'Start with ordinary demand', c.traffic === 'sale' ? 'A sale may justify investigating extra application capacity and routing. Estimate demand and measure before selecting capacity.' : 'For ordinary demand, a simple application can be a starting point. Measure actual traffic as it grows.', c.traffic === 'sale' ? 'Expected demand: busy sale' : 'Expected demand: ordinary', ['customer', 'app']),
    step('Data', c.freshness === 'flexible' ? 'Some product data may be briefly old' : 'Favor fresh product reads', c.freshness === 'flexible' ? 'A cache may be useful for product browsing if the allowed staleness is defined. Order records still require appropriate correctness.' : 'Reading product data from the database is a simple starting point for freshness; actual guarantees depend on the database and configuration.', c.freshness === 'flexible' ? 'Possible cache for products' : 'Read product data from database', c.freshness === 'flexible' ? ['app', 'cache', 'database'] : ['app', 'database']),
    step('Budget', c.budget === 'tight' ? 'Work within a tight budget' : 'Consider more redundancy', c.budget === 'tight' ? 'A simpler starting design can reduce operational cost, while leaving failure risks to document.' : 'Additional application capacity and routing may help availability, but require more spending and operations.', c.budget === 'tight' ? 'Budget: tight' : 'Budget: more room for redundancy', c.budget === 'larger' ? ['router', 'app', 'app2'] : ['app']),
    step('Review', 'Review the starting design', `${needsTwo ? 'Consider multiple application instances with routing' : 'Start with one application instance'}${c.freshness === 'flexible' ? ' and evaluate a product cache' : ' and direct product reads'}. Check actual demand, data correctness, recovery, and cost before building.`, needsTwo ? 'Customer → Router → Applications → Database' : 'Customer → Application → Database', needsTwo ? ['customer', 'router', 'app', 'app2', 'database'] : ['customer', 'app', 'database'], { database: 'Plan recovery' }),
  ];
}
