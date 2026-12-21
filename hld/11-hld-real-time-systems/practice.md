# Real-Time Systems: Practice Questions and Answers

Use these questions to check that you can turn real-time product expectations into explicit state, delivery, and recovery guarantees. “Fast” is not a delivery guarantee: explain what is durable, what may be dropped, and how clients recover.

## 1) Presence and typing indicators

### Why should online status usually be based on leases rather than a permanent `online=true` flag?

**Answer:**

A process or network can fail without sending a clean disconnect event. A lease expires after missed heartbeats, so crashed gateways eventually stop appearing online. Register each connection separately and aggregate to user status, since a user may have several devices. The result is approximate: the lease duration trades faster failure detection against false offline status during temporary network delay.

### Should typing indicators be stored with chat messages?

**Answer:**

Usually not. Typing is ephemeral and high-volume; store it as short-lived presence state or a transient signal with an expiration. Coalesce repeated updates and rate-limit them. Durable message history should contain user-authored messages, not every heartbeat or typing transition.

## 2) Chat message storage

### A sender times out after submitting a message and retries. How do you avoid duplicates?

**Answer:**

The client sends a stable idempotency key for the logical send. The service stores that key with the canonical message and returns the same message ID on retry. Deduplication must be durable for at least the retry/replay period. A gateway acknowledgment alone is not enough; the service should acknowledge “accepted” only after the message is durably committed.

### Why persist a message before broadcasting it?

**Answer:**

If the service broadcasts first and crashes before persistence, recipients may see a message that cannot be recovered or shown in history. Persist-first makes the database authoritative. An outbox or equivalent durable event handoff then propagates the committed message to live gateways. Duplicate notifications are handled by message ID.

### How would you define ordering for a group conversation?

**Answer:**

First confirm that a stable total order within each conversation is a product requirement. If so, assign a per-conversation sequence at an authoritative write boundary or use storage that provides a stable order for that partition. Do not rely solely on client timestamps or assume wall clocks are synchronized. Avoid global ordering across unrelated conversations.

## 3) Offline message delivery

### A push notification provider reports success. Is the message delivered?

**Answer:**

Not necessarily. Provider acceptance may only mean the notification was queued; it can be delayed, collapsed, or dropped, and the app may not fetch the content. The durable message store remains authoritative. On reconnect, the client syncs from a cursor and deduplicates by message ID. Define separate states for server acceptance, device receipt, and user read if the product needs them.

### What happens if a client crashes after applying a sync page but before saving its cursor?

**Answer:**

It may fetch the same page again. The client should apply messages idempotently using stable IDs, then persist its cursor after successful application. If a cursor is saved before applying data, a crash can skip messages. For deleted content, represent deletion in a way sync can convey, such as a tombstone or deletion event.

## 4) Connection management

### How would you prevent a reconnect storm after a gateway fleet restart?

**Answer:**

Use exponential backoff with randomized jitter, server-side admission control, and bounded authentication/registration work. Drain gateways gracefully during planned deployments and stagger reconnects. Monitor connection attempts and establishment latency, not just active connection count. A shared registry must use expiring leases so crashed gateway mappings disappear.

### What should happen when a client cannot keep up with outbound updates?

**Answer:**

Bound per-client buffers. Coalesce or drop replaceable state such as cursor position or typing status, but do not silently discard durable chat messages. For important events, signal the client to resynchronize or disconnect it and let it recover from a cursor. Unbounded buffering turns one slow client into gateway memory pressure.

### Compare WebSockets, SSE, and long polling for a browser collaboration app.

**Answer:**

| Option | Useful when | Limitation |
|---|---|---|
| WebSocket | The app needs bidirectional, frequent low-latency updates | Requires application-level replay, backpressure, and connection lifecycle handling |
| SSE | Updates are primarily server-to-browser and commands can use HTTP | One-way stream; proxy buffering and idle timeouts require configuration |
| Long polling | Broad HTTP compatibility matters and updates are infrequent | Held-open requests and repeated reconnects increase resource and latency overhead |

Whichever transport is chosen, persist important operations and support reconnect recovery.

## 5) Real-time leaderboards

### A score event is processed twice. How can the leaderboard avoid counting it twice?

**Answer:**

Give each score event a stable unique ID and persist deduplication state atomically with the score update, or use an idempotent aggregate keyed by event ID. A retry must reuse the same ID. If the score update and event ledger are written separately, a crash between them can still cause loss or duplication; use a transaction, outbox, or replayable projection.

### When is an approximate leaderboard acceptable?

**Answer:**

When product requirements tolerate bounded staleness or rank error, such as exploratory global rankings at extreme scale. State whether top-N or rank is approximate, how stale it may be, and how ties are resolved. Exact prize/eligibility decisions may require authoritative recomputation or a final exact check rather than trusting an approximate cache.

### Why is merging shard-local top-100 lists not always enough to answer global rank?

**Answer:**

Those candidates may help produce a global top-N, but exact rank for an arbitrary player requires knowing how many players across all shards exceed that score under the tie-break rule. A player outside each shard’s local candidate set may still affect counts or global boundaries. Exact rank needs appropriate global counts/indexing or coordinated aggregation.

## 6) Real-time collaboration

### What needs to be in a collaborative operation?

**Answer:**

At minimum: document ID, stable operation ID, actor, operation payload, and a base version or causal context. The service authenticates and authorizes the operation, then sequences or merges it according to the chosen consistency model. Persist accepted operations before durable acknowledgment, and make duplicate submission safe.

### How should a reconnecting editor catch up?

**Answer:**

The client sends its last known version. The service replays later operations if they are retained; otherwise it returns a snapshot and the operations after that snapshot. The client applies changes idempotently and validates document authorization. Snapshots reduce replay time but must be consistent with their recorded version.

## 7) Operational Transformation

### Two users insert text at the same position. What does OT do?

**Answer:**

The server or collaboration layer deterministically orders the concurrent operations and transforms one operation’s position relative to the other. Both clients must ultimately apply equivalent transformed operations and reach the same document. The tie-break must be deterministic and tested; simply broadcasting each original operation can yield different results on different clients.

### What makes OT difficult to implement correctly?

**Answer:**

Transformation rules must preserve intent and convergence across operation pairs, combinations, retries, and concurrent edit sequences. Rich text adds formatting ranges, embeds, deletes, and undo/redo. A server sequence simplifies the problem but becomes a per-document coordination boundary. Test permutations and reconnection/rebase behavior, not just the happy-path insert.

## 8) CRDTs

### Does a CRDT guarantee that the final document is intuitive?

**Answer:**

No. A CRDT is designed to converge under its assumptions, but the chosen data type determines how concurrent changes are resolved. A last-writer-wins register can deterministically discard one user’s value; a sequence CRDT may have non-obvious concurrent insertion order. Select operations and tie-breaking based on user expectations, then test those semantics.

### What operational problem can CRDT tombstones create?

**Answer:**

Deleted elements may need tombstones or causal metadata so replicas can merge delayed updates safely. That metadata can grow over time. It cannot be removed arbitrarily while an old replica might still send operations that refer to it. Compaction needs a safe replica frontier, bounded offline policy, or snapshot/reinitialization strategy.

### Choose between OT and CRDT for an offline-first whiteboard.

**Answer:**

I would compare concrete operation semantics, not just labels. CRDTs are often a strong fit for independent offline updates and multi-region merging, provided the selected types model shapes, deletes, ordering, and metadata growth. OT can work but needs robust causal history and rebase behavior for disconnected edits. In both cases, authorization, durable operation IDs, snapshot recovery, and validation are still required.

## Quick review checklist

- What is the durable source of truth?
- What exactly does each acknowledgment mean?
- Can a client safely retry after an unknown outcome?
- How does a client find missed changes after disconnect?
- Which updates can be coalesced or dropped, and which cannot?
- Is ordering global, per user, per conversation, or per document?
- Are ranking or collaboration results exact, approximate, or eventually consistent?
- How are logs, cursors, snapshots, and CRDT metadata retained and compacted?
