# System Design Trade-offs

## Chapter orientation

> **The design question:** Given a workload and user-visible goal, which architecture meets the requirement with the smallest acceptable cost and risk?

A useful trade-off is conditional: “For this workload and SLO, choose this approach; accept this cost; revisit when this signal changes.” Avoid ranking patterns in the abstract. The same cache, replica, queue, or region can improve one objective and weaken another.

### Chapter map

1. **Scaling, concurrency, and state** — Compare capacity gains with distribution and recovery work.
2. **Communication and consistency** — Choose the interaction and freshness contract per operation.
3. **Latency, cost, and capacity** — Include tail behavior, operating cost, and headroom in the decision.

Every architecture optimizes a set of constraints and accepts costs elsewhere. A useful trade-off explanation names the workload, the measurable goal, the alternative, and the condition under which the choice should be revisited.

## 1. Scaling, concurrency, and state

Vertical scaling adds resources to one machine; it is operationally simple up to hardware and failure-domain limits. Horizontal scaling adds instances and capacity but requires partitioning, routing, coordination, and more failure handling. Concurrency means multiple tasks make progress in overlapping time; parallelism means work executes simultaneously on multiple cores or machines. A concurrent design can still be single-core, and parallel work may require coordination.

Stateless services are easier to replicate and replace because requests can move among instances. Stateful services may reduce external lookups or support long-lived sessions, but require state placement, recovery, and rebalancing. A common compromise stores durable state externally and keeps only bounded ephemeral state in service instances.

## 2. Communication and consistency

Long polling uses repeated HTTP requests held open until data or timeout; WebSockets provide a persistent bidirectional channel. Polling is simpler when update frequency is low; WebSockets suit frequent two-way updates but require connection lifecycle and backpressure management. Push sends updates when changes occur, reducing polling delay but increasing fan-out and delivery complexity. Pull gives consumers control and can be resilient to bursts, but introduces polling delay and repeated reads.

Strong consistency makes successful reads reflect a defined ordering of writes; eventual consistency allows replicas to converge after updates stop. Choose consistency per operation, not for the whole application. User profile reads may tolerate staleness while payments or inventory reservations may not.

| Choice | Favors | Costs / operational implications |
|---|---|---|
| Vertical vs horizontal scale | Simplicity vs aggregate capacity | Hardware ceiling vs distributed coordination |
| Stateless vs stateful | Easy replacement vs local state efficiency | External state dependency vs recovery complexity |
| Pull vs push | Consumer control vs low-latency notification | Polling overhead vs fan-out/backpressure |
| Long polling vs WebSocket | HTTP simplicity vs persistent bidirectional flow | Request churn vs connection operations |
| Strong vs eventual consistency | Fresh ordered reads vs availability/latency | Coordination/abort cost vs stale/conflicting reads |

## 3. Latency, cost, and capacity

Latency and consistency can conflict when a response waits for remote quorum or cross-region coordination. Model a request’s critical path: a fast cache miss can still be dominated by a serial remote call. Tail latency matters because a fan-out request often waits on its slowest dependency.

Performance is not free: replicas, reserved capacity, local caches, and extra regions increase cost and complexity. Compare cost per useful operation and include egress, storage, operations, and failure recovery. Load shedding and graceful degradation may preserve critical paths during overload better than indiscriminate scaling.

```mermaid
flowchart TD
    R[Requirement and workload] --> G[Choose goal: latency, consistency, cost, availability]
    G --> A[Compare viable approaches]
    A --> T[State trade-off and failure behavior]
    T --> M[Measure against SLO]
    M -->|miss| A
```

Do not present trade-offs as universal laws: quantify assumptions, identify user-visible consequences, and describe migration triggers. See [practice.md](./practice.md) and [mock.md](./mock.md).

## Worked example: A product feed can be stale by seconds but checkout cannot

A feed read may use a cached projection if a short freshness delay is acceptable; checkout inventory must still reserve against authoritative state. Applying one consistency rule to both paths wastes coordination on reads or weakens a critical invariant. State the freshness requirement for each operation.

| Operation | Reasonable starting point | Accepted trade-off |
|---|---|---|
| Feed display | Cache or asynchronously refreshed projection | Briefly stale content. |
| Inventory reservation | Authoritative conditional write | More coordination on the critical path. |

---

## Chapter check

Before moving on, answer these questions without relying on the wording of the lesson:

1. Name one trade-off introduced by horizontal rather than vertical scaling.
2. Why does tail latency matter more as a request fans out to dependencies?
3. What workload or measurement would make you revisit your chosen design?

Explain an architecture choice with the workload, goal, cost, and revisit trigger in the same breath. Use [practice exercises](./practice.md) and [interview scenarios](./mock.md) to practice that reasoning.
