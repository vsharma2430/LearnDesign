# Big Data Processing: Real-World Interview Q&A

## Scenario: Build a near-real-time product analytics pipeline

**Interviewer:** Product teams need dashboards within one minute and historical reports over several years.

**Candidate:** Events are validated at ingestion, assigned stable IDs, and written to a durable partitioned log. A stream processor performs minute-level windows and writes low-latency aggregates to a serving store. Raw events land in object storage in a documented schema for retention and replay. Batch jobs compute historical reports and reconcile/correct stream results where needed.

I would define event-time lateness, deduplication, privacy consent, schema evolution, and metric definitions. Checkpoints and idempotent sink writes handle restart/replay; late events either update prior windows or emit correction records. Lineage and quality checks catch missing fields, duplicate rates, and distribution shifts. OLTP systems are not used for broad dashboard scans.

Metrics include consumer lag, event drop/duplicate rate, window completeness, freshness, backfill time, and cost per processed event.

## Scenario: Stream processor restarts and replays

**Interviewer:** A failure causes the same hour of events to be processed again.

**Candidate:** Replay should be expected. Use stable event IDs and an idempotent or transactional sink, checkpoint offsets consistently with output, and make aggregate updates deterministic. If the sink cannot transact with the stream processor, maintain deduplication state or write versioned partitions that can be replaced. Test recovery from a checkpoint and from a full replay.

## Scenario: Late events change a published metric

**Interviewer:** Mobile devices upload events hours after they occur.

**Candidate:** Choose an allowed lateness window based on product expectations and cost. Within the window, update the aggregate or emit correction deltas; after it, route events to a correction/backfill path or explicitly discard. Expose freshness/completeness status in the dashboard. Track lateness distribution to revisit the watermark.
