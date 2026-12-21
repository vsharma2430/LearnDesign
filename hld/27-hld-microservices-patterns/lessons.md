# Microservices Patterns

## Chapter orientation

> **The design question:** Which capabilities deserve independent service ownership, and how can a legacy boundary be moved without losing control of data?

A service boundary creates autonomy only when code, deployment, and data ownership align. Every boundary also creates a network contract, timeout, retry, and operational dependency. Decompose around cohesive business capability rather than technical nouns.

### Chapter map

1. **Routing, discovery, and edge patterns** — Route traffic and client-specific composition without hiding domain ownership.
2. **Resilience and migration** — Isolate failure and move legacy capability through a reversible boundary.
3. **Decomposition, data ownership, and testing** — Keep service data private and verify contracts across deployments.

Microservices split a system into independently deployable services, usually aligned to business capabilities and data ownership. The benefit is autonomy; the cost is that local method calls become network calls with partial failure, latency, versioning, and operational overhead. Use them when independent change/scale or organizational boundaries justify that cost.

## 1. Routing, discovery, and edge patterns

Service discovery maps a logical service name to healthy instances through DNS, a registry, or a platform control plane. Health should reflect readiness, and clients need bounded retries and stale endpoint handling. An API gateway centralizes ingress concerns such as routing, authentication, rate limiting, and protocol translation; it should not become a dumping ground for domain logic.

Backend-for-Frontend (BFF) provides a tailored API for a specific client experience, reducing client orchestration at the cost of duplicated presentation logic. Sidecar and ambassador patterns place cross-cutting behavior beside a service: a sidecar shares lifecycle/network namespace; an ambassador proxies outbound connections. A service mesh automates service-to-service identity, policy, and telemetry, but adds a control/data plane that teams must operate and debug.

## 2. Resilience and migration

Circuit breakers stop repeated calls to a failing dependency, then permit controlled probes for recovery. Bulkheads isolate thread pools, queues, or concurrency limits so one workload cannot consume all capacity. Graceful degradation returns a reduced but useful result when optional dependencies fail; clearly distinguish stale, partial, and authoritative data.

The Strangler Fig pattern incrementally routes capabilities from a legacy system to new services. Use an explicit routing boundary, compare behavior, and plan rollback and data ownership; dual writes require reconciliation and are risky. Distributed configuration should be versioned, validated, access-controlled, and rolled out with change history. Configuration management separates environment-specific values from code while secrets remain in a dedicated secret system.

```mermaid
flowchart LR
    C[Client] --> G[Gateway / BFF]
    G --> A[Service A]
    G --> B[Service B]
    A --> SA[Sidecar / mesh]
    B --> SB[Sidecar / mesh]
    A --> DA[(Service A data)]
    B --> DB[(Service B data)]
    L[Legacy system] -. strangler routing .-> G
```

## 3. Decomposition, data ownership, and testing

Decompose by cohesive business capability and transaction boundary, not by technical noun alone. Database-per-service means each service owns its schema and exposes behavior through APIs/events; it avoids shared-schema coupling but makes cross-service queries and transactions harder. Build read projections or APIs for consumers rather than granting direct table access.

Testing should progress from unit and contract tests to integration and a small set of end-to-end flows. Consumer-driven contracts catch incompatible API changes; production-like environments and fault tests reveal networking, configuration, and timeout problems. Test service discovery, retries, duplicate events, and degraded dependencies.

| Pattern | Benefit | Main risk |
|---|---|---|
| API gateway | Consistent ingress policy | Central bottleneck or domain logic accumulation |
| BFF | Client-tailored responses | Duplicated logic across clients |
| Sidecar/mesh | Shared transport policy/telemetry | More moving parts and opaque failure paths |
| Circuit breaker/bulkhead | Failure isolation | Mis-tuned thresholds or hidden persistent failures |
| Database per service | Independent ownership | Cross-service query/workflow complexity |
| Strangler migration | Incremental replacement | Dual-run consistency and routing gaps |

See [practice.md](./practice.md) and [mock.md](./mock.md) for decomposition and migration exercises.

## Worked example: Move invoice reads out of a legacy application

A strangler migration first routes a narrow invoice-read path through a new service while the legacy system remains authoritative. Compare responses and monitor errors before shifting more traffic. Avoid uncontrolled dual writes; if both systems must be updated temporarily, make reconciliation and rollback explicit.

| Migration step | Safer move | Risk to make visible |
|---|---|---|
| Route a read path | Shadow or compare before switching callers. | Different systems may disagree. |
| Move writes | Assign one authoritative writer and reconcile. | Dual-write gaps and rollback complexity. |

---

## Chapter check

Before moving on, answer these questions without relying on the wording of the lesson:

1. Why does database-per-service make cross-service reporting harder?
2. How do a circuit breaker and a bulkhead protect different resources?
3. What must a strangler migration define before moving writes?

Independence requires ownership and a migration plan, not just another process. Use [practice exercises](./practice.md) and [interview scenarios](./mock.md) to practice decomposition and rollback.
