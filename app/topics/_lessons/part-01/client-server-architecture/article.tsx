import LessonArticleCards from "../../lesson-article-cards";
import styles from "../../lesson.module.css";
import { watchVideo } from "./media";

export default function ClientServerArticle() {
  return <article id="article" className={styles.article} aria-labelledby="article-title">
    <h2 id="article-title">How clients and servers work together</h2>
    <p>Imagine opening your reading list on a phone after adding an article on a laptop. The phone needs a way to ask for the same list, and the system needs a durable place to keep it. Client-server architecture assigns those jobs to programs that communicate over a network. The client asks for an operation, the server carries it out or explains why it could not, and the client decides what to show.</p>
    <p>We’ll follow that reading list from a browser click through an HTTP request, a database lookup, and a response. Then we’ll see what changes when the user signs in, the site adds a second server, or a request times out.</p>

    <section id="roles">
      <h3>1. Client and server roles</h3>
      <h4>Who does what in the reading-list app?</h4>
      <ul>
        <li><strong>The client</strong> displays the list, handles clicks and typing, and decides when to request data. The browser can show a loading state or give immediate feedback on a form before it hears back from the server.</li>
        <li><strong>The application server</strong> receives requests and applies the rules. It identifies the signed-in user, checks whether that user can read or change the list, validates new entries, and translates the result into a response.</li>
        <li><strong>The database</strong> stores the saved entries so they survive a browser refresh, a server restart, or a switch to another device. The application asks the database for the records it needs.</li>
      </ul>

      <h4>Roles depend on who is making the request</h4>
      <p>When a browser asks the application for a list, the browser is the client and the application is the server. When the application asks the database for records, the application becomes a client of the database. The same process can receive one request and make another to answer it.</p>
      <p>Frontend and backend describe where application responsibilities sit. A frontend may render a page from data returned by a backend, or a backend may assemble HTML and send it to the browser. Either way, the browser starts the HTTP exchange and the server responds. A single server can perform several jobs, and several machines can provide one service.</p>

      <h4>Keep authoritative decisions on the server</h4>
      <p>The browser can warn when an input field is blank and hide an Edit button from a visitor. Those choices improve the interface. The server still checks every request because requests can arrive from browsers, mobile apps, scripts, and other services. For a private reading list, the server uses the caller’s verified identity to pick the records it can return.</p>
      <p className={styles.source}>Further reading <a href="https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Server-side/First_steps/Client-Server_overview">MDN client-server overview</a></p>
    </section>

    <LessonArticleCards video={watchVideo} orb={{
      guideId: "client-server-article-orb",
      title: "Ask ORB about sessions and state",
      description: "Follow a session cookie from sign-in to the next request, or compare browser state with data the server saves.",
    }}>
      <section id="request-response">
        <h3>2. Follow one request and response</h3>
        <h4>From a click to a database read</h4>
        <ol>
          <li><strong>The browser requests the list.</strong> When the user opens it, the frontend sends <code>GET /api/reading-list</code>. The application programming interface (API) is the contract that describes the supported requests and responses.</li>
          <li><strong>The server matches the route.</strong> The method and path select the code that handles that operation. The server reads the session cookie, looks up the signed-in account, and checks that the account can use the endpoint.</li>
          <li><strong>The application reads the database.</strong> It queries for entries belonging to that account. Limiting the number of entries returned keeps the first response manageable. Later requests can ask for more.</li>
          <li><strong>The server sends the result.</strong> It returns a status code, headers, and a body when the response calls for one. For this fetch, the body contains JavaScript Object Notation (JSON), a text format for structured data.</li>
          <li><strong>The browser handles the outcome.</strong> It checks the status and parses the successful response. It then displays the list, including an empty state when the request succeeded and there are zero entries.</li>
        </ol>

        <h4>A mobile customer’s order history</h4><p>A mobile app can send a GET request for the signed-in customer’s orders with a session credential. The server authenticates the caller, authorizes access to that customer’s records, queries the database, and returns a page of orders. The app displays the result or a useful error; it does not connect directly to the database or choose another customer’s identity as proof of access.</p>

        <h4>Read the messages</h4>
        <div className={styles.exchange}>
          <div><h4>Browser request</h4><pre>{`GET /api/reading-list HTTP/1.1
Host: example.com
Accept: application/json
Cookie: session=example-id`}</pre></div>
          <div><h4>Server response</h4><pre>{`HTTP/1.1 200 OK
Content-Type: application/json
Cache-Control: no-store

{"items":[{"id":42,"title":"IP routing"}]}`}</pre></div>
        </div>
        <p><code>GET</code> requests data, the path names the resource, and <code>Accept</code> expresses a preferred response format. In the response, <code>Content-Type</code> identifies the format actually sent. The private list uses a cache directive that prevents a compliant HTTP cache from storing the response. The example uses readable HTTP/1.1 notation. HTTP/2 and HTTP/3 keep the same method, status, and header concepts while encoding them differently.</p>

        <h4>What a write changes</h4>
        <p>Adding an article can send <code>POST /api/reading-list/items</code> with its title in the request body. The server checks the values and permissions, stores the entry, and can return <code>201 Created</code> with the saved item. The browser can then display the server’s item ID. If another tab or device loads the list later, it can get the saved entry from the backend.</p>
        <p>The browser can use HTTP to load the app’s HTML, CSS, and JavaScript, then use a separate request to get the list. A backend can also include the initial list in the HTML. In both designs, a click may lead to several network requests, and a request can lead to several database or service calls.</p>
        <p className={styles.source}>Further reading <a href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Messages">HTTP messages</a> · <a href="https://www.rfc-editor.org/rfc/rfc9110.html">HTTP semantics</a></p>
      </section>

      <section id="state">
        <h3>3. Keep track of state between requests</h3>
        <h4>How the server recognizes a signed-in user</h4>
        <p>HTTP does not automatically give a later request the identity or account context of an earlier one. Reusing an open connection saves setup time, but each request still needs the information that lets the application identify and authorize it. A login session adds that context.</p>
        <ol>
          <li>After a successful login, the server creates a session record and returns <code>Set-Cookie</code> with a session identifier.</li>
          <li>The browser stores the cookie. On later requests that match its scope and policies, the browser includes it in a <code>Cookie</code> header.</li>
          <li>The application uses the identifier to retrieve the session, checks whether it is still valid, and applies the signed-in account’s permissions. The identifier links to the session rather than listing the saved articles inside the cookie.</li>
        </ol>

        <h4>Put each kind of state where it belongs</h4>
        <ul>
          <li><strong>Interface state</strong> includes the selected sort order, a half-typed search, or whether a dialog is open. It can often live in the browser for the life of the page.</li>
          <li><strong>Session state</strong> includes the account associated with the session and its expiration. A shared session store lets multiple application instances recognize the same session.</li>
          <li><strong>Durable application state</strong> includes the saved reading-list items and who owns them. An authenticated phone and laptop can read the same account’s list from shared storage even if they use different sessions.</li>
        </ul>
        <p>A stateless application instance can answer each request using the message and shared services. The system can still have persistent data and sessions. The difference is that a particular application process does not have to remember the user’s previous request in its own memory.</p>
        <p className={styles.source}>Further reading <a href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies">How browsers send and store cookies</a> · <a href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview">HTTP and application sessions</a></p>
      </section>

    </LessonArticleCards>

    <section id="scaling">
      <h3>4. Add capacity while keeping one service</h3>
      <h4>From one server to a pool</h4>
      <p>A small reading-list app may start with one application instance. As traffic grows, vertical scaling gives that instance more resources, such as CPU or memory. Horizontal scaling adds more instances. A load balancer gives clients one public endpoint and routes incoming requests to an available instance. Health checks can stop new requests from going to an instance that can no longer serve them.</p>
      <p>Suppose server A handles the request that adds an article and server B handles the next list refresh. Both can handle the user’s session and see the same saved items if they use shared storage. If the login exists only in A’s process memory, B cannot reconstruct it from an opaque session ID alone. Session affinity can steer requests back to A, but it does not make the session survive A’s failure.</p>

      <h4>Measure which part reaches its limit first</h4>
      <p>More application servers help when application CPU or concurrency is the bottleneck. If each request waits on an overloaded database, more application workers can send the database even more queries. Look at request volume, error rate, application and database timings, and the distribution of response latency before deciding where to add capacity.</p>
      <ul>
        <li><strong>Cache reusable results.</strong> A cache can lower repeat work for public, reusable data. Private reading lists need cache rules that respect each account, and cached data can be stale after an update.</li>
        <li><strong>Return less data.</strong> Pagination reduces response size and limits how much work one list request needs to do. A suitable database index can help locate the caller’s own records efficiently.</li>
        <li><strong>Keep failure boundaries in view.</strong> A second worker can protect against the loss of one worker. Both can still fail to serve the list when they depend on the same unavailable database or session store.</li>
      </ul>
      <p className={styles.source}>Further reading <a href="https://docs.aws.amazon.com/elasticloadbalancing/latest/application/introduction.html">Load balancing and health checks</a> · <a href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching">HTTP caching</a></p>
    </section>

    <section id="failures">
      <h3>5. Handle slow, failed, and repeated requests</h3>
      <h4>Tell a server response from a network failure</h4>
      <ul>
        <li><code>401</code> means the endpoint needs valid authentication. The browser can offer to sign in if the session has expired.</li>
        <li><code>403</code> means the server understood the request but refuses it, for example when an account lacks permission.</li>
        <li><code>404</code> can mean a particular reading-list item could not be found. Successfully fetching an empty list still returns a success response with an empty array.</li>
        <li><code>422</code> can mean the server understood the body, but a value in it failed validation. A blank article title is one example.</li>
        <li><code>503</code> can indicate that the service is temporarily unable to handle the request.</li>
      </ul>
      <p>Each status above is an HTTP response the client can inspect. A network failure or a local timeout can leave the browser without an HTTP response. The interface should account for loading, success, empty results, and failed requests separately.</p>
      <p>A timeout limits how long the caller waits. It does not prove that the server stopped working. If the database stores the new item just before the connection drops, the browser may see failure even though the item exists. A timeout and a rejected write need different recovery paths.</p>

      <h4>Retry only when repeating the operation is safe</h4>
      <p>Trying a list read again after a transient failure may be reasonable. Repeating <code>POST /api/reading-list/items</code> can create duplicates if the first attempt succeeded. One design has the client attach the same unique operation key when retrying, and the server record the key with the saved result so a repeat returns that result instead of adding another item. This is an application-level idempotency mechanism. It needs a consistent way to store the key and the write, including when two attempts arrive at once.</p>
      <p>Bound both the number of retries and the total time spent. Wait longer between successive attempts and add a small random variation, called jitter, so many clients recovering from the same outage do not try again at the same instant. A request rejected because a required field is missing needs corrected input before another attempt.</p>

      <h4>Follow one failed request through the system</h4>
      <p>In the browser’s Network panel, inspect the method, path, status, and timing. If the system adds a request or trace identifier, use it to find the matching load balancer, application, and database activity where available. A fast response with <code>401</code> points toward authentication. A long wait with a slow database query points toward the dependency. An HTTP success can still leave the interface broken if the response shape differs from what the frontend expects.</p>
      <p className={styles.takeaway}><strong>Trace a reading-list click from both sides.</strong> Identify what the client sends, which server verifies it, where the data lives, what the response says, and what each side can know if the response never arrives.</p>
      <p className={styles.source}>Further reading <a href="https://www.rfc-editor.org/rfc/rfc9110.html#name-idempotent-methods">HTTP idempotency</a> · <a href="https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/">Timeouts, retries, and jitter</a></p>
    </section>
  </article>;
}
