# Multi-Tenancy

Multi-tenancy lets one product serve multiple customer organizations while balancing isolation, cost, and operational efficiency. A tenant boundary affects identity, storage, caches, quotas, encryption, observability, backups, and deletion—not only a `tenant_id` column.

## 1. Data models and isolation

Three common models are shared tables with tenant keys, separate schemas/databases per tenant, and a hybrid where large or regulated tenants receive dedicated resources. Shared storage is cost-efficient but requires strict row-level authorization and careful indexing. Dedicated storage improves isolation and customization but increases provisioning, migration, and fleet-management work.

Tenant identity must be derived from authenticated claims or trusted routing, not accepted blindly from request input. Propagate tenant context through jobs, events, traces, and database access. Enforce tenant scoping at multiple layers and test for cross-tenant access. Caches, object paths, search indexes, and idempotency keys must include the tenant dimension where relevant.

| Model | Isolation | Operational cost | Typical fit |
|---|---|---|---|
| Shared tables/database | Logical row isolation | Lowest per-tenant overhead | Many small tenants |
| Schema per tenant | Namespace isolation | Moderate migration/tooling burden | Moderate tenant count, varied schema needs |
| Database/account per tenant | Stronger resource boundary | Highest provisioning and fleet cost | Regulated or large tenants |
| Hybrid/cells | Tiered isolation | Placement and migration complexity | Broad tenant size/criticality range |

## 2. Fairness, security, and lifecycle

Noisy neighbors consume shared CPU, storage, connections, or queue capacity. Enforce quotas and rate limits by tenant and operation, reserve capacity for critical work, and monitor skew. Per-tenant limits should be configurable but not allow unlimited bursts to starve others. Tenant-aware sharding can isolate large tenants, but migration needs dual-read/write planning and verifiable cutover.

Tenant configuration should be versioned and validated. Encryption may use shared keys or tenant-specific keys; per-tenant keys improve revocation/isolation but complicate rotation and recovery. Provisioning needs idempotent workflows, retries, and cleanup. Export/deletion must cover primary data, replicas, caches, search indexes, backups (subject to policy), analytics, and derived artifacts. Document deletion guarantees and timelines.

```mermaid
flowchart TD
    R[Authenticated request] --> T[Resolve tenant context]
    T --> P[Policy and quota checks]
    P --> A[Application/data access]
    A --> D[(Tenant-scoped storage)]
    A --> C[Tenant-scoped cache]
    A --> O[Audit and tenant metrics]
```

## 3. Operations and observability

Provisioning and migration should be resumable and idempotent. Tenant-level monitoring helps explain usage and detect isolation failures, but avoid unbounded metric labels; aggregate or sample carefully. Support tenant export and deletion with auditable job status and access controls.

| Concern | Shared model | Dedicated model |
|---|---|---|
| Cost efficiency | High | Lower |
| Blast radius | Potentially broader | More isolated, not zero |
| Noisy-neighbor control | Quotas and workload isolation needed | More capacity control |
| Schema rollout | One coordinated migration | Fleet rollout and drift management |
| Tenant-specific deletion | Filtered purge is complex | Simpler boundary, still includes backups/derived data |

See [practice.md](./practice.md) and [mock.md](./mock.md) for isolation and noisy-neighbor scenarios.
