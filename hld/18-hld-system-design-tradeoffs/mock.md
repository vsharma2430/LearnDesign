# System Design Trade-offs: Real-World Interview Q&A

## Scenario: Deliver live updates to a dashboard

**Interviewer:** A dashboard needs updates every few seconds and user actions travel back to the server. Would you use polling, long polling, SSE, or WebSockets?

**Candidate:** I would first clarify update frequency, number of concurrent clients, network/proxy constraints, and whether server-to-client updates dominate. If updates are one-way and HTTP-compatible, SSE is a simple choice. WebSockets fit frequent bidirectional interaction but require explicit heartbeat, reconnect, backpressure, and replay logic. Long polling is compatible but creates more request churn; ordinary polling may be sufficient if several seconds of staleness is acceptable.

Important updates are persisted and clients resume from a cursor, independent of transport. I would measure end-to-end freshness, connection count, reconnect storms, and event loss/replay. Transport selection does not itself guarantee delivery.

## Scenario: Choose strong or eventual consistency for a social feed

**Interviewer:** A user posts content and expects to see it, while other users may see it later.

**Candidate:** I would provide read-after-write behavior to the author, perhaps by reading the write path or merging the newly created item into the author’s response. Fan-out to followers can be asynchronous and eventually consistent. This gives a strong local user experience without requiring global synchronous feed updates. If feed entries drive billing or eligibility, those decisions need an authoritative source rather than the eventual projection.

## Scenario: Reduce infrastructure spend without violating reliability goals

**Interviewer:** The service meets latency SLO but costs too much. What do you consider?

**Candidate:** I would decompose cost by workload and utilization: right-size overprovisioned instances, use autoscaling with safe headroom, compress/expire data, improve cache hit ratio, and consider lower-cost tiers for cold data. I would not remove redundancy without recalculating RTO/RPO or weaken latency for critical paths. Canary each change against SLOs, tail latency, error budget burn, and cost per transaction.
