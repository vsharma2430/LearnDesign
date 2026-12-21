# Deep-Dive Study Additions

## Chapter orientation

> **The design question:** How do you carry a design from stated requirements through reliability, security, operations, and a credible evolution path?

Use this chapter as a final design review: trace one user journey end to end, identify the guarantees at each boundary, then ask what fails and how operators know. Prefer explicit assumptions and migration triggers over adding a pattern because it is familiar.

### Chapter map

1. **Start from contracts and workload** — Make scope, volume, freshness, and correctness measurable.
2. **Reliability, security, and operability** — Test partial failure, access boundaries, and diagnostic signals.
3. **Evolving a design** — Keep a path from the simple baseline to later scale.

This module connects recurring HLD decisions that appear across product designs. Use it as a framework for making constraints explicit, tracing a request through a system, and checking what changes when scale or failure assumptions change.

## 1. Start from contracts and workload

For each design, separate functional requirements (what users can do) from non-functional requirements (latency, availability, durability, freshness, privacy, and cost). Specify the meaning of “accepted,” “delivered,” and “consistent.” Estimate average and peak requests, data retained, payload size, and read/write mix. State which numbers are assumptions and which come from product requirements.

Choose storage and partitioning from access patterns and invariants. A relational database is often a strong default for transactional relationships; a key-value/document/wide-column model can suit predictable, high-throughput access patterns. Search engines and caches are usually derived systems; retain a source of truth and a rebuild path. Sharding scales capacity but makes cross-shard operations more expensive. Multi-region writes require an explicit conflict and ownership strategy.

| Decision | Options to compare | Ask before choosing |
|---|---|---|
| Service boundaries | Modular monolith, services, serverless | Do teams or workloads need independent deployment/scale? |
| Storage | Relational, document, key-value, search index | What are the invariants and dominant queries? |
| Read performance | Index, cache, replica, materialized view | What freshness is acceptable and where is the bottleneck? |
| Async work | Queue, event log, direct synchronous call | Must work survive retries, bursts, and consumer outages? |
| Consistency | Strong, session, eventual | Which user-visible invariant must hold immediately? |
| Availability | Single-region, multi-AZ, multi-region | What are measured RTO/RPO and failure domains? |

## 2. Reliability, security, and operability

Treat timeouts, retries, duplicates, partial failures, hot keys, and overload as normal operating conditions. Bound retries, use idempotency for mutations, isolate dependencies, and define durable queues and dead-letter recovery. Replication improves availability but can copy corruption; back up independently and test restore. Use an outbox or equivalent to close database/event dual-write gaps.

Secure every boundary: authenticate identities, authorize resources and tenants, protect secrets, encrypt transport/storage, and audit sensitive actions. Threat-model entry points and abuse cases. Instrument the user journey with logs, metrics, traces, SLOs, and runbooks. Observe tail latency, saturation, queue age, stale data, and recovery time—not only request averages.

```mermaid
flowchart LR
    C[Client] --> E[Edge: auth, rate limits]
    E --> A[Application services]
    A --> DB[(Source of truth)]
    A --> Q[Durable event/queue]
    Q --> W[Workers and projections]
    W --> X[(Cache / search / analytics)]
    A --> O[Logs, metrics, traces, alerts]
    W --> O
```

## 3. Evolving a design

Prefer the simplest architecture that meets current requirements and leaves a credible evolution path. Scale vertically or optimize a query before sharding; introduce services when ownership/deployment boundaries justify network costs. Use queues to smooth bursts, not to hide unbounded overload. Degrade optional features while preserving the system’s critical invariants.

Compare frameworks by the problem they solve rather than treating labels as equivalents:

| Framework/pattern | Primary concern | Distinguishing trade-off |
|---|---|---|
| CQRS | Separate command and query models | Projection lag and duplicated representations |
| Event sourcing | Event history as source of truth | Replay/versioning and deletion complexity |
| Saga | Multi-step business workflow | Compensation is not atomic rollback |
| Circuit breaker | Stop calls to failing dependencies | Tuning and half-open recovery behavior |
| Multi-AZ vs multi-region | Failure-domain coverage | Regional complexity, latency, and cost |
| Batch vs stream | Processing freshness | Simplicity/replay versus continuous state/recovery |

For every major decision, record the assumption, failure mode, operational signal, and migration trigger. See [practice.md](./practice.md) and [mock.md](./mock.md) for exercises and interview cases.

## Worked example: Design an order-status dashboard end to end

The order service remains authoritative for status changes, while an event-fed projection can serve a fast dashboard. The design must say how projection lag appears, how missed events are replayed, and how access is scoped to the customer. If measured freshness or volume later exceeds the baseline, the scaling change should preserve those contracts.

| Review lens | Question | Evidence |
|---|---|---|
| Correctness | Which component owns the state transition? | Idempotent write and recovery path. |
| Operability | How will lag or failure be noticed? | SLO, queue-age signal, and replay procedure. |
| Evolution | What measurement would justify a change? | A stated capacity or freshness threshold. |

---

## Chapter check

Before moving on, answer these questions without relying on the wording of the lesson:

1. Which requirement determines whether a dashboard reads authoritative state or a projection?
2. What protects the event-to-projection path from missed or duplicate work?
3. What measurement would justify changing the baseline architecture?

A complete HLD explains guarantees, costs, failure behavior, and the evidence that would cause the design to evolve. Use [practice exercises](./practice.md) and [interview scenarios](./mock.md) for a final end-to-end review.
