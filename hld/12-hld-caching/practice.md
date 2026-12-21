# Caching: Practice Questions and Answers

## 1. When is a cache likely to help?

**Answer:** It helps when the same values are read repeatedly, origin work is costly, and the data can tolerate a defined freshness window. Estimate hit ratio, avoided origin cost, memory footprint, and invalidation burden. A low hit ratio or rapidly changing key space may make caching a net cost.

## 2. Compare cache-aside and write-through.

**Answer:** Cache-aside lets the application populate entries on reads and explicitly invalidates or refreshes after writes. It is simple but has cold-miss stampedes and stale windows. Write-through updates the cache and origin synchronously, improving post-write cache freshness but adding latency and a failure coordination decision. Neither is automatically transactionally consistent with the database.

## 3. How would you prevent a cache stampede after a popular key expires?

**Answer:** Coalesce concurrent loads for that key, add randomized TTL jitter to avoid synchronized expiry, and allow stale-while-revalidate when product correctness permits. Set origin concurrency limits and monitor miss rates. Do not have every process independently refresh the same key.

## 4. A cache entry for a deleted user remains available. How can this happen, and what is the fix?

**Answer:** The database deletion and cache invalidation may not be atomic; an invalidation can be lost or an old in-flight read can repopulate the entry. Use versioned entries, durable invalidation via an outbox/change stream, short TTLs as a bound, and ensure the loader cannot overwrite a newer tombstone/version.

## 5. How do you handle hot keys?

**Answer:** Confirm whether the hot key overloads one node or the origin. Candidate mitigations are local near-cache, replicated reads, request coalescing, or splitting a counter/key into buckets and aggregating. Each adds stale reads, fan-out, or write merge cost; key salting is not appropriate for arbitrary reads without a way to combine values.

## 6. What is negative caching, and where should it be used cautiously?

**Answer:** It briefly caches absence to suppress repeated lookups for nonexistent keys. Keep the TTL short where an entity may be created moments later, and invalidate on creation. Be careful not to turn authorization-dependent “not found” responses into cross-user cache leaks.

## 7. What do HTTP cache directives protect?

**Answer:** `no-store` says not to store a response; `no-cache` allows storage but requires revalidation before reuse; `private` restricts shared-cache storage to a private cache. Choose directives based on sensitivity and freshness, and use validators such as ETag to avoid retransmitting unchanged bodies.

## 8. Why can a multi-level cache return stale data after invalidation?

**Answer:** Each level may have independent TTL and invalidation propagation. Define version/freshness semantics across levels, invalidate or publish version changes reliably, and decide whether stale values can be served during refresh. Include all representation dimensions—tenant, locale, permission, and version—in keys.
