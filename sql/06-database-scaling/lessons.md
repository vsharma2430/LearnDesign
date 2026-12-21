# Database Scaling

## Chapter orientation

> **The central question:** Which bottleneck is actually limiting the database, and what new consistency or operational cost comes with adding capacity?

### A useful way to read this chapter

- Quantify reads, writes, data size, latency, freshness, and failure targets before choosing a topology.
- Distinguish copies of the same data (replication), pieces within a logical table (partitioning), and data split across owners (sharding).
- Test the ugly cases: lag, hot keys, skew, failover, cross-partition queries, and resharding.

### Chapter map

1. **1. Replication and Read Replicas** — add copies for availability or read capacity, then manage freshness.
2. **2. Partitioning** — prune or maintain subsets while preserving one logical table.
3. **3. Sharding** — route independently owned data to multiple servers.
4. **4. Consistency Trade-offs** — state which reads may be stale and which writes need coordination.
5. **5. Database Bottlenecks** — scale the resource that measurements show is saturated.
6. **6. Scaling Interview Framework** — grow from query fixes toward distributed complexity only as needed.


## 1. Replication and Read Replicas

Replication copies writes or changes to another database instance. A primary/leader design has one authoritative write location for a data set; read replicas serve copied state and may lag. Replication can help serve more reads or improve recovery, but it does not automatically increase write capacity on the primary.

### Worked example: read-after-write on a replica

The primary commits order `#501` at 10:00:00; a replica has applied changes only through 09:59:58. A read immediately after checkout may say “no order yet.” Route read-after-write requests to the primary, or use a product-supported consistency position/token when available.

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

| Read requirement | Possible routing choice | What can go wrong |
|---|---|---|
| Read-your-writes | Primary, session pinning, or supported consistency token | More primary load or extra waiting |
| Eventual freshness acceptable | Any healthy replica | A just-committed change may be absent |
| Stronger cross-region agreement | Synchronous coordination where supported | Added latency and reduced availability under failure |

Define freshness and failover semantics explicitly. Asynchronous replicas can lag and may lose acknowledged-but-unreplicated changes if a primary fails; exact behavior depends on configuration.

## 2. Partitioning

Partitioning splits a table or index into parts while preserving a logical table interface. Horizontal partitioning divides rows; vertical partitioning divides columns. Partition pruning can reduce scanned data when a query includes the partition key. Partitioning within one database instance does not, by itself, distribute work across servers.

If `events` is partitioned by month, a query for March can avoid other months only when its predicate identifies that range. A query for one user's full history may touch every monthly partition.

| Partition type | Example | Use |
|---|---|---|
| Range | Month of order date | Time retention and range queries |
| Hash | Hash of tenant ID | Spread high-volume writes |
| List | Country/region | Known categories |

Partition keys must match query predicates and avoid skew. Monthly partitions are not useful if most queries omit dates or if one month owns nearly all traffic. Keep boundary rules clear: an event at midnight must land in exactly one partition, with a consistent timezone.

## 3. Sharding

Sharding distributes independently owned pieces of a dataset across servers. It requires a shard key and routing logic. It can add storage and write capacity, but turns joins, transactions, uniqueness, and rebalancing into distributed-systems problems.

For example, `tenant_id` can route a tenant's orders to one shard, making tenant-local queries direct. A very large tenant can become a hot shard; a random key may balance writes but make every tenant report fan out across shards.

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

| Shard-key quality | Consequence |
|---|---|
| High enough cardinality and balanced traffic | More even data and request distribution |
| Included in common lookups | Router can target fewer shards |
| Stable for the entity's lifetime | Fewer moves and cross-shard references |
| Hot or low-cardinality value | Skew, hotspot, or frequent fan-out |

## 4. Consistency Trade-offs

Distributed reads and writes can offer different freshness and coordination guarantees. Lower latency or greater availability may mean accepting stale reads or resolving conflicts later, but some systems coordinate strongly instead. Define linearizability, read-your-writes, monotonic reads, and eventual consistency as precise contracts.

Cross-region writes may pay for coordination or accept conflicts. Last-writer-wins is not always correct; conflict resolution may require application metadata or CRDT-style rules.

| Contract | Reader can expect | Example |
|---|---|---|
| Read-your-writes | A client sees its own successful update | A user's new profile photo appears after save |
| Monotonic reads | A client does not move backward in observed versions | A status does not revert to an older value |
| Eventual convergence | Replicas may disagree temporarily, then converge | A cached view catches up after replication |
| Linearizable operation | Read/write behaves as one up-to-date atomic action | A single inventory slot cannot be sold twice |

Choose the weakest contract that still protects the user's invariant; document where the system enforces it.

## 5. Database Bottlenecks

Bottlenecks can be CPU, memory/cache hit ratio, I/O, locks, connections, network, disk log flush, or a hot key. Measure resource and wait states before selecting scaling. For example, adding read replicas does not reduce a saturated primary's write-log flush time.

- A cache miss is not fixed by adding replicas.
- Lock contention is not fixed by read scaling.
- A hot partition needs better distribution or locality rules.
- A connection pool storm needs pooling/admission control.
- Slow backups must not hold critical I/O or versions indefinitely.

## 6. Scaling Interview Framework

Describe throughput and peakiness, data size and growth, latency percentiles, read/write ratio, tenancy, retention, freshness, recovery point/objective, regions, and failure scope. Choose the simplest step that targets the measured bottleneck:

| Step | Often addresses | New cost or limit |
|---|---|---|
| Fix query/schema/index | Excess scans, bad joins, avoidable work | Index maintenance and migration |
| Add vertical resources | CPU, memory, or I/O pressure | Hardware ceiling and cost |
| Cache | Repeated reads | Invalidation and stale values |
| Replicate | Read capacity or recovery | Lag and failover semantics |
| Partition | Pruning and lifecycle management | Key-dependent queries and maintenance |
| Shard | Data/write capacity beyond one node | Routing, cross-shard operations, rebalancing |

Do not jump to sharding before identifying which single-node limit the design cannot address.

---

## Chapter check

Use the order `#501` replica-lag example and a tenant workload:

1. **Route it:** Where should a read-after-write request go if the replica has not applied the new order?
2. **Partition it:** Which query can prune monthly partitions, and which one still touches all months?
3. **Shard it:** What benefit and hotspot risk come from routing by `tenant_id`?

Name the failure and consistency behavior as well as the capacity gain. Use [practice exercises](./practice.md) and [interview scenarios](./mock.md) to test the result.
