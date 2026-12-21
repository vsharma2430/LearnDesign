# Database Scaling

## 1. Replication and Read Replicas

Replication copies writes or changes to another database instance. A primary/leader design has one authoritative write location in a unit. Read replicas serve reads from copied state, often after replication lag.

```mermaid
flowchart LR
    A[Application] --> W[Primary]
    W -->|sync or async replication| R1[Replica 1]
    W -->|async replication| R2[Replica 2]
    A -->|read traffic| R1
    A -->|read traffic| R2
```

| Strategy | Strength | Limitation |
|---|---|---|
| Synchronous replication | Stronger acknowledgment/durability | Latency and availability cost |
| Asynchronous replication | Lower write latency | Replica lag and possible data loss during failure |
| Multi-primary | Local writes in multiple regions | Conflicts and consistency complexity |

Define read freshness. A read-after-write may require the primary or a consistency token. Replicas can lag, fail, or have an old snapshot.

## 2. Partitioning

Partitioning splits a table or index into parts while preserving a logical table interface. Horizontal partitioning divides rows; vertical partitioning divides columns. Partition pruning can reduce I/O, and partition retention can simplify archival.

| Partition type | Example | Use |
|---|---|---|
| Range | Month of order date | Time retention and range queries |
| Hash | Hash of tenant ID | Spread high-volume writes |
| List | Country/region | Known categories |

Partition keys must match query predicates and hot-partition constraints. Monthly partitions are not useful if every query omits the date or if one month owns nearly all traffic.

## 3. Sharding

Sharding distributes independent datasets across servers. It requires a shard key and routing logic. It is effective for scale but turns cross-shard operations into a distributed-systems problem.

```mermaid
flowchart LR
    A[App] --> R[Shard router]
    R -->|tenant 1| S1[(Shard 1)]
    R -->|tenant 2| S2[(Shard 2)]
    R -->|tenant 3| S3[(Shard 3)]
```

Choose a shard key with cardinality, stable identity, and balanced access. Avoid keys that concentrate writes or require most requests to fan out across shards.

| Architecture | Strength | Cost |
|---|---|---|
| Replication | Read scale and failover | Lag/conflict/failover semantics |
| Partitioning | Manageability and pruning | One node may still be bottleneck |
| Sharding | Horizontal write/data scale | Routing, joins, transactions, migrations |

## 4. Consistency Trade-offs

Consistency is often weaker to gain low latency or availability. Define linearizability, read-your-writes, monotonic reads, and eventual consistency only as precise contracts.

Cross-region writes may pay for coordination or accept conflicts. Last-writer-wins is not always correct; conflict resolution may require application metadata or CRDT-style rules.

## 5. Database Bottlenecks

Bottlenecks can be CPU, memory/cache hit ratio, I/O, locks, connections, network, disk log flush, or a hot key. Measure resource and wait states before selecting scaling.

- A cache miss is not fixed by adding replicas.
- Lock contention is not fixed by read scaling.
- A hot partition needs better distribution or locality rules.
- A connection pool storm needs pooling/admission control.
- Slow backups must not hold critical I/O or versions indefinitely.

## 6. Scaling Interview Framework

Describe the required throughput, data size, latency, read/write ratio, tenancy, retention, consistency, recovery point/objective, regions, and failure scope. Scale in this order: query and schema, vertical resources, caching, replication, partitioning, and sharding only when needed.
