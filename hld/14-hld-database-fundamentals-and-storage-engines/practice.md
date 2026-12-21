# Database Fundamentals and Storage Engines: Practice Q&A

## 1. SQL or NoSQL for an order service?

**Answer:** Start with order invariants and query patterns. Relational storage is a strong default for transactional order state, constraints, and relationships. A NoSQL store can fit high-volume access by known key, but cross-entity invariants and query flexibility may require application logic or projections. Hybrid systems are possible when each store has a clear role and synchronization path.

## 2. What does ACID durability guarantee?

**Answer:** A committed transaction survives the failures included in the database’s durability contract. It does not automatically mean survival of region loss, accidental deletion, or corrupted application writes. Check WAL flush/replication acknowledgment behavior and retain isolated backups with tested restore.

## 3. How do MVCC and locks relate?

**Answer:** MVCC retains versions so readers can observe a consistent snapshot while writers create new versions, reducing read/write blocking. Writers may still conflict or lock rows; old versions need reclamation. Long transactions can hold snapshots open and prevent cleanup.

## 4. Compare B+ trees and LSM trees.

**Answer:** B+ trees maintain ordered pages and work well for point lookups and range scans, with random update/page maintenance. LSM trees buffer writes and flush sorted runs, favoring write throughput but requiring compaction and potentially more read amplification. Benchmark the actual read/write mix and tail latency under compaction.

## 5. Why does a Bloom filter help an LSM store?

**Answer:** It can cheaply indicate that a key is definitely absent from a sorted file, avoiding disk access. A positive means “possibly present,” so the engine still checks. False positives are possible; false negatives are not if implemented correctly.

## 6. Why use a WAL?

**Answer:** The log records changes before data pages are safely persisted. After a crash, recovery replays durable committed records, avoiding dependence on every modified page being flushed synchronously.

## 7. How do you deploy a schema change safely?

**Answer:** Use expand-and-contract: add compatible schema, deploy readers/writers that support both versions, backfill, switch usage, then remove old fields only after old application versions are gone. Make backfills restartable and monitor locks/replication lag.
