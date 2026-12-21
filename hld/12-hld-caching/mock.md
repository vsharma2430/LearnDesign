# Caching: Real-World Interview Q&A

## Scenario: Design caching for a global product catalog

**Interviewer:** Product details are read heavily worldwide, while prices and availability can change frequently. How would you design the cache?

**Candidate:** I would split relatively stable catalog content from volatile price and inventory data. Static images and versioned product descriptions can use long-lived CDN caching with immutable URLs. The API can use a shared cache for product data and a shorter freshness policy for price/availability. Cache keys include product ID, locale, and any visibility/tenant dimension.

For updates, the database remains authoritative. A transaction writes the change and an outbox event; invalidation consumers publish versioned invalidations to cache regions. If invalidation is delayed, TTL bounds staleness. For requests that require current inventory at checkout, I would read the authoritative reservation path rather than trusting a cached count. I would measure hit rate and staleness by data class, origin QPS, cache evictions, and invalidation lag.

**Interviewer:** What happens during a regional cache outage?

**Candidate:** Do not blindly send every request to the database. Use request coalescing, origin concurrency budgets, stale serving for safe catalog fields, and load shedding or degraded responses for optional data. Critical purchase validation stays on its authoritative path.

## Scenario: A trending item overwhelms one cache shard

**Interviewer:** The cache fleet is healthy overall, but one product key causes timeouts. What do you change?

**Candidate:** First confirm skew at the key and shard level. For read-only values, replicate the hot entry across cache nodes or use a short-lived local cache to spread reads. Coalesce refreshes so a miss does not hit the database repeatedly. If the key is a mutable counter, split it into buckets and aggregate on reads only if approximate or slightly delayed results are acceptable. I would not use simple salting for an object read unless the client can select among equivalent copies.

I would roll out the change gradually and compare per-key latency, cache CPU/network, origin load, and stale-read rate. The fix must include invalidation across copies.

## Scenario: Protect an origin during a synchronized expiry

**Interviewer:** A cache flush or deploy makes most entries expire together. What safeguards matter?

**Candidate:** Add TTL jitter and controlled warming for high-value entries, but avoid preloading the entire keyspace. Apply per-key single-flight and a global origin load limit. Serve a stale value while one worker refreshes it when the data contract allows. If stale data is unsafe, fail explicitly or shed optional requests rather than returning misleading values. Treat the event as an incident trigger and track miss rate, queue depth, and database saturation.
