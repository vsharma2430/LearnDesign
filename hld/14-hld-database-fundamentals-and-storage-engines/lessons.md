# Database Fundamentals and Storage Engines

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
