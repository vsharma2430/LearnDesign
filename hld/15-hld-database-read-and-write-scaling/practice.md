# Database Read and Write Scaling: Practice Q&A

## 1. When should you add an index?

**Answer:** When a frequently used query filters/sorts selectively and the index reduces total work enough to justify write and storage costs. Use query plans and production-like data; a low-selectivity or unused index can slow writes without helping.

## 2. How do read replicas affect user experience?

**Answer:** They expand read capacity but can lag behind primary writes. Route read-after-write operations to the primary or wait until a replica reaches a required log position. Do not claim strong consistency merely because replication is synchronous in one deployment.

## 3. How do you fix an N+1 query?

**Answer:** Batch related keys, join the data when appropriate, or use a request-scoped data loader. Check result volume and pagination so a fix does not replace many small queries with an enormous join.

## 4. Partitioning versus sharding?

**Answer:** Partitioning divides a dataset into manageable parts and may remain inside one database server. Sharding distributes partitions across independent servers and requires routing, rebalancing, and cross-shard handling. Sharding is a scaling boundary, not just a table layout option.

## 5. How choose a shard key?

**Answer:** Favor keys that distribute write/read load evenly and colocate common queries/transactions. Avoid monotonic or highly skewed keys unless combined with a strategy that handles hotspots. Ensure the key can be derived consistently by the router.

## 6. What is a hot partition?

**Answer:** A partition receiving disproportionate traffic or data, causing resource saturation while other partitions are idle. Detect per-partition skew and mitigate with key redesign, bucketing, splitting, caching, or workload isolation.

## 7. Why use a materialized view?

**Answer:** It precomputes expensive joins/aggregates for repeated reads. It trades refresh work and staleness for low query latency. Define how refresh failures are surfaced and whether consumers can see the view’s as-of time.

## 8. What should connection-pool sizing account for?

**Answer:** Total application instances multiplied by per-instance connections, database limits, query concurrency, and transaction duration. Oversized pools increase contention and queueing; undersized pools may add avoidable waits.
