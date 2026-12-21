# Database Read and Write Scaling

## Chapter orientation

> **The design question:** Which measured database bottleneck should be addressed first, and what new consistency or routing obligation comes with the fix?

Scaling is a sequence, not a shopping list: inspect query plans and saturation, reduce avoidable work, then add replicas or partitions when evidence points there. Each extra copy or shard increases the number of states and paths the application must understand.

### Chapter map

1. **Query performance and read paths** — Improve selective reads and route freshness-sensitive queries deliberately.
2. **Data layout and write scaling** — Partition or shard only after choosing ownership and query boundaries.

Scale the access pattern before adding infrastructure. Inspect slow queries, rows scanned, index selectivity, lock waits, connection saturation, and read/write skew. Every replica, shard, or materialized copy creates operational and consistency obligations.

## 1. Query performance and read paths

Indexes accelerate selective lookups but consume disk and make writes more expensive. A composite index follows leftmost-prefix and sort requirements; verify with an execution plan rather than assuming it will be used. Query optimization includes returning only needed columns, stable pagination, appropriate joins, and avoiding per-row queries. The N+1 problem performs one collection query followed by a query per item; solve with joins, batching, or data-loader patterns while avoiding oversized result sets.

Read replicas distribute reads and isolate analytical traffic, but replication lag means a just-written value may not be visible. Route read-after-write requests to the primary or use a consistency token/LSN when required. Materialized views precompute expensive aggregates; refresh cadence and stale-data behavior are part of the API contract. Connection pools reuse a bounded number of database sessions; pool size must account for all application instances and database connection limits.

## 2. Data layout and write scaling

Vertical partitioning separates columns or tables with different access patterns; horizontal partitioning splits rows by range, hash, or another key. Sharding distributes partitions across independent database nodes. Partitioning is a data organization technique and may happen within one database; sharding implies distribution and routing across nodes. Choose a shard key that balances load and supports common queries. Hot partitions arise when traffic is skewed even if average distribution looks balanced.

Denormalization and compression can reduce read cost or storage, but they move work to writes and query planning. Multi-region databases must choose between local latency/availability and coordination for globally consistent writes. Cross-shard joins and transactions are expensive; avoid them in hot paths by designing ownership boundaries and asynchronous projections.

```mermaid
flowchart LR
    A[App] --> R[Router]
    R --> S1[(Shard A)]
    R --> S2[(Shard B)]
    S1 -->|replicate| F1[Read replica]
    S2 -->|replicate| F2[Read replica]
```

| Technique | Main benefit | Main cost / caveat |
|---|---|---|
| Indexing | Faster selective reads | Storage and write amplification |
| Read replicas | More read capacity | Lag and stale reads |
| Materialized views | Cheap repeated aggregates | Refresh lag and rebuild complexity |
| Partitioning | Manageable data locality/lifecycle | Partition key and pruning constraints |
| Sharding | Horizontal capacity and isolation | Routing, rebalancing, cross-shard operations |

For cross-shard workflows, use application-level orchestration or sagas when atomic distributed commits are not practical. Measure per-shard latency and utilization; averages hide hot keys. See [practice.md](./practice.md) and [mock.md](./mock.md).

## Worked example: A dashboard query slows as the orders table grows

First inspect the filter, selected columns, and execution plan; a missing composite index or per-row query pattern may be the cause. A read replica helps when the database is read-capacity bound, but it does not fix a bad query and may return stale data. Sharding is a later choice when one database’s write or storage capacity is actually exhausted.

| Observed cause | Try first | Trade-off |
|---|---|---|
| Excess rows scanned | Index/query-shape improvement | Indexes consume storage and add write work. |
| Read capacity bound | Read replica or materialized view | Freshness and refresh behavior must be explicit. |
| Single-node write/storage ceiling | Partitioning or sharding | Routing, rebalance, and cross-shard work. |

---

## Chapter check

Before moving on, answer these questions without relying on the wording of the lesson:

1. How can an execution plan reveal work the application did not intend?
2. What read-after-write behavior changes when a replica is used?
3. What makes a shard key poor even if it evenly divides stored rows?

Tune measured query work before distributing it; if distribution is necessary, make freshness and ownership part of the API contract. Practice the decision sequence with [practice exercises](./practice.md) and [interview scenarios](./mock.md).
