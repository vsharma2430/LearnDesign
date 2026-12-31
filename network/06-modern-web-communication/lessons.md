# Modern Web Communication

## Chapter orientation

> **The central question:** Which communication pattern matches update frequency, delivery guarantees, and browser or device constraints?

Compare request-response, streaming, and bidirectional protocols by state, backpressure, reconnect, and replay requirements.

## Communication patterns

| Pattern | Client/server flow | Typical use | Trade-off |
|---|---|---|---|
| Polling | Client repeatedly asks | Low-frequency changes | Latency, empty requests, load |
| Long polling | Request held until change or timeout | Moderate compatibility | Reconnect churn; proxy timeout |
| SSE | Server pushes text events over HTTP | News, logs, progress | One-way; reconnection/state handling |
| WebSocket | Bidirectional persistent connection | Chat, games, collaboration | Upgrades/state; scaling/reconnect complexity |

**Polling** is simple and works through most HTTP infrastructure. A short interval wastes capacity and a long interval adds latency. Prefer conditional requests and ETags or server-aware backoff.

**Long polling** lets a client request updates and keeps it pending until a result or timeout. It reduces empty responses but requires efficient request cancellation, idempotent results, and proxy-ready timeouts.

**Server-Sent Events** uses a one-way HTTP stream carrying UTF-8 `event`, `id`, `retry`, and `data` messages. Browsers reconnect and can send `Last-Event-ID`; the application handles missed events and duplicate delivery. SSE does not provide arbitrary binary framing or bidirectional client push.

**WebSockets** establish an HTTP upgrade then provide full-duplex binary/text frames over a persistent connection. Applications need ping/timeout, heartbeat, reconnect, replay, authentication renewal, and backpressure policies. A load balancer must support upgrade and sticky/routing behavior as needed; WebSockets are stateful and consume per-connection resources.

## RPC and APIs

**gRPC** is RPC over HTTP/2. It uses Protocol Buffers for compact binary schemas and supports unary and streaming calls. Features include deadlines, metadata, cancellation, and generated client/server types. HTTP/2 and transport connectivity must be supported by intermediaries.

| REST | gRPC |
|---|---|
| Resource-oriented HTTP semantics | Operation-oriented RPC methods |
| Human-readable JSON common | Binary protobuf common |
| Broad browser/cache/proxy compatibility | Strong schema/tooling and streaming; browser support needs gRPC-Web or gateway |
| Flexible evolvability | Strict schemas and generated APIs |
| Connection per protocol behavior | Multiplexed HTTP/2 streams |

REST is often more accessible and cache-friendly for public APIs. gRPC is useful for low-latency internal service calls, strict interfaces, and streaming. REST and gRPC are not mutually exclusive: a gateway can expose REST externally and gRPC internally.

## Choosing a pattern

Choose polling for rare updates or simple compatibility; long polling for moderate compatibility and limited infrastructure; SSE for server→client event streams; WebSockets for frequent two-way interaction; REST for resource APIs and public caching; gRPC for typed internal RPC and stream demands.

## Distributed systems communication

No push channel guarantees exactly-once behavior without application deduplication. Define timeouts, retries, idempotency, backpressure, ordering, and reconnection semantics. Retries must use bounded backoff and jitter; refresh authentication and sequence cursors after reconnect.

Example: a collaborative document uses WebSockets for live keystrokes, REST for saving snapshots, a durable event stream for history, and SSE or polling for a low-interaction status panel. The live channel optimizes experience but should not be the sole durable source.

