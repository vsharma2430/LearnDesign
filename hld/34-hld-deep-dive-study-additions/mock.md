# Deep-Dive Study Additions: Real-World Mock Interview Q&A

## Scenario: Design a chat application for 10 million daily users

**Interviewer:** Users send direct and group messages, use multiple devices, and may be offline. Walk me through the design.

**Candidate:** I would clarify peak concurrent connections, group sizes, retention, delivery guarantees, ordering scope, attachment volume, and privacy requirements. The API authenticates users and validates conversation membership. A message receives a stable ID and idempotency key, is committed to durable conversation storage, and is then published through an outbox to a message bus. Gateways deliver live updates to connected devices; offline devices sync from a durable cursor. Push notifications are wake-up hints, not the source of message truth.

For ordering, I would use per-conversation sequence numbers only if product semantics require it, accepting a hot-conversation coordination boundary. Partition messages by conversation and paginate by cursor. Presence is approximate with expiring leases; typing indicators are transient and coalesced. Attachments live in object storage with scoped access.

Reliability includes duplicate-safe retries, durable queues, backpressure for slow clients, and reconnect jitter. Monitor message commit latency, outbox age, fan-out lag, sync volume, hot partitions, and delivery success. Multi-region behavior must state whether a conversation has one write authority or supports conflict resolution.

**Interviewer:** What if a client times out after the message is committed?

**Candidate:** Retry with the same idempotency key. The server returns the canonical message ID/result rather than creating a second message.

## Scenario: Design a rate-limited API gateway

**Interviewer:** Clients have per-account and per-route quotas, and there are several gateway instances.

**Candidate:** Define quota semantics and burst tolerance first. A token bucket is intuitive for allowing bursts with a sustained rate. Gateways can use local buckets for low latency, but global quotas need shared coordination or partitioned quota ownership. I would define behavior if the counter store fails—fail open, fail closed, or apply a conservative local limit—based on endpoint risk.

Use authenticated identity, route, and tenant in the quota key; avoid trusting client-provided IDs. Add policy versioning, atomic counter updates, bounded cardinality, and protection against hot tenants. Measure rejected requests, counter latency, policy propagation, and false throttling.

## Scenario: Design a real-time analytics pipeline

**Interviewer:** Product wants live dashboards and historical reports from user events.

**Candidate:** Ingest validated, versioned events into a durable log with event IDs and privacy/consent metadata. Stream processors maintain short-window aggregates for dashboards; raw data lands in object storage for replay and batch reporting. Define event-time windows, watermarks, late-event corrections, deduplication, and data-quality checks.

The serving store is separate from OLTP. A batch path can rebuild historical results; a Kappa-like replayable stream may be simpler if retention and replay time are adequate, while separate batch/stream paths may suit different correctness and freshness needs. I would monitor event lag, completeness, duplicate rates, schema errors, and cost.

## Scenario: Order checkout across payment and inventory

**Interviewer:** How would you ensure an order does not charge a customer if inventory cannot be reserved?

**Candidate:** Use a durable saga: reserve inventory, authorize payment, then confirm order. If authorization fails, release inventory; if confirmation fails after authorization, void/refund payment. Each step is idempotent, persisted, and observable. An outbox publishes local state changes. The workflow exposes pending/failure states and supports reconciliation with provider records. I would not use a distributed database transaction across an external payment provider.
