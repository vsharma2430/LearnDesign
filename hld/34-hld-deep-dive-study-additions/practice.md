# Deep-Dive Study Additions: Practice Questions and Answers

## 1. Design a URL shortener. What decisions matter first?

**Answer:** Clarify redirects, creation, custom aliases, expiry, analytics, abuse, and scale. Define a unique code strategy, mapping store, cache behavior, rate limits, and asynchronous analytics. Keep redirect availability distinct from analytics freshness.

## 2. How do you design notifications that may be retried?

**Answer:** Give each logical notification a stable ID, persist it before acknowledging, enqueue durably, and make workers idempotent. Use provider-aware rate limits, bounded retries, dead-letter/manual recovery, and distinguish accepted, sent, delivered, and read.

## 3. How do you scale a read-heavy feed?

**Answer:** Cache pages, use a denormalized read model and cursor pagination, and select fan-out-on-write/read or a hybrid based on follower skew. Keep source posts authoritative, process feed updates asynchronously, and define freshness and deletion propagation.

## 4. When choose SQL versus NoSQL?

**Answer:** Compare invariants/transactions, query flexibility, access pattern predictability, data shape, throughput, consistency, operational skill, and cost. SQL is often a sensible transactional default; NoSQL fits specific high-scale key/query patterns but transfers more modeling responsibility to the application.

## 5. How do you address a hot database key?

**Answer:** Identify whether skew is read or write pressure. Cache or replicate reads; for writes, bucket/split keys or change partition ownership if semantics permit. Rebalance, isolate tenants, and account for aggregation/reconciliation when splitting state.

## 6. What is the purpose of an outbox?

**Answer:** Atomically commit domain state and an event record in one local database transaction, then publish asynchronously. It prevents the dual-write gap but requires idempotent relay/consumers.

## 7. How do you make a design recoverable?

**Answer:** Define durable source of truth, backup/replication boundaries, idempotent recovery steps, RTO/RPO, replay strategy, and observable runbooks. Test restore/failover and data correctness.

## 8. How do you communicate a trade-off?

**Answer:** State requirement and assumption, compare alternatives, name the chosen benefit and cost, explain degraded behavior, and give a metric or change in workload that would cause reconsideration.
