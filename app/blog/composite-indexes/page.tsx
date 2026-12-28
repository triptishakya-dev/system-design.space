import { pageMetadata } from "@/lib/seo";
import BlogExercise from '../_components/blog-exercise';
import type { Metadata } from 'next';
import ArticleLayout, { Citation, Code, Flow } from '../_components/article-layout';
export const metadata: Metadata = pageMetadata({title:'PostgreSQL Composite Indexes: Why Column Order Matters',description:'Learn to reason about PostgreSQL composite indexes using three runnable queries and EXPLAIN.',path:"/blog/composite-indexes",type:"article"});
const sources = [
 {title:'PostgreSQL 18: Multicolumn indexes',href:'https://www.postgresql.org/docs/18/indexes-multicolumn.html',note:'Leading columns, range conditions and skip scan.'},
 {title:'PostgreSQL 18: Indexes and ORDER BY',href:'https://www.postgresql.org/docs/18/indexes-ordering.html',note:'B-tree ordering, scan direction and sorting.'},
 {title:'PostgreSQL 18: Using EXPLAIN',href:'https://www.postgresql.org/docs/18/using-explain.html',note:'Reading estimates, actual rows, timing and buffers.'},
 {title:'PostgreSQL 18: Index-only scans',href:'https://www.postgresql.org/docs/18/indexes-index-only-scans.html',note:'Covering indexes and the visibility map.'},
] as const;
const sections = [['model','How a composite B-tree is ordered'],['setup','Build the example'],['latest','Query 1: recent orders for one user'],['range','Query 2: a time range'],['global','Query 3: recent open orders'],['plans','Read the plan'],['covering','Covering indexes and trade-offs'],['checklist','A practical checklist'],['exercise','Interactive journey']] as const;
export default function Page(){return <ArticleLayout path="/blog/composite-indexes" title="Composite indexes: the column order actually matters" category="Databases" intro="Use three PostgreSQL queries to see how equality, ranges and sorting interact with a B-tree index." minutes={16} sections={sections} sources={sources} diagram={<Flow title="A composite key is ordered left to right" steps={['user_id = 41','user_id = 42 → newest first','user_id = 43']}/>} related={[{title:'Database Indexing',href:'/topics/database-indexing'},{title:'The transactional outbox',href:'/blog/transactional-outbox'}]}>
<section id="model" tabIndex={-1}><h2>How a composite B-tree is ordered</h2><p>Imagine a phone book sorted by family name, then given name. An index on <code>(user_id, created_at DESC)</code> groups entries by user and orders each user’s entries by newest timestamp. It is not globally ordered by timestamp across all users. Equality on leading columns followed by a range on the next column usually narrows the scanned portion most effectively. <Citation n={1} sources={sources}/></p><p>PostgreSQL 18 can sometimes use skip scan for conditions on later columns; an index is not automatically unusable when the first column is missing. Whether that strategy is worthwhile depends on data and the planner’s estimates. <Citation n={1} sources={sources}/></p><Flow title="Illustrative index order" steps={['(41, 10:00)','(41, 09:00)','(42, 11:00)','(42, 08:00)']}/></section>
<section id="setup" tabIndex={-1}><h2>Build the example</h2><p>Run this in a disposable PostgreSQL database. It creates 100,000 synthetic rows; the numbers and timing are not production benchmarks. The index is built after loading, then statistics are refreshed.</p><Code label="Create example orders and index">{`CREATE TABLE orders (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id integer NOT NULL,
  status text NOT NULL,
  created_at timestamptz NOT NULL,
  total_cents integer NOT NULL
);
INSERT INTO orders (user_id, status, created_at, total_cents)
SELECT 1 + (n % 1000),
       CASE WHEN n % 4 = 0 THEN 'open' ELSE 'closed' END,
       TIMESTAMPTZ '2026-01-01 00:00:00+00' + n * INTERVAL '1 minute',
       1000 + (n % 5000)
FROM generate_series(1, 100000) AS g(n);
CREATE INDEX orders_user_created_idx ON orders (user_id, created_at DESC);
ANALYZE orders;`}</Code></section>
<section id="latest" tabIndex={-1}><h2>Query 1: recent orders for one user</h2><Code label="Explain latest user orders">{`EXPLAIN (ANALYZE, BUFFERS)
SELECT id, user_id, created_at FROM orders
WHERE user_id = 42
ORDER BY created_at DESC LIMIT 20;`}</Code><p>The leading equality restricts the user; within that group, the index matches the requested order. PostgreSQL can scan the matching range and stop after 20 rows, avoiding a separate sort if that path is chosen. The planner is free to choose a different plan. <Citation n={2} sources={sources}/></p></section>
<section id="range" tabIndex={-1}><h2>Query 2: a time range</h2><Code label="Explain orders in a time range">{`EXPLAIN (ANALYZE, BUFFERS)
SELECT id, created_at FROM orders
WHERE user_id = 42
  AND created_at >= TIMESTAMPTZ '2026-02-01 00:00:00+00'
  AND created_at <  TIMESTAMPTZ '2026-03-01 00:00:00+00'
ORDER BY created_at DESC;`}</Code><p>The leading equality and following timestamp range can bound a contiguous section of the index. The half-open interval includes February 1 and excludes March 1; it avoids guessing the precision of the final instant. Inspect the actual plan rather than assuming a particular node.</p></section>
<section id="global" tabIndex={-1}><h2>Query 3: recent open orders across users</h2><Code label="Explain global open orders">{`EXPLAIN (ANALYZE, BUFFERS)
SELECT id, user_id, created_at FROM orders
WHERE status = 'open'
ORDER BY created_at DESC LIMIT 20;`}</Code><p>The user-first index does not group rows by status or provide global timestamp order. If this query is common, test a separate index and repeat the same EXPLAIN:</p><Code label="Candidate index for open orders">{`CREATE INDEX orders_status_created_idx ON orders (status, created_at DESC);
ANALYZE orders;`}</Code><p>That candidate groups status first, then provides timestamp order within the selected status. A sequential scan plus sort may still be cheaper for other data distributions or queries. An index for every possible query is not free.</p></section>
<section id="plans" tabIndex={-1}><h2>Read the plan, not a promise</h2><Flow title="A useful plan-reading sequence" steps={['Find scan and index condition','Compare estimated and actual rows','Check sort and heap visits','Compare buffers and latency']}/><h3>Worked comparison</h3><p>On one PostgreSQL 18 run of the synthetic dataset, query 1 used an index scan and stopped at 20 rows. Query 2 used a bitmap index scan and a separate sort for 40 rows. Before the status index, query 3 used a sequential scan and top-N sort. These observations illustrate why a matching index does not guarantee the same plan for every query; your timings and node choices can differ.</p><p>The synthetic status is correlated with user ID: for example, user 42 has only closed rows. Real workloads can have similar correlations, which can make independent column estimates misleading. Use representative distributions and investigate multi-column statistics when estimates are consistently wrong.</p><p>Compare estimated and actual rows at each node, the index condition versus any residual filter, a separate Sort node, loops, execution time and shared buffer hits/reads. Large estimate errors can justify investigating statistics and data skew. Compare with the same data and settings; a cached run and a cold run are different experiments. <Citation n={3} sources={sources}/></p><p><code>EXPLAIN ANALYZE</code> executes the statement. These examples are SELECTs; take special care with statements that modify data. Exact plans and timings vary with PostgreSQL version, dataset and configuration.</p></section>
<section id="covering" tabIndex={-1}><h2>Covering indexes and trade-offs</h2><p>An index can include payload columns, for example <code>CREATE INDEX ON orders (user_id, created_at DESC) INCLUDE (total_cents)</code>. This can make an index-only scan possible when every required column is present. PostgreSQL may still visit the heap to check MVCC visibility; look at heap fetches in the plan. Including <code>total_cents</code> does not cover <code>id</code> unless it too is included. <Citation n={4} sources={sources}/></p><p>Extra indexes cost storage, cache space and write maintenance. Large included columns increase that cost. Test representative reads and writes before keeping both indexes, and remove redundant ones only after checking real workloads and constraints.</p></section>
<section id="checklist" tabIndex={-1}><h2>A practical checklist</h2><ul><li>List equality filters, range filters, requested ordering and projected columns for each high-value query.</li><li>Choose candidate column order based on the workload, not a universal selectivity rule.</li><li>Load representative data, refresh statistics, and compare plans, actual rows, buffers and latency.</li><li>Measure write cost and revisit the design as the workload changes.</li></ul></section>
<BlogExercise topic="indexes"/>
</ArticleLayout>}
