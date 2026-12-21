# Time and Ordering: Real-World Interview Q&A

## Scenario: Order events from devices with skewed clocks

**Interviewer:** A monitoring platform receives device events with timestamps, but devices can be offline and clocks drift. How do you order them?

**Candidate:** I would distinguish event time (device-reported occurrence) from ingestion/processing time. Keep both timestamps plus source identity and uncertainty where known. For aggregate computations, use event-time windows and a watermark that defines how long to accept late events; late data can update prior results or be emitted as corrections. I would not use device timestamps to enforce a global transaction order.

For causal updates to the same entity, add a server-assigned per-entity version or sequence. If offline concurrent edits must be reconciled, attach causal metadata and define a merge policy. Monitoring should track late-event distribution and clock-skew anomalies.

## Scenario: A chat message appears out of order

**Interviewer:** Two servers accept messages for the same conversation with different wall-clock times.

**Candidate:** If product semantics require stable per-conversation order, assign a sequence at the authoritative partition/leader for that conversation. Client clocks can be shown as metadata but should not determine sequence. Reconnect synchronization uses sequence/cursor, and duplicates are deduplicated by message ID. The sequence authority must be evaluated for hot conversations.

## Scenario: Resolve two offline edits

**Interviewer:** Two clients update the same record while disconnected. How do vector clocks help?

**Candidate:** Each version carries a vector. If one dominates the other, it causally includes the older update. If they are incomparable, both changes are concurrent; the application must merge, prompt the user, or apply a documented deterministic rule. Vector clocks identify the conflict—they do not decide which business value is correct.
