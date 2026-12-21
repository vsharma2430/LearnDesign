# Database Fundamentals and Storage Engines

## Chapter orientation

> **The design question:** How do logical data models and physical storage engines shape correctness, recovery, and workload performance?

A database model describes how the application asks for data; a storage engine determines how those reads and writes become durable bytes. Choose from invariants and query shape, then validate the engine with realistic reads, writes, and recovery tests.

### Chapter map

1. **Database models and schema** — Match entities, relationships, and constraints to access patterns.
2. **Transactions, ACID, and concurrency** — Protect invariants while concurrent requests change state.
3. **Durability and storage engine internals** — Understand logs, pages, compaction, and crash recovery.

Database selection starts with access patterns, consistency requirements, transaction boundaries, data shape, and operating constraints—not a SQL/NoSQL slogan. A storage engine is the mechanism that turns logical reads and writes into indexed, durable physical data.

## 1. Database models and schema

Relational databases model entities and relationships with tables, constraints, and declarative queries. Document stores group related fields into documents; key-value stores optimize key lookups; wide-column stores organize sparse rows by partition and clustering keys; graph databases optimize traversals over relationships. Elasticsearch is a distributed search/indexing engine, not normally the only authoritative transactional store: index changes can lag, mappings evolve, and documents may need rebuilding from source data.

Normalize to reduce duplication and protect update consistency. Denormalize deliberately when read patterns justify duplicated fields, and define how those copies are updated. Primary keys identify rows; foreign keys and unique/check constraints enforce invariants near the data. Schema migrations should be backward-compatible across rolling deploys: expand, deploy compatible readers/writers, backfill, then contract after old versions are gone.

| Model | Strength | Cost / suitable workload |
|---|---|---|
| Relational | Transactions, constraints, joins | Schema and scale strategy require care |
| Document | Aggregate-shaped reads, flexible fields | Cross-document invariants and joins are limited |
| Key-value | Predictable key access, high throughput | Queries beyond key access need another index |
| Wide-column | Partitioned high-volume access patterns | Query design is tied to partition/clustering keys |
| Search index | Full-text retrieval and relevance | Eventual indexing; rebuild and source-of-truth strategy needed |

## 2. Transactions, ACID, and concurrency

ACID means atomicity (all-or-nothing), consistency (preserved invariants), isolation (concurrent work behaves according to a defined level), and durability (committed work survives the stated failure model). Isolation levels differ in which anomalies can occur; serializable is strongest but can increase aborts or coordination. Transactions should be as small as practical and should not hold locks while calling remote services.

MVCC keeps multiple row versions so readers can see a consistent snapshot while writers proceed. Old versions need cleanup; long-running transactions can prevent vacuum/compaction. Optimistic concurrency checks a version at commit and is effective when conflicts are rare. Pessimistic locking reserves records earlier and suits high-contention invariants, but can cause waits and deadlocks. Retry transactions safely and keep them idempotent.

## 3. Durability and storage engine internals

A write-ahead log (WAL) records changes before data pages are considered durable. Recovery replays committed log records after a crash. Durability depends on flush policy, replication acknowledgment, storage guarantees, and backup strategy; “database returned success” must be tied to a defined failure model. Backups and point-in-time recovery cover operator error and larger loss events that replication alone copies.

B-trees/B+ trees keep ordered keys balanced and support range scans; they incur page writes and can fragment. LSM trees buffer writes in memory, flush sorted files, and compact them; they often favor write throughput but can incur write amplification, read amplification, and compaction stalls. Bloom filters probabilistically answer “definitely absent” or “possibly present,” reducing unnecessary disk reads; false positives are possible, false negatives are not (when correctly maintained).

```mermaid
flowchart TD
    W[Write] --> L[Append WAL]
    L --> M[Memory/page changes]
    M --> D[(Data files)]
    L --> R[Crash recovery replay]
    D --> B[Backup / snapshot]
```

| Engine/index | Strength | Trade-off |
|---|---|---|
| B+ tree | Ordered lookup and range scans | Random page updates and maintenance |
| LSM tree | High write throughput and sequential flushes | Compaction, read amplification, write amplification |
| Bloom filter | Quickly rule out absent keys | Probabilistic false positives; not a replacement for index |
| MVCC | Readers see snapshots with reduced blocking | Old versions consume space until safely reclaimed |

The right design follows workload and correctness. Benchmark representative queries, inspect query plans, and test recovery—not just steady-state throughput. See [practice.md](./practice.md) and [mock.md](./mock.md).

## Worked example: An order write must survive a process crash

For an order with a unique external reference, a relational constraint can prevent duplicate rows while a transaction changes the order and its payment state. The write-ahead log makes committed changes recoverable according to the configured flush and replication policy. The application still needs backups for operator error or broader loss.

| Design choice | Useful guarantee | Cost to account for |
|---|---|---|
| Unique constraint + transaction | Enforces a local invariant atomically. | Contention and transaction scope matter. |
| WAL + tested backup | Supports crash recovery and point-in-time restore. | Durability depends on configuration and restore practice. |

---

## Chapter check

Before moving on, answer these questions without relying on the wording of the lesson:

1. What does ACID isolation protect that a storage model alone does not?
2. Compare B+ trees and LSM trees by read/write workload and maintenance cost.
3. Why are replicas not substitutes for independent backups?

The database choice should follow the invariant and workload, while durability claims should name the failure model they cover. Use [practice exercises](./practice.md) and [interview scenarios](./mock.md) to reason from a workload.
