# Modern Web Communication: Practice

## Answer key

### 1. Why does polling add load?
Even with no new data, each interval incurs HTTP/TCP and application work.

### 2. How does long polling improve polling?
The server holds the request until an event or timeout, reducing empty responses and potentially lowering update latency.

### 3. Is SSE bidirectional?
No. It provides server-to-client events. The client uses ordinary HTTP requests for separate writes.

### 4. What is needed after a WebSocket reconnect?
Authentication/session state, last-sequence or cursor recovery, deduplication, and heartbeat/timeout handling.

### 5. What does gRPC provide beyond REST?
Typed generated schemas, protobuf encoding, HTTP/2 multiplexing/streaming, deadlines, metadata, and cancellation semantics.

### 6. Are REST and gRPC interchangeable?
No. REST is suitable for resource-oriented public APIs and caches; gRPC is stronger for typed internal RPC and streaming.

### 7. What does idempotency protect in push systems?
It prevents retry or replay duplication from producing duplicate application side effects.

## Exercises

1. Design polling intervals and backoff for a notification panel.
2. Specify missed-event handling for SSE using `Last-Event-ID`.
3. Choose a pattern for stock ticks, chat, and file download.
4. Explain one capacity advantage and one security concern of WebSockets.
5. Draft REST external and gRPC internal interfaces for an order system.
