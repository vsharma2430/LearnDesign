# Caching

Caching stores a reusable copy of data closer to a caller or computation. Its purpose is to reduce latency and load on an authoritative system, not to become an accidental source of truth. A cache is most useful when reads are frequent, values can be reused, and the system has a defined strategy for stale or missing entries.

## 1. Fundamentals and placement

A cache hit avoids the slower origin lookup; a miss fetches from the origin and may populate the cache. A cache is beneficial only when the hit rate and saved work outweigh lookup, memory, network, invalidation, and operational costs. Measure hit rate by key and workload, not just as one global percentage.

Common placements include browser and application-process caches, a shared distributed cache, database buffer pools, and CDNs. Multi-level caching can lower latency, but each level adds another freshness boundary. Define which data may be stale, for how long, and what happens when the cache is unavailable. For critical writes, commit to the source of truth first and treat cache updates as derived work.

```mermaid
flowchart LR
    U[Client] --> L1[Local cache]
    L1 -->|miss| L2[Shared cache]
    L2 -->|miss| DB[(Authoritative store)]
    DB --> L2
    L2 --> L1
```

## 2. Read and write strategies

With **cache-aside**, the application checks the cache, reads the origin on a miss, then populates the cache. It is simple and lazy, but concurrent misses can overload the origin and writes require explicit invalidation or refresh.

With **read-through**, a cache loader fetches on misses. With **write-through**, writes update the cache and origin synchronously; this simplifies reads but adds write latency and requires careful failure handling. **Write-behind** acknowledges after changing the cache and flushes later; it improves write throughput but risks losing acknowledged data unless the write queue is durable. **Write-around** sends writes to the origin and leaves cache population to later reads, avoiding pollution from one-off writes.

| Strategy | Read path | Write path | Typical fit / main risk |
|---|---|---|---|
| Cache-aside | App checks cache, then origin | Origin then invalidate/update | General-purpose; stampedes and stale windows need handling |
| Read-through | Cache loads on miss | Separate | Centralized loading; cache becomes a dependency |
| Write-through | Cache serves reads | Cache and origin synchronously | Read-heavy data needing fresh cache; higher write latency |
| Write-behind | Cache serves reads | Cache now, origin later | Absorb bursts; durability and ordering are harder |
| Write-around | Cache serves reads | Origin only | Avoid one-use cache entries; immediate rereads miss |

## 3. Eviction, invalidation, and consistency

TTL bounds age but does not guarantee immediate freshness. Explicit invalidation is more current but introduces coupling and can fail independently of the write. Use versioned values or an outbox/change stream when invalidation must be retried reliably. Eviction handles memory pressure: LRU approximates recency, LFU favors frequent access, and FIFO is simple but ignores popularity. Real implementations often use approximations to reduce bookkeeping.

Negative caching stores a “not found” result briefly to protect an origin from repeated invalid lookups; keep its TTL short if newly created records must appear quickly. Browser caching uses HTTP validators such as ETag and freshness directives; `no-store`, `no-cache`, and `private` have distinct meanings and should match data sensitivity and revalidation needs.

## 4. Stampedes, warming, and hot keys

A stampede happens when many requests miss or expire together. Use request coalescing/single-flight so one caller loads a key, add TTL jitter, and consider stale-while-revalidate for safe data. Cache warming preloads predictable high-value entries after deploy or failover; warming every key can evict useful data and overload the origin.

A hot key can overload one cache shard even when total capacity is adequate. Options include local near-caches, replication, key salting with read fan-out, or redesigning the access pattern. Each increases invalidation complexity. Distributed caches also require decisions about replication, partitioning, failover, and whether a cache outage should fail open to the origin or shed load.

| Concern | Common approach | Cost to make explicit |
|---|---|---|
| Expiration burst | TTL jitter, coalescing, stale refresh | Some callers see older data |
| Hot key | Replicas, local cache, key splitting | More copies and invalidation work |
| Cold start | Selective warming | Startup traffic and stale preload risk |
| Cache outage | Bypass with origin protection | Increased origin load / degraded responses |

Design cache keys to include every dimension affecting a response (tenant, locale, permissions, version). Never allow sensitive data to cross authorization boundaries through an under-specified key. See [practice.md](./practice.md) and [mock.md](./mock.md).
