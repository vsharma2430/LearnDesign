# Architectural Patterns

## Chapter orientation

> **The design question:** Which organizational and deployment boundaries simplify change without adding unnecessary distributed coordination?

An architecture pattern is a vocabulary for trade-offs, not a deployment checklist. Start with cohesive responsibilities and a clear dependency direction; split deployment units only when ownership, scaling, or release needs justify the operational cost.

### Chapter map

1. **Application and deployment structures** — Compare layered, monolithic, and independently deployed units.
2. **Flow, events, and domain boundaries** — Choose how responsibilities communicate and where models belong.
3. **Operational principles** — Make deployment and runtime behavior repeatable.

An architectural pattern is a reusable way to organize responsibilities and dependencies. It is not a recipe to apply by name: select the simplest pattern that meets the system’s deployment, scaling, team, and consistency needs.

## 1. Application and deployment structures

Client-server separates user interfaces from authoritative server behavior. A layered architecture divides presentation, application, domain, and persistence responsibilities; it is easy to understand, but strict layers can add indirection. A monolith deploys one application unit, making local calls and transactions simple; a modular monolith keeps internal boundaries explicit without distributed operations. Microservices deploy independently around business capabilities, but add network failure, observability, and data ownership challenges.

Serverless/FaaS runs event-triggered functions with managed scaling and little server administration. It works well for bursty, bounded tasks, but cold starts, execution limits, vendor coupling, and distributed tracing need attention. Peer-to-peer distributes roles among peers and may reduce central bottlenecks, while membership, trust, and NAT traversal become harder. Space-based architecture partitions processing and in-memory state into units to reduce database bottlenecks, at the cost of replication and consistency complexity.

| Pattern | Strength | Cost / when to avoid |
|---|---|---|
| Monolith | Simple calls, transactions, deployment | Large codebase coupling if boundaries are weak |
| Modular monolith | Clear modules with one deployable unit | Independent release/scale is limited |
| Microservices | Independent ownership and deployment | Distributed operations and platform overhead |
| Serverless | Managed scaling for event-driven work | Runtime limits, cold starts, provider coupling |
| Peer-to-peer | Distributed participation | Trust, discovery, consistency, and network complexity |
| Space-based | Partition-local processing/state | Cross-unit consistency and data duplication |

## 2. Flow, events, and domain boundaries

Event-driven architecture communicates through events and decouples producers from consumers. It improves independent processing and buffering, but introduces eventual consistency, replay, schema evolution, and duplicate delivery. CQRS separates command handling from query models when read and write needs differ; it is not automatically event sourcing. Event sourcing stores the sequence of domain events as the source of truth, enabling replay and audit but requiring event versioning, projections, and careful handling of sensitive-data deletion.

Pipe-and-filter composes transformations where each stage processes a stream and passes results onward. It suits ETL and media pipelines; backpressure, retries, and poison records must be defined. Master-worker (leader-worker) distributes independent tasks from a coordinator; task claiming, retries, and coordinator failure need explicit semantics. Cell-based architecture isolates groups of tenants or traffic into small fault-containment cells, reducing blast radius but requiring placement and cross-cell operations.

Hexagonal (ports-and-adapters) architecture keeps domain logic independent of external frameworks by defining ports and implementing adapters. Plugin architecture loads optional implementations behind stable interfaces; version compatibility and isolation matter. Edge computing moves compute closer to users/devices to reduce latency or bandwidth, with constraints around data freshness, offline operation, and centralized policy.

```mermaid
flowchart LR
    C[Client / adapter] --> P[Input port]
    P --> D[Domain core]
    D --> O[Output port]
    O --> A[Database / queue / external adapter]
```

## 3. Operational principles

The Twelve-Factor App is a set of deployment-oriented principles: configuration via environment, disposable processes, backing services treated as attached resources, logs as event streams, and parity between development and production are examples. Apply principles to improve portability and repeatability; do not treat them as a substitute for security, resilience, or domain architecture.

| Pattern family | Representative approaches | Primary decision |
|---|---|---|
| Structure | Layered, hexagonal, modular monolith | Where dependencies and boundaries belong |
| Deployment | Monolith, microservices, serverless, cells | How units are deployed and isolated |
| Data/change flow | Event-driven, CQRS, event sourcing | How writes, projections, and replay work |
| Work execution | Pipe-and-filter, master-worker | How stages or jobs are distributed |
| Location | Edge, P2P, space-based | Where state and computation live |

Begin with domain boundaries and quality goals, then revisit the pattern when team scale, deployment needs, or measured bottlenecks demand it. See [practice.md](./practice.md) and [mock.md](./mock.md).

## Worked example: A small product adds a second team and an event pipeline

A modular monolith can preserve order and billing boundaries while teams learn the domain and deploy one application. If billing later needs independent release or scale, it can become a service behind an explicit interface. Starting with two services immediately would also require network timeouts, deployment coordination, and separate data ownership.

| Starting point | Benefit | Cost |
|---|---|---|
| Modular monolith | Local calls and transactions with clear internal boundaries. | One deployment and shared runtime. |
| Microservices | Independent ownership and deployment. | Network failure, observability, and cross-service workflow work. |

---

## Chapter check

Before moving on, answer these questions without relying on the wording of the lesson:

1. How is a bounded module different from an independently deployed service?
2. Why is event-driven architecture eventually consistent in common designs?
3. Which measured organizational or workload change would justify a new deployment boundary?

Patterns pay for themselves when they address a demonstrated boundary or quality goal; otherwise they add machinery. Use [practice exercises](./practice.md) and [interview scenarios](./mock.md) to justify the simplest fit.
