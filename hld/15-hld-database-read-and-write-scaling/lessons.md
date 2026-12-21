# Database Read and Write Scaling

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
