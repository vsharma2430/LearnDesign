# Distributed Systems Fundamentals

A distributed system coordinates independent computers over a network to provide a logical service. Nodes can fail independently, messages can be delayed, reordered, duplicated, or lost, and clocks are not perfectly synchronized. A timeout reveals that a response did not arrive in time; it does not prove that the remote operation failed.

## 1. State, communication, and failure

Distributed state may be replicated, partitioned, or derived from event histories. Replication improves availability and read capacity but creates propagation and conflict questions. Partitioning divides ownership and scale but makes cross-partition queries expensive. Define the authoritative owner for each invariant and whether callers can observe stale data.

A robust request path uses deadlines, bounded retries with jitter, idempotency keys for retryable mutations, and explicit handling for unknown outcomes. Retries can amplify load and duplicate effects; only retry within a budget and when the operation is safe. Design for partial failure: one subsystem can be unavailable while others continue.

## 2. Anti-entropy, read repair, and hinted handoff

Anti-entropy compares replicas in the background to detect and reconcile divergence, often using hashes or Merkle trees. It repairs missed updates but consumes bandwidth and may take time proportional to the data set. Read repair detects inconsistency during a read and repairs replicas as a side effect; it improves frequently accessed keys but may leave cold data divergent. Hinted handoff temporarily stores an update for an unavailable replica and forwards it when that replica returns; it is a buffer, not a substitute for durable replication and anti-entropy.

```mermaid
flowchart LR
    C[Client write] --> A[Replica A]
    C --> B[Replica B]
    A -->|missed replica? hint| H[Temporary hint]
    H -->|replica recovers| B
    A <-. background comparison .-> B
    R[Read detects mismatch] --> A
    R --> B
```

| Mechanism | Trigger | Good at | Limitation |
|---|---|---|---|
| Anti-entropy | Background schedule | Finding broad replica divergence | Repair lag and scan cost |
| Read repair | Read observes mismatch | Healing hot data opportunistically | Cold keys may remain divergent |
| Hinted handoff | Target replica unavailable | Delivering temporary missed writes | Hint storage/expiry and prolonged outages |

## 3. Consistency and convergence

Consistency is a contract for operations and observations. A quorum read/write can improve overlap among replicas but does not automatically guarantee linearizability; behavior depends on conflict resolution, versions, and failure assumptions. Last-write-wins requires a timestamp policy and can discard concurrent intent. Application-level merge, version vectors, or a single-writer authority may be preferable for some data.

Measure replica lag, repair backlog, conflict rates, unavailable partitions, and retry volume. A distributed design should explain not only the happy path but also the observable result of delay, partition, restart, and duplicate delivery. See [practice.md](./practice.md) and [mock.md](./mock.md).
