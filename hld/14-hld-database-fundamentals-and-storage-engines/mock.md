# Database Fundamentals and Storage Engines: Real-World Interview Q&A

## Scenario: Choose storage for a new order platform

**Interviewer:** Design the persistence layer for order creation, payment status, inventory reservation, and customer history.

**Candidate:** I would keep the authoritative order and payment state in a relational database initially because the workflow has strong invariants, joins, and transactional updates within an order. I would model order, line items, payment attempts, and status transitions with constraints and idempotency keys. Inventory and payment provider calls are separate resources, so they are not made inside a long database transaction; an orchestrated workflow handles retries and compensation.

Customer history can be served with indexed queries or a read projection as scale grows. Search should use a derived index fed from a durable outbox, not become the source of truth. I would define retention, audit, encryption, backup, and point-in-time recovery requirements. A sharded or NoSQL store should only be introduced after workload and growth show the operational trade-off is justified.

**Interviewer:** How do you ensure an acknowledged order survives a database crash?

**Candidate:** Define whether the acknowledgment waits for local WAL flush and/or replica acknowledgment. That gives a specific node-failure guarantee, not necessarily region-loss protection. Backups and tested point-in-time recovery cover larger failures and operator mistakes.

## Scenario: Write-heavy telemetry database

**Interviewer:** A time-series workload has high ingest, mostly recent writes, and queries by device and time range. What storage-engine trade-offs do you consider?

**Candidate:** An LSM-oriented engine may fit write-heavy sequential ingestion, with partitioning by time/device and retention to bound data. I would measure compaction write amplification, read amplification, and tail latency. Bloom filters can reduce unnecessary file reads, and time-based partition expiration can be cheaper than row deletion. If range scans and mixed updates dominate, a B-tree-oriented design may be more appropriate.

I would cap cardinality in indexes, compress old segments, and isolate analytical scans from ingest. Benchmarks must include realistic retention, compaction, and concurrent query load rather than only synthetic inserts.

## Scenario: A migration fails halfway through

**Interviewer:** A backfill process stops after updating half the records. What properties should the migration have?

**Candidate:** It should be idempotent, checkpointable, rate-limited, and observable. The schema remains compatible with both old and new application versions during the migration. I would resume from a durable cursor, verify counts/checksums, and only contract after data and all consumers are confirmed on the new schema.
