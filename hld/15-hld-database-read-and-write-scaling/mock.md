# Database Read and Write Scaling: Real-World Interview Q&A

## Scenario: Scale a read-heavy product catalog

**Interviewer:** Product reads are growing 10x. Writes are modest. How do you respond?

**Candidate:** I would first inspect query plans, indexes, cacheability, and p95/p99 database load. I would add or tune selective indexes before changing topology, and cache stable fields with explicit invalidation/TTL. Read replicas can isolate read load, but the API must tolerate lag; requests immediately following edits can route to primary or carry a consistency token.

For repeated aggregates, a materialized view may be appropriate with a stated refresh delay. I would separate search queries into a derived search index rather than forcing relational full-text queries beyond their fit. Metrics should include replica lag, cache staleness, query rows scanned, connection waits, and per-shard load.

## Scenario: A single tenant causes a hot partition

**Interviewer:** Hash sharding by tenant ID keeps one large tenant on a single shard. The shard is saturated.

**Candidate:** The existing key makes that tenant a hotspot by design. I would assess whether the tenant can be split by a sub-key such as date or entity ID while preserving common access patterns. A dedicated shard/cell for that tenant may be an operationally simple short-term action. Migration must be online and verifiable, with routing changes and backfill progress tracked.

I would avoid a cross-shard transaction requirement if possible, and explain how tenant-wide queries aggregate. For reads, caching can help but will not resolve write contention. Alert on skew, not only cluster-wide utilization.

## Scenario: Global users need read-after-write behavior

**Interviewer:** Users write in one region and may immediately read in another.

**Candidate:** I would clarify whether global strong read-after-write is required or only within a session. Strong global behavior requires coordination and can add latency or reduce availability during partition. A practical session guarantee can carry a commit token and route/ wait until a replica has applied it. If temporary stale reads are acceptable, return freshness metadata and make that explicit. I would compare latency and failure behavior before selecting multi-region write replication.
