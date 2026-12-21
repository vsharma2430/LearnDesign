# Big Data Processing: Practice Questions and Answers

## 1. Batch versus stream processing?

**Answer:** Batch handles bounded input and supports efficient historical recomputation; stream processing continuously handles unbounded events with fresher output but adds state, late-event, replay, and backpressure concerns.

## 2. Lambda versus Kappa architecture?

**Answer:** Lambda maintains batch and stream paths, merging accurate historical output with low-latency results; this duplicates logic. Kappa uses one replayable stream path, simplifying code but requiring retained events and manageable replay.

## 3. Explain event time and watermarks.

**Answer:** Event time is when an event occurred; processing time is when the system handled it. A watermark estimates how complete event-time data is and bounds waiting for late events. Late data may require corrections or may be dropped by policy.

## 4. What does “exactly once” mean in practice?

**Answer:** Define the end-to-end effect and boundary. Broker delivery may repeat; idempotent writes, transactional checkpoints, or deduplication can provide effectively-once outcomes within a specific sink/workflow. Do not assume one setting guarantees global exactly-once behavior.

## 5. Data lake versus warehouse?

**Answer:** Lakes store diverse raw/curated files flexibly, with governance and catalog burden. Warehouses provide optimized analytical querying and curated schemas, with compute/storage costs and ingestion constraints. A lakehouse combines table/transaction capabilities on lake storage but still needs metadata and quality governance.

## 6. OLTP versus OLAP?

**Answer:** OLTP optimizes small transactional operations and consistency; OLAP optimizes broad scans, joins, and aggregates. Isolate analytical workloads to avoid disrupting operational request latency.

## 7. What does reservoir sampling do?

**Answer:** Maintains a fixed-size sample that is uniformly representative of items seen in a stream when its final length is unknown. It does not automatically preserve subgroup distributions or weighted importance.

## 8. What is data lineage?

**Answer:** Provenance from source through transformations to output. It enables impact analysis, debugging, governance, and reproducibility.
