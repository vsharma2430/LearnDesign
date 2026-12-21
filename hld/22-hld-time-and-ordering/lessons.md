# Time and Ordering

Wall-clock time is an imperfect estimate of when an event occurred. Clock skew arises from drift, synchronization error, VM pauses, and network delay. A timestamp can help with display and diagnostics, but it does not prove causal order across machines.

## 1. Clocks, timestamps, and ordering

Physical clocks are periodically synchronized, but their uncertainty should be treated as an interval rather than exact truth. NTP/PTP can reduce skew, not eliminate it. Use monotonic clocks for measuring elapsed time because wall clocks can jump. For ordering decisions, prefer an explicit sequence, transaction log position, or causal metadata over comparing timestamps alone.

A total order assigns every event one sequence; a partial order only orders causally related events. Per-entity ordering (for example, within one account or conversation) is often enough and scales better than global sequencing. Lamport clocks preserve causal precedence in their values but cannot identify concurrency by themselves.

## 2. Vector clocks

A vector clock tracks logical counters by participant. On a local event, increment the local entry; when receiving another vector, take the component-wise maximum and then increment for the receive event. If vector A is less than or equal to B in every component and strictly smaller in at least one, A causally precedes B. If neither dominates, the events are concurrent and require a merge or conflict policy.

Vectors grow with participant count and need identity/lifecycle management. They are useful for detecting concurrent versions, not for magically resolving business conflicts. Alternatives include version numbers from a single authority, hybrid logical clocks (physical time plus logical counter), and application-level sequence numbers.

```mermaid
flowchart LR
    A[Event A: node 1] --> C[Message carries version]
    B[Event B: node 2] --> C
    C --> D{Compare vectors}
    D -->|one dominates| E[Causal order]
    D -->|incomparable| F[Concurrent: merge or resolve]
```

| Mechanism | Captures | Good fit | Limitation |
|---|---|---|---|
| Wall clock | Approximate civil time | Logs and user-facing dates | Skew; not reliable causal order |
| Monotonic clock | Elapsed duration locally | Timeouts and latency measurement | Not comparable across hosts |
| Lamport clock | Causal precedence in scalar form | Ordering with a tie-breaker | Cannot distinguish concurrency alone |
| Vector clock | Causality and concurrency | Multi-writer version conflict detection | Metadata grows with participants |
| Central sequence | Total order at one authority | Per-aggregate ordered events | Coordination and throughput bottleneck |

Choose the weakest ordering guarantee that satisfies the product, document timestamp uncertainty, and test clock jumps and out-of-order delivery. See [practice.md](./practice.md) and [mock.md](./mock.md).
