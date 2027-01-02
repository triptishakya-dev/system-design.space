# Page skeleton loading plan

## Approach

1. Add a Next.js loading boundary to every page entry, including explicit boundaries for articles and the standalone load-balancing page.
2. Reuse responsive skeleton components with page-family layouts: home, listing, article, guide, lesson, playground and video gallery. Retain the site navigation and footer.
3. Announce loading to assistive technology, mark placeholder shapes decorative, and respect reduced-motion settings. Do not delay a page solely to show a skeleton.
4. Run lint and production build, verify route coverage, and review responsive layouts. Prefetched or statically rendered pages can appear immediately without showing a fallback.

## Static and named pages

- `/`
- `/academy`
- `/algorithms`
- `/blog`
- `/blog/cache-stampede`
- `/blog/composite-indexes`
- `/blog/idempotency-keys`
- `/blog/raft`
- `/blog/transactional-outbox`
- `/companies`
- `/editorial`
- `/learning-paths`
- `/learning-paths/beginner-to-advanced`
- `/playground`
- `/reels`

## Company guides

- `/companies/google` — Google
- `/companies/amazon` — Amazon
- `/companies/flipkart` — Flipkart
- `/companies/atlassian` — Atlassian
- `/companies/meta` — Meta
- `/companies/uber` — Uber

## Topic pages

- `/topics/introduction-to-system-design` — Introduction to System Design
- `/topics/how-the-internet-works` — How the Internet Works
- `/topics/client-server-architecture` — Client-Server Architecture
- `/topics/application-architecture` — Application Architecture
- `/topics/networking-fundamentals` — Networking Fundamentals
- `/topics/api-fundamentals` — API Fundamentals
- `/topics/database-fundamentals` — Database Fundamentals
- `/topics/data-storage-fundamentals` — Data Storage Fundamentals
- `/topics/performance-fundamentals` — Performance Fundamentals
- `/topics/scalability-fundamentals` — Scalability Fundamentals
- `/topics/reliability-and-availability` — Reliability and Availability
- `/topics/system-design-workflow` — System Design Workflow
- `/topics/dns-architecture` — DNS Architecture
- `/topics/load-balancing` — Load Balancing (standalone page)
- `/topics/reverse-proxies` — Reverse Proxies
- `/topics/caching-fundamentals` — Caching Fundamentals
- `/topics/redis-architecture` — Redis Architecture
- `/topics/cdn-architecture` — CDN Architecture
- `/topics/database-indexing` — Database Indexing
- `/topics/database-replication` — Database Replication
- `/topics/database-partitioning` — Database Partitioning
- `/topics/database-transactions` — Database Transactions
- `/topics/message-queues` — Message Queues
- `/topics/event-driven-architecture` — Event-Driven Architecture
- `/topics/object-storage` — Object Storage
- `/topics/rate-limiting` — Rate Limiting
- `/topics/api-gateways` — API Gateways
- `/topics/object-oriented-programming` — Object-Oriented Programming
- `/topics/solid-principles` — SOLID Principles
- `/topics/uml-diagrams` — UML Diagrams
- `/topics/creational-design-patterns` — Creational Design Patterns
- `/topics/structural-design-patterns` — Structural Design Patterns
- `/topics/behavioral-design-patterns` — Behavioral Design Patterns
- `/topics/dependency-injection` — Dependency Injection
- `/topics/repository-pattern` — Repository Pattern
- `/topics/clean-architecture` — Clean Architecture
- `/topics/domain-driven-design` — Domain-Driven Design
- `/topics/concurrency-fundamentals` — Concurrency Fundamentals
- `/topics/lld-interview-practice` — LLD Interview Practice
- `/topics/hld-fundamentals` — HLD Fundamentals
- `/topics/monolithic-architecture` — Monolithic Architecture
- `/topics/microservices-architecture` — Microservices Architecture
- `/topics/service-communication` — Service Communication
- `/topics/service-discovery` — Service Discovery
- `/topics/api-design-at-scale` — API Design at Scale
- `/topics/database-architecture` — Database Architecture
- `/topics/distributed-caching` — Distributed Caching
- `/topics/data-consistency` — Data Consistency
- `/topics/cap-theorem` — CAP Theorem
- `/topics/distributed-transactions` — Distributed Transactions
- `/topics/eventual-consistency-in-practice` — Eventual Consistency in Practice
- `/topics/distributed-messaging` — Distributed Messaging
- `/topics/fault-tolerance` — Fault Tolerance
- `/topics/high-availability` — High Availability
- `/topics/distributed-systems-fundamentals` — Distributed Systems Fundamentals
- `/topics/distributed-consensus` — Distributed Consensus
- `/topics/distributed-coordination` — Distributed Coordination
- `/topics/distributed-id-generation` — Distributed ID Generation
- `/topics/apache-kafka-architecture` — Apache Kafka Architecture
- `/topics/message-delivery-guarantees` — Message Delivery Guarantees
- `/topics/data-replication-strategies` — Data Replication Strategies
- `/topics/distributed-databases` — Distributed Databases
- `/topics/distributed-transaction-patterns` — Distributed Transaction Patterns
- `/topics/event-sourcing` — Event Sourcing
- `/topics/cqrs-architecture` — CQRS Architecture
- `/topics/distributed-failure-handling` — Distributed Failure Handling
- `/topics/cloud-architecture` — Cloud Architecture
- `/topics/container-architecture` — Container Architecture
- `/topics/kubernetes-architecture` — Kubernetes Architecture
- `/topics/infrastructure-as-code` — Infrastructure as Code
- `/topics/ci-cd-architecture` — CI/CD Architecture
- `/topics/observability` — Observability
- `/topics/monitoring-and-alerting` — Monitoring and Alerting
- `/topics/security-architecture` — Security Architecture
- `/topics/advanced-network-security` — Advanced Network Security
- `/topics/disaster-recovery` — Disaster Recovery
- `/topics/multi-tenant-architecture` — Multi-Tenant Architecture
- `/topics/cost-optimization-and-capacity-planning` — Cost Optimization and Capacity Planning
- `/topics/design-a-url-shortener` — Design a URL Shortener
- `/topics/design-whatsapp` — Design WhatsApp
- `/topics/design-netflix` — Design Netflix
- `/topics/design-youtube` — Design YouTube
- `/topics/design-instagram` — Design Instagram
- `/topics/design-uber` — Design Uber
- `/topics/design-amazon-e-commerce` — Design Amazon E-commerce
- `/topics/design-a-notification-system` — Design a Notification System
- `/topics/design-a-search-engine` — Design a Search Engine
- `/topics/design-google-drive` — Design Google Drive
- `/topics/design-a-payment-gateway` — Design a Payment Gateway
- `/topics/design-real-time-location-tracking` — Design Real-Time Location Tracking
- `/topics/design-a-rate-limiter` — Design a Rate Limiter
- `/topics/design-a-logging-system` — Design a Logging System
- `/topics/design-an-ai-inference-platform` — Design an AI Inference Platform
- `/topics/serverless-architecture` — Serverless Architecture
- `/topics/edge-computing` — Edge Computing
- `/topics/multi-region-systems` — Multi-Region Systems
- `/topics/real-time-systems` — Real-Time Systems
- `/topics/ai-system-architecture` — AI System Architecture
- `/topics/vector-database-architecture` — Vector Database Architecture
- `/topics/agentic-system-architecture` — Agentic System Architecture
- `/topics/gpu-infrastructure` — GPU Infrastructure
- `/topics/large-scale-data-processing` — Large-Scale Data Processing
- `/topics/system-architecture-trade-offs` — System Architecture Trade-offs

The company and topic lists reflect the current source data. Their dynamic route boundaries also cover future valid slugs.
