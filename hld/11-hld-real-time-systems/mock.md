# Real-Time Systems: Real-World Interview Q&A

These scenarios test whether you can translate latency and collaboration requirements into a design with explicit durability, ordering, and recovery behavior. Clarify scale, freshness, retention, privacy, and acceptable loss before settling on components.

## 1) Design presence and typing for a large chat product

**Interviewer:** Users want to see who is online in a conversation and whether someone is typing. The product has millions of active connections across mobile and web. How would you design this?

**Candidate:**

I would define the semantics first. “Online” could mean at least one authenticated connection with a recently renewed lease; “last seen” is separate durable profile state. Typing is ephemeral and should expire quickly. I would register each device connection independently at the gateway and aggregate by user, so closing one device does not mark a multi-device user offline.

Gateways renew leases in a TTL-capable presence store. A crashed gateway stops renewing and its connections expire. Clean disconnect is a useful optimization, not the correctness mechanism. I would not persist every heartbeat to the chat database. Presence updates to conversation members should be batched/coalesced, permission-filtered, and rate-limited; typing updates should be dropped or replaced when newer state arrives.

For scale, I would partition connection state by user or connection ID and route fan-out to gateway shards through an internal event bus. Very large rooms need subscription limits, aggregation, or sampling rather than sending every transient state change to every participant. Clients reconnect with jitter, authenticate again, and resubscribe. If the presence store is degraded, I would return unknown or stale status rather than inventing certainty. Metrics include lease renewal failures, stale mappings, fan-out volume, and reconnect rates.

## 2) Design durable chat with offline delivery and multiple devices

**Interviewer:** A user sends a message while recipients may be offline. Recipients can have several devices, and the sender expects to see the message immediately. Describe the data and delivery path.

**Candidate:**

The sender submits a stable client idempotency key with conversation ID and payload. The chat service verifies membership, assigns a canonical message ID and per-conversation sequence if that ordering is required, then commits the message and an outbox event in one database transaction. After durable commit, the service returns the canonical message so the sender can render it immediately. A relay publishes the outbox event and gateways deliver best-effort live frames to connected devices.

For an offline recipient, the durable conversation history is the backlog. A push notification can wake a device, but it is not the message copy. Each device syncs from its own cursor and deduplicates by message ID. I would clarify receipt semantics: server accepted, a device received, and the user read are different states. Product rules determine whether one device’s read receipt updates all devices.

Storage is partitioned around conversation access patterns, with pagination by cursor and retention/privacy policies. Attachments use object storage with access-controlled references. If the client retries because the response was lost, idempotency returns the same record. If outbox publication repeats, gateway/client deduplication prevents duplicate display. I would monitor message persistence latency, outbox age, delivery lag, sync volume, and hot conversation partitions.

**Interviewer follow-up:** What if the message is deleted while a device is offline?

**Candidate:**

The sync model must communicate deletion rather than simply omitting the row, or an old local copy could reappear. I would emit a tombstone/deletion event or return deletion state in the conversation’s change stream, enforce authorization, and define whether retention or legal-hold requirements affect physical deletion.

## 3) Scale persistent connections through a regional deployment

**Interviewer:** The application uses WebSockets and is growing rapidly. Gateways restart during deployments, and clients sometimes reconnect all at once. How do you keep the service stable?

**Candidate:**

I would capacity-plan gateways around connection memory, heartbeat bandwidth, frame rate, outbound fan-out, and TLS/authentication work—not just maximum socket count. Gateways should be replaceable and mostly stateless; a lease-based registry maps active connections to gateway instances, while durable application state lives elsewhere.

During deployments, mark instances draining, stop routing new connections to them, and give clients a randomized reconnect window. Clients use exponential backoff with jitter and honor server retry guidance. Gateways enforce connection admission limits, per-user limits, message-size limits, and bounded outbound buffers. Slow clients are disconnected or resynchronized rather than allowed to consume unbounded memory. Important messages are recoverable from a durable cursor; transient cursor/typing events may be coalesced.

I would set heartbeat intervals with load-balancer idle timeouts and mobile battery/network behavior in mind. Health metrics include active sockets per gateway, handshake failures, reconnect attempts, lease expiration, outbound buffer saturation, fan-out latency, and per-client drops. Regional failover needs a clear policy for where a client reconnects and how it resumes without duplicate or missing durable updates.

## 4) Build a real-time leaderboard for a seasonal game

**Interviewer:** Players earn points continuously. The global top 100 should update within two seconds; personal rank should be available on demand. A reward is granted to the top 100 at season end. Design the system.

**Candidate:**

I would separate live display from reward adjudication. Every score change is a durable event with event ID, player ID, season ID, and validated score delta or authoritative resulting score. Processing is idempotent so retries cannot inflate totals. A stream consumer updates a materialized leaderboard, and a low-latency ranking index serves top-N and possibly rank queries. Responses include an as-of time and can be eventually consistent within the two-second target.

The ranking contract needs a deterministic tie-breaker, such as score, achievement time, and player ID. Partitioning by season avoids mixing boards, though a very active season may be a hot key. I would watch consumer lag and index contention, and use backpressure rather than accepting unlimited unprocessed scoring events.

At season end, I would stop or fence late events according to a documented cutoff, then compute the official winners from the durable event ledger or authoritative score records, not solely from a cache. Abuse detection, rollback corrections, and auditability are essential where rewards have value. I would compare exact versus approximate ranking based on query requirements; approximate rank may be fine for browsing but not reward selection.

**Interviewer follow-up:** Can you get exact rank by querying each shard’s top 100?

**Candidate:**

Not for every player. Shard-local top lists can help find global top candidates, but exact rank for an arbitrary score requires counting qualifying scores across all shards with consistent tie rules. I would use a ranking structure or distributed count/index strategy that matches the exactness and freshness requirement.

## 5) Design a collaborative document editor that works offline

**Interviewer:** Several users edit the same document at once. A user may remain offline for hours, make edits, then reconnect. How do you choose a consistency approach and recover state?

**Candidate:**

I would clarify the document model and expected conflict semantics: plain text, rich text, shapes, comments, and whether users can edit offline indefinitely. Clients make optimistic local changes and assign stable operation IDs with actor and base-version or causal metadata. The server authenticates and authorizes edits, persists accepted operations, and broadcasts them. A reconnecting client submits its version and pending operations; the service replays history or sends a snapshot plus later changes.

For a server-sequenced editor with mostly online clients, OT can be a good fit because the server orders operations and transforms stale edits. Its transformation rules must cover the real operation set and be tested for convergence and intent. For offline-first, multi-region collaboration, CRDTs may reduce dependence on a central order, but the chosen CRDT must have suitable semantics for text/formatting and a plan for metadata/tombstone compaction. Neither label alone guarantees intuitive edits.

I would separate ephemeral cursor and presence updates from durable document operations. Cursors can be coalesced and expire; edits must be logged and replayable. Snapshots keep replay bounded, while versioned operations and compaction preserve recovery. Tests should simulate concurrent inserts/deletes, duplicate operations, reordering, stale clients, and extended offline periods. Operational metrics include document operation lag, rejected edits, snapshot age, log size, and merge conflicts.

**Interviewer follow-up:** What is the risk of accepting offline operations forever?

**Candidate:**

Old operations may refer to history that has already been compacted, and CRDT metadata can grow without bound. I would define an offline retention policy, retain enough causal metadata or snapshots for the supported window, and require a full resync or explicit conflict workflow for clients older than the supported frontier.

## 6) Choose between WebSocket, SSE, and polling

**Interviewer:** A dashboard needs near-live server updates, but user actions are ordinary HTTP requests. How do you choose the client transport?

**Candidate:**

SSE is a good starting point when updates are one-way and HTTP-compatible: it offers a simple event stream and reconnect behavior. I would verify proxy buffering, idle timeouts, browser connection limits, and how event IDs map to retained replay. WebSocket is appropriate if the dashboard later needs frequent bidirectional interaction over the same connection, but it brings more lifecycle and backpressure responsibility. Long polling is a fallback for compatibility or infrequent updates; periodic polling may be enough if freshness requirements are loose.

In all cases, important state changes must be persisted and the client needs a cursor or version to recover missed updates. The transport does not promise durable delivery. I would measure end-to-end freshness and reconnection behavior, and explicitly distinguish a stale dashboard from a current one.

## 7) Interviewer asks for guarantees and failure behavior

**Interviewer:** Your design says “real-time and reliable.” Give me precise guarantees and explain what happens when components fail.

**Candidate:**

I would replace those adjectives with measurable contracts. For example: “99% of committed messages are pushed to connected clients within 500 ms in-region; any missed push is recovered by sync from a durable cursor; accepted messages are retained according to the conversation policy.” Presence is approximate with a lease timeout, and typing updates may be lost. Collaborative edits are persisted before durable acknowledgment, with convergence behavior defined by OT or the chosen CRDT.

If a gateway fails, clients reconnect with jitter and sync from their cursor. If the event bus is delayed, outbox age and consumer lag rise while the durable message remains available. If a client repeats a request after timeout, stable operation/message IDs make it idempotent. If the collaboration projection is corrupt, rebuild it from the operation log and snapshots. I would identify which guarantees degrade under regional partition and choose whether to favor availability or single authoritative ordering for each feature.

## Interview follow-up checklist

- What does “online,” “delivered,” “read,” and “accepted” mean in the product?
- What data is transient, and what must survive process or region failure?
- What is the ordering key and exact ordering scope?
- How does a client resume after an unknown outcome or long offline period?
- Which updates can be coalesced, dropped, or eventually reconciled?
- Are leaderboard values exact or approximate, and what is authoritative for rewards?
- Which collaboration operations are supported, and what are their conflict semantics?
- How are stale state, retry storms, hot partitions, and unbounded metadata detected and controlled?
