# Big Data Processing

## Chapter orientation

> **The design question:** How fresh must an analytical result be, and what replay, lateness, and quality guarantees are needed to produce it?

Batch and streaming are different processing contracts. Batch works over a bounded dataset and makes recomputation straightforward; streaming continuously updates state and must define event time, late data, recovery, and backpressure.

### Chapter map

1. **Batch, streams, and processing models** — Match latency and replay needs to bounded or unbounded input.
2. **Architectures and processing semantics** — Choose how events are replayed and how duplicates are handled.
3. **Serving, quality, and governance** — Deliver trusted data with lineage, freshness, and access controls.

Big-data architecture moves, transforms, and serves datasets that exceed the convenient scale or latency model of one application/database. Start with freshness, replayability, query shape, data volume, and correctness—not the label “big data.”

## 1. Batch, streams, and processing models

Batch processing reads a bounded dataset and computes a result, making it efficient for historical recomputation and scheduled reports. Stream processing handles unbounded events continuously with low latency, but must manage event time, late data, state, replay, and backpressure. MapReduce expresses work as map and reduce stages with shuffle between them; it is robust for large parallel batch jobs but often has higher latency than modern in-memory or streaming engines.

ETL extracts, transforms, then loads; ELT loads raw data first and transforms in the warehouse/lake. Data lakes store diverse raw formats and support flexible exploration; governance and schema/quality management are essential. Warehouses optimize curated analytical queries. Lakehouses combine low-cost lake storage with table transactions/catalog capabilities, but require compatible formats and metadata management.

| Approach | Latency / workload | Strength | Main trade-off |
|---|---|---|---|
| Batch / MapReduce | Minutes to hours | Replay and large historical scans | Results are delayed |
| Stream processing | Seconds to minutes | Continuous events and windows | Stateful recovery and late-event semantics |
| ETL | Transform before destination | Clean curated datasets | Pipeline coupling and transform bottleneck |
| ELT | Transform within destination | Retain raw data and use warehouse compute | Cost/governance of raw data |
| Data lake | Diverse raw/curated files | Flexible and economical storage | Catalog, quality, and governance burden |
| Warehouse/lakehouse | Analytics and SQL | Managed query semantics | Compute/storage cost and table maintenance |

## 2. Architectures and processing semantics

Lambda architecture combines a batch layer for accurate recomputation with a speed layer for fresh results, then merges views. It handles different latency/accuracy needs but duplicates logic. Kappa architecture uses a replayable event log and one stream-processing path; it simplifies code paths but replay can be costly and requires schema/version discipline.

Exactly-once is a property of the end-to-end effect, not just a broker setting. At-least-once delivery plus idempotent writes or transactional checkpoints can provide effectively-once outcomes within defined boundaries. Windowing groups by event time (when it happened) or processing time (when it was handled); watermarks bound how long to wait for late events. Late-data policy may update prior aggregates, emit corrections, or discard after a threshold.

```mermaid
flowchart LR
    S[Event sources] --> K[Durable log]
    K --> P[Stream processor: windows/state]
    K --> B[Batch replay / backfill]
    P --> D[(Serving store)]
    B --> D
    D --> A[Analytics API / dashboard]
```

## 3. Serving, quality, and governance

OLTP optimizes small transactional reads/writes; OLAP optimizes scans, joins, and aggregates over large datasets. Do not run uncontrolled analytical scans on a latency-critical OLTP store. Event analytics requires event schemas, consent/privacy policy, deduplication, and clear definitions of metrics.

Data lineage records where data originated and how it was transformed. Quality checks cover schema, completeness, validity, uniqueness, freshness, and distribution anomalies. Reservoir sampling maintains a representative fixed-size sample of a stream when the total volume is unknown; uniform sampling does not preserve every subgroup’s proportions unless designed to do so.

| Architecture | Processing paths | Best fit | Complexity |
|---|---|---|---|
| Lambda | Batch + stream | Fresh output plus authoritative recomputation | Duplicate logic and reconciliation |
| Kappa | Replayable stream | Event-centric systems with retained log | Replay time and versioned event contracts |
| OLTP | Row transactions | User-facing operational state | Not suited to broad analytics |
| OLAP | Columnar scans/aggregates | Reporting and exploration | Data freshness and pipeline ownership |

See [practice.md](./practice.md) and [mock.md](./mock.md) for streaming and analytics designs.

## Worked example: A sales dashboard receives late events

A stream processor can update the current sales window quickly, but an event may arrive after its event-time window has closed. The system needs a watermark and a policy: revise the aggregate, emit a correction, or stop accepting late updates. A scheduled batch recomputation can provide a reconciliation path, but it trades freshness for simpler historical calculation.

| Mode | Strength | Cost |
|---|---|---|
| Streaming | Low-latency updates as events arrive. | State, late data, replay, and backpressure semantics. |
| Batch recomputation | Clear bounded input and reproducible result. | Result is delayed until the job completes. |

---

## Chapter check

Before moving on, answer these questions without relying on the wording of the lesson:

1. How does event time differ from processing time?
2. What end-to-end condition makes an effect effectively once despite at-least-once delivery?
3. Why should analytics quality checks include freshness and lineage?

Choose the processing model from the freshness contract and define what happens when history changes after a result is served. Practice with [practice exercises](./practice.md) and [interview scenarios](./mock.md).
