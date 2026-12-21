# Multi-Tenancy: Real-World Interview Q&A

## Scenario: Design tenancy for a SaaS analytics platform

**Interviewer:** Thousands of small customers and a handful of very large customers use the platform. How do you isolate data and capacity?

**Candidate:** I would use a hybrid model. Most small tenants can share partitioned tables with mandatory tenant keys and row-level authorization; large tenants may receive dedicated databases or cells when their workload or compliance needs justify it. Tenant context comes from authenticated identity and is propagated to every storage/cache/event call.

We enforce per-tenant quotas, rate limits, and fair queue scheduling. Large tenants can be migrated by an idempotent workflow with backfill, change capture, validation, and controlled routing. Encryption and residency requirements may vary by tenant tier. I would monitor per-tenant usage without unbounded metric labels and alert on isolation violations.

**Interviewer:** A support engineer needs to inspect one customer’s data.

**Candidate:** Use time-limited, approved, audited support access with tenant scope and least privilege. Mask sensitive fields by default and record actor, reason, resource, and outcome in tamper-resistant audit logs.

## Scenario: One tenant starves the shared export queue

**Interviewer:** A large customer launches many exports and delays every other tenant.

**Candidate:** Apply per-tenant concurrency and token-bucket quotas plus fair scheduling. Separate priority classes for interactive and bulk jobs. For tenants with sustained demand, offer dedicated capacity or scheduled windows. Track queue age and throughput by tenant, but keep labels bounded through aggregation/top-tenant reporting.

## Scenario: Customer requests complete data deletion

**Interviewer:** They want all data removed immediately.

**Candidate:** Clarify legal retention and backup guarantees. Start an audited deletion workflow covering primary records, replicas, caches, search, object storage, analytics projections, and downstream processors. Invalidate access quickly and ensure data is not reintroduced by delayed events. For immutable backups, state the retention/expiry policy and ensure restored backups replay deletion tombstones before serving traffic.
