# Real-Time Systems

## Chapter orientation

> **The design question:** How do you keep live state responsive while preserving durable history and handling clients that disconnect?

Real-time systems have different lifetimes of state: a typing indicator may expire quickly, a chat message must survive offline time, and a collaborative edit needs a conflict model. Give each state type its own storage, ordering, and recovery rules instead of treating every update as a durable broadcast.

### Chapter map

1. **Presence, Online Status, and Typing Indicators** — Represent short-lived signals with leases and bounded freshness.
2. **Chat Message Storage** — Persist messages and define conversation ordering.
3. **Offline Message Delivery** — Let reconnecting clients catch up without losing history.
4. **Connection Management** — Scale gateways, heartbeats, and per-client backpressure.
5. **Real-Time Leaderboards** — Balance update freshness, ranking cost, and abuse controls.
6. **Real-Time Collaboration** — Choose document consistency based on user experience.
7. **Operational Transformation (OT)** — Transform concurrent edits against an evolving operation history.
8. **CRDTs (Conflict-Free Replicated Data Types)** — Merge supported concurrent operations under defined data types.

Real-time systems deliver changes while they are still useful. In web products, “real-time” usually means a latency objective such as “most updates appear within 300 ms,” not a hard deadline guarantee. A sound design separates authoritative state from live delivery: persist important changes, publish them quickly, and make reconnect or replay capable of repairing gaps.

## 1. Presence, Online Status, and Typing Indicators

Presence answers questions such as “is this user reachable?” and “when were they last active?” It is usually an approximation derived from active connections, not a durable fact. A user may have several devices and tabs, so presence should generally be tracked per connection and aggregated to a user-level state.

### Connection leases and aggregation

When a client connects, the gateway registers a connection with a unique ID, user ID, device/session metadata, and a lease expiration. Heartbeats renew the lease. A user is considered online while at least one valid connection remains. If a gateway crashes, the lease expires instead of leaving a permanent online record. Disconnect messages can accelerate cleanup, but they are best-effort: a network partition or process crash may prevent them from arriving.

Avoid writing every heartbeat to a primary relational database. A TTL-capable store or partitioned in-memory presence service is more appropriate for short-lived connection state. Keep user preferences and durable “last seen” data separately, and update last-seen timestamps at a bounded cadence rather than for every ping.

```mermaid
flowchart LR
    C1[User device A] --> G1[Gateway 1]
    C2[User device B] --> G2[Gateway 2]
    G1 --> P[(Presence store<br/>connection leases)]
    G2 --> P
    P --> A[Presence aggregator]
    A --> S[Subscribers]
    A --> D[(Durable last-seen data)]
```

### Semantics and overload

Presence should expose the confidence and meaning that the product needs. “Online” may mean a live authenticated socket, recent activity within a time window, or merely that push notifications can reach the device. These are different promises. Typing indicators are even more ephemeral: send a short-lived “typing” signal, refresh it while typing continues, and let it expire automatically. They should not be written into durable message history.

Batch or coalesce presence updates for large groups, apply per-user and per-room rate limits, and avoid broadcasting every device heartbeat to every follower. On reconnect storms, stagger retries with jitter and cap registration work. If the presence store is unavailable, choose deliberately between showing stale/unknown status and rejecting new connections; do not imply precision the system cannot provide.

## 2. Chat Message Storage

Chat delivery has two distinct paths: durable message history and low-latency notification to currently connected recipients. The durable record is the source of truth; a WebSocket frame is only a delivery attempt. Store a message before acknowledging it as sent or broadcasting it, so a gateway failure cannot erase an accepted message.

### Message model and write path

A useful message record commonly includes:

- Conversation ID and a stable message ID.
- Sender ID, client-generated idempotency key, and server-assigned sequence or creation time.
- Payload type and content, plus edit/delete state where supported.
- Optional reply/thread reference and attachment references.
- Delivery/read receipts as separate state or events, when product requirements justify their cost.

The client sends a message with an idempotency key. The service authorizes membership, validates size and content, and commits the message. It then returns the durable message ID and publishes a notification event. If the client retries after a timeout, the idempotency key prevents creating a second message. Attachments are usually stored in object storage; the message keeps a protected reference rather than a large binary payload.

```mermaid
sequenceDiagram
    participant C as Sender client
    participant API as Chat service
    participant DB as Message store
    participant E as Event stream
    participant G as Recipient gateway
    participant R as Recipient client
    C->>API: Send message with idempotency key
    API->>DB: Authorize and persist message
    DB-->>API: Durable message ID and sequence
    API-->>C: Accepted with canonical message
    API->>E: Publish message-created event
    E->>G: Notify connected recipients
    G->>R: Live message frame
```

The database and event-stream publish are a dual-write boundary. A transactional outbox is a common solution: commit the message and outbox row together, then publish asynchronously. The relay may publish more than once, so downstream delivery is deduplicated by message ID.

### Storage and ordering choices

Conversation history is typically queried by conversation and time/sequence, often using a compound key such as `(conversation_id, sequence)`. Large systems may shard by conversation or a hash of the conversation ID, while accounting for very large (“celebrity”) rooms that can become hot partitions. Keep ordering scope explicit: a per-conversation sequence is useful when the product requires a stable order; global ordering is unnecessary and expensive.

A server timestamp is not itself a perfect order because clocks differ and concurrent writes can race. Assign a sequence at the authoritative conversation boundary, or use a datastore mechanism that produces a stable per-partition order. Pagination should use a cursor rather than offset pagination for long histories. Define retention, deletion, legal hold, encryption, and backup policies, especially for private or regulated conversations.

| Design choice | Strength | Cost or limitation | Appropriate when |
|---|---|---|---|
| Relational rows with conversation/time index | Transactions, flexible queries, familiar operations | Hot conversations and very large tables need partitioning | Moderate scale or richer transactional requirements |
| Wide-column / key-value partition by conversation | High write throughput and predictable range reads | Access patterns and partition sizing must be designed up front | Large history volume with known query patterns |
| Append-only event log as history | Replay and ordered event processing | User-facing edits, deletes, and pagination need additional projections | Event-driven systems where replay is a core need |

These approaches can be combined: an event log or outbox drives indexed history and live fan-out. The authoritative copy and recovery path must remain clear.

## 3. Offline Message Delivery

An offline user is not a special failure case if the message is durably stored and clients can synchronize from a cursor. Do not rely on an open connection, push notification, or queue delivery as the only copy of a message.

### Catch-up protocol

On reconnect, a client presents its last acknowledged conversation cursor or sync token. The service checks authorization, returns messages after that position (or a snapshot if the cursor is too old), and supplies a new cursor. The client deduplicates by stable message ID and advances its cursor only after applying the page. A push notification can wake the app, but it should point to server state and may be delayed, collapsed, or dropped by the platform.

```mermaid
sequenceDiagram
    participant C as Offline client
    participant API as Sync API
    participant DB as Durable message store
    participant Q as Push provider
    API->>DB: Persist message while recipient is offline
    API->>Q: Send best-effort wake-up
    C->>API: Reconnect with last cursor
    API->>DB: Read messages after cursor
    DB-->>API: Ordered page and next cursor
    API-->>C: Messages and next cursor
    C->>C: Apply idempotently; persist cursor
```

Decide whether cursors are per conversation or per account. Per-conversation cursors simplify independent history sync; an account-level cursor makes multi-conversation synchronization efficient but requires a globally meaningful ordering or opaque server-maintained sync token. Handle deleted messages with tombstones or explicit deletion events so clients do not resurrect removed content.

### Queues, receipts, and retries

“Delivered” can mean accepted by the server, available to the recipient’s devices, received by a device, or displayed to a user. Define receipt states explicitly and avoid claiming human attention from a transport acknowledgment. Multi-device recipients complicate receipts: one device may receive a message while another remains offline.

For long-term offline delivery, the message store is generally the durable backlog; a transient fan-out queue or notification service is a delivery accelerator. Bound retry frequency, coalesce wake-ups, and apply per-device limits. Expired push tokens and permanently invalid recipients should be cleaned up. A client that repeats a sync page after a crash must safely apply it again.

## 4. Connection Management

Persistent connections reduce polling overhead and enable low-latency server push, but they shift work to gateway fleets that hold many open sockets. The important capacity variables include active connections, memory per connection, inbound/outbound message rate, heartbeat frequency, fan-out ratio, TLS and authentication costs, and reconnect rate.

### Gateway architecture

Clients connect to a gateway, which authenticates the session and records the connection-to-user mapping. A shared routing or pub-sub layer lets application services reach the gateway currently holding a recipient’s socket. Keep business authorization in trusted services; a gateway should not treat possession of a connection as authorization for every topic or action.

```mermaid
flowchart LR
    C[Clients] --> LB[Load balancer]
    LB --> G1[Gateway shard A]
    LB --> G2[Gateway shard B]
    G1 --> R[(Connection registry)]
    G2 --> R
    S[Application services] --> B[Internal event bus]
    B --> G1
    B --> G2
    G1 --> C
    G2 --> C
```

The registry can map a user or connection ID to a gateway and lease. It must handle stale entries, gateway restarts, and a user connected through multiple devices. Rebalance carefully: draining a gateway should stop new connections, allow bounded time for clients to reconnect, then close remaining sockets. Use a reconnect delay with randomized jitter to avoid synchronized storms.

### Heartbeats, backpressure, and protocols

Heartbeats detect broken paths that TCP may not quickly reveal. Set interval and timeout based on network conditions and infrastructure idle timeouts, balancing failure detection against battery, bandwidth, and server load. A heartbeat proves only that a path responded recently, not that the user is active.

Bound outbound buffers. If a client cannot consume updates, apply a product-specific policy: discard or coalesce replaceable state such as typing or cursor positions, but preserve durable chat messages for later sync. Disconnecting a slow client can be safer than unbounded memory growth.

| Transport / approach | Direction and strengths | Trade-offs | Good fit |
|---|---|---|---|
| WebSocket | Bidirectional, low-latency frames | Application must provide replay, receipts, and backpressure; connection lifecycle is operationally demanding | Chat, editing, interactive controls |
| Server-Sent Events (SSE) | Simple server-to-client stream over HTTP; browser reconnect support | Client-to-server traffic uses separate requests; proxy buffering/timeouts require care | Feeds, progress, one-way notifications |
| Long polling | Works with ordinary HTTP infrastructure | Repeated requests and held-open server resources increase overhead | Compatibility fallback and infrequent updates |
| Periodic polling | Simplest client model | Added latency and repeated empty requests | Low-frequency state where freshness is not critical |

Do not select a transport as a substitute for application delivery semantics. All options need authorization, limits, and a way to recover missed important updates.

## 5. Real-Time Leaderboards

A leaderboard combines event ingestion, ranking computation, and low-latency reads. First establish product semantics: score formula, tie-breaking, update freshness, reset periods, visibility rules, and whether rankings must be exact at every instant. A “top 100 within a second” requirement is different from an exact, globally consistent rank query for every player.

### Data and computation

Accept score events with stable IDs and player/season identifiers. Deduplicate events, validate score rules, and update the player’s aggregate. For additive scores, an idempotent event ledger or per-event deduplication is necessary; simply incrementing on every retry can inflate scores. Use a deterministic tie-breaker, such as earlier achievement time and then player ID.

Common read strategies include:

1. **Database sort/index:** Store scores and query ordered top-N. Simple and often sufficient at modest scale, but very frequent writes and large global rankings can become expensive.
2. **Sorted set / ranking index:** Maintain a score-ordered index for fast top-N and rank lookups. Efficient reads, but hot keys, atomicity across score state and event deduplication, and rebuild/recovery need design.
3. **Stream aggregation and materialized view:** Consume events, update a ranking projection, and serve reads from the projection. Scales well and supports replay, but introduces lag and requires checkpoint/rebuild operations.
4. **Sharded or approximate ranking:** Compute local top candidates and merge them, or use approximate structures when exact rank is not essential. This improves scale but rank correctness and boundary cases need explicit treatment.

For a globally exact rank, merging shard-local top-N lists is not always enough: a player outside a shard’s local top-N might still matter under the global ordering depending on the query and scoring distribution. Exact rank often requires additional counts/index support or a centralized ranking structure. Communicate whether the response is exact, approximate, or stale and include an “as of” timestamp when useful.

| Ranking approach | Read behavior | Consistency / scaling trade-off | Best suited for |
|---|---|---|---|
| Relational `ORDER BY score` index | Straightforward top-N and filtering | Write contention and global rank queries can be costly | Small-to-medium boards and flexible filters |
| In-memory sorted set | Fast top-N and rank operations | Memory footprint, hot leaderboard keys, durability/rebuild concerns | Low-latency active boards |
| Stream-built materialized view | High-throughput ingestion and replayable projection | Eventual consistency and operational lag | Large boards with continuous event streams |
| Approximate/sharded aggregation | High scale and lower central contention | Results may be approximate; exact merge is nontrivial | Massive boards where bounded error is acceptable |

### Periods, abuse, and recovery

Daily or seasonal boards can use a period key and expire old projections, while retaining whatever audit history the product requires. Resist score manipulation with server-side validation, rate limits, anomaly detection, and, where needed, a review/rollback mechanism. Make updates replayable from an event ledger or durable stream; rebuilding a leaderboard should not require trusting an unrecoverable cache. Monitor event lag, duplicate/rejected events, projection age, and divergence between aggregate and ranking index.

## 6. Real-Time Collaboration

Collaborative editors, whiteboards, and shared workspaces need more than fast broadcast. Multiple users may concurrently edit the same logical state, disconnect, reconnect, or submit operations in different orders. The design has to define a canonical document state, operation format, conflict-resolution rules, and recovery protocol.

### Document service architecture

Clients submit operations with a document ID, stable operation ID, actor, and the version or causal context on which the operation was based. A collaboration service authenticates and authorizes edits, orders or reconciles operations, persists accepted changes, then broadcasts them. Clients optimistically render local edits to reduce perceived latency, but must reconcile when the server confirms, transforms, or rejects an operation.

```mermaid
flowchart LR
    A[Client A] --> C[Collaboration service]
    B[Client B] --> C
    C --> O[Ordering and conflict resolution]
    O --> L[(Durable operation log)]
    L --> P[Document projection / snapshots]
    O --> A
    O --> B
    A -. reconnect with version .-> C
    C -. replay or snapshot .-> A
```

The operation log supports replay and audit; snapshots limit recovery time. Persist operations before acknowledging durable acceptance. A reconnecting client sends its last known version and either receives later operations or a snapshot plus subsequent changes. Authorization must be checked for every document and operation, including replay.

### Consistency and product choices

Not every collaborative feature needs the same consistency model. A shared text document generally needs deterministic convergence under concurrent edits. Cursor position, selection, and presence can be ephemeral and may be coalesced or dropped. A checklist may use simpler last-write-wins fields if losing concurrent edits is acceptable, while collaborative rich text needs richer semantics. Undo/redo must be defined in terms of user intent and concurrent changes; blindly reverting a prior global state can erase another user’s work.

Partitioning by document keeps related operations together and limits coordination scope, but a very hot document may need a single logical sequencer or more sophisticated coordination. Apply operation-size limits, rate limits, and bounded pending queues. Snapshots, compaction, and tombstone cleanup are important for long-lived documents.

## 7. Operational Transformation (OT)

Operational Transformation is a family of techniques for transforming concurrent operations so they can be applied in a different order while preserving intended behavior. For example, if two users insert text at the same position, the system needs a deterministic rule for which insertion appears first and must adjust the other operation’s position accordingly.

An OT service often assigns a server sequence to accepted operations. A client submits an operation based on version `v`; if the server has since accepted operations `v+1...n`, it transforms the submitted operation against those intervening operations before applying it. The transformed operation is persisted and broadcast. Clients transform or rebase their pending local operations as remote changes arrive.

```mermaid
sequenceDiagram
    participant A as Client A
    participant S as OT server
    participant B as Client B
    A->>S: Operation based on version 10
    B->>S: Concurrent operation based on version 10
    S->>S: Sequence and transform operations
    S-->>A: Accepted operation and version 11
    S-->>B: Transformed operations and version 11
    A->>A: Reconcile pending local edits
    B->>B: Reconcile pending local edits
```

OT’s main challenge is correctness: transformation rules must preserve the intended invariants for every relevant operation pair and composition. Rich-text operations, formatting ranges, deletes, embeds, and undo make this substantially harder than concurrent text insertion. Test convergence and user-intent properties across operation permutations, and version the operation protocol. A centralized sequencer simplifies ordering but creates an availability and throughput boundary; batching and per-document partitioning can help.

OT is often effective in client/server editors where the server can sequence operations and clients need low-latency optimistic editing. It is not automatically suitable for disconnected multi-master editing unless the design explicitly handles causal history and reconciliation.

## 8. CRDTs (Conflict-Free Replicated Data Types)

A CRDT is a data type and merge algorithm designed so replicas can accept updates independently and converge when they exchange updates, assuming the CRDT’s delivery and merge conditions are met. Some CRDTs rely on state-based joins; others exchange uniquely identified operations. CRDTs can make offline edits and multi-region collaboration easier because replicas need not ask one central sequencer to order every operation.

The data structure determines semantics. A grow-only set can add but not remove. A last-writer-wins register chooses one value using a defined timestamp/tie-break rule, which may discard a concurrent value. A counter can represent increments/decrements without lost updates. A sequence CRDT supports concurrent text insertion, but may have metadata overhead and non-obvious ordering or formatting behavior. Choosing “a CRDT” is not enough: select a type whose conflict semantics match the product.

CRDTs require stable unique operation/actor identifiers, merge behavior, and often causal metadata. Offline updates must be retained until synchronization; duplicate delivery should be harmless. Metadata such as tombstones can grow, so compaction is safe only when the system knows replicas have advanced beyond the removed history or can recover via snapshot. Authorization, validation, size limits, and malicious-operation handling remain necessary; convergence does not mean every update is valid or authorized.

### OT and CRDT comparison

| Dimension | Operational Transformation | CRDT |
|---|---|---|
| Typical coordination | Often a server sequences operations and transforms stale edits | Replicas can merge updates without one global operation order |
| Offline/multi-region behavior | Possible, but requires careful history and rebase handling | Often a strong fit for independent/offline updates |
| Main correctness challenge | Transformation functions and operation ordering | Data type semantics, metadata, causal tracking, and compaction |
| Resource profile | Can keep metadata relatively compact; server sequencing may bottleneck | May carry additional identifiers/tombstones, especially for sequences |
| Best fit | Centralized collaborative editing with a clear sequencing service | Decentralized or offline-first collaboration with suitable merge semantics |
| Important caveat | Incorrect transforms can lose intent or diverge | Convergence does not guarantee intuitive results or resolve authorization |

Neither approach is universally superior. Compare concrete libraries and data types against required offline behavior, supported editing operations, persistence, interoperability, metadata growth, and operational maturity. For example, a text CRDT is not automatically a good model for a spreadsheet or rich-text document.

## Design Checklist

- State the latency objective and whether it is a target or a hard deadline.
- Identify authoritative durable state separately from live connection state.
- Define delivery, acknowledgment, ordering, replay, and cursor semantics.
- Make retries safe with stable IDs, idempotency, or deduplication.
- Bound connections, buffers, message sizes, fan-out, and retry rates.
- Plan for disconnect, reconnect storms, stale presence, and lost notifications.
- For collaboration, specify conflict semantics, operation versions, snapshots, and compaction.
- Measure end-to-end freshness, not only transport availability or queue depth.

## Worked example: A chat recipient reconnects after being offline

A typing indicator should expire when its connection lease expires; storing it as permanent history would leave stale “typing” state. A message, by contrast, is durable: after reconnect, the client asks for messages after its last acknowledged sequence and can safely retry delivery using message IDs. The live socket improves latency but is not the record of truth.

| State | Lifetime and source | Reconnect behavior |
|---|---|---|
| Typing indicator | Ephemeral lease | Expires without replay. |
| Chat message | Durable conversation log | Catch up from last acknowledged position. |

---

## Chapter check

Before moving on, answer these questions without relying on the wording of the lesson:

1. Why is presence usually a lease rather than a durable fact?
2. What must an offline catch-up protocol identify to avoid gaps or duplicates?
3. When would OT or a CRDT be a better fit than a single-writer document model?

Separate “currently connected” from “must never be lost,” and design reconnect behavior around durable identifiers and acknowledgments. Continue with [practice exercises](./practice.md) and [interview scenarios](./mock.md).
