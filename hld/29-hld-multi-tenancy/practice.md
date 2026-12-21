# Multi-Tenancy: Practice Questions and Answers

## 1. Compare shared tables, separate schemas, and separate databases.

**Answer:** Shared tables are cost-efficient but require strong tenant scoping and shared-resource fairness. Separate schemas improve namespace isolation but increase migration coordination. Separate databases provide stronger resource boundaries but have higher provisioning and fleet-management cost. A hybrid can reserve dedicated resources for large or regulated tenants.

## 2. Where should tenant identity come from?

**Answer:** From a trusted authenticated claim or server-side routing decision, not an untrusted request parameter alone. Propagate it through database access, jobs, events, caches, and audit records.

## 3. How do you prevent cross-tenant cache leaks?

**Answer:** Include tenant and all authorization/representation dimensions in cache keys, enforce access at the origin, and test key collisions. Do not assume a globally unique object ID proves the caller can access it.

## 4. What is the noisy-neighbor problem?

**Answer:** One tenant consumes disproportionate shared CPU, connections, storage, or queue capacity, degrading others. Apply quotas, per-tenant concurrency limits, fair scheduling, and monitor skew.

## 5. What makes tenant deletion difficult?

**Answer:** Data can exist in primary stores, replicas, caches, search indexes, backups, logs, analytics, and derived files. Define deletion scope/timing, legal holds, backup expiry, and auditable completion rather than deleting only the main row.

## 6. Shared or per-tenant encryption keys?

**Answer:** Shared keys simplify operations but have a broader blast radius. Per-tenant keys support stronger separation and tenant-specific revocation but add rotation, recovery, and key lifecycle complexity.

## 7. How do you migrate a large tenant to a dedicated shard?

**Answer:** Define source of truth and routing; perform a consistent backfill, capture concurrent changes, validate counts/checksums, switch reads/writes safely, and retain rollback until the new placement is verified.
