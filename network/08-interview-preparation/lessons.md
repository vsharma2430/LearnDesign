# Networking Interview Preparation

## Chapter orientation

> **The central question:** Can you explain network behavior precisely, trace it step by step, and state the relevant trade-offs?

Review concepts in packet traces rather than isolated definitions, and qualify guarantees by protocol and application behavior.

## Review plan

Use a five-part interview structure: define concepts, explain the packet/message lifecycle, compare alternatives, apply a scenario, and state trade-offs. Do not claim a protocol guarantees behavior it leaves to application code.

## 1. Network layers and data units

Review OSI/TCP-IP mappings and why a router processes IP packets while a switch processes Ethernet frames. Be ready to explain encapsulation, decapsulation, MAC/IP role changes, and practical exceptions such as NAT.

**Fast answer pattern:** “HTTP is application data; TCP provides a reliable byte stream and ports; IP routes packets; Ethernet carries frames on the local link.” Add a trace or diagram where useful.

## 2. Addressing and routing

Explain IPv4/IPv6, private/public scope, CIDR, longest-prefix routing, NAT, and DNS versus IP. Practice:

- Convert `/24`, `/26`, `/27`, and `/28` host ranges.
- Determine which of two routes wins.
- Explain off-subnet traffic uses a gateway.
- Trace source NAT and destination NAT.

| Scenario | Key result |
|---|---|
| Same subnet | Direct local frame/ARP or NDP |
| Other subnet | Send to configured gateway |
| Private host to public | Source NAT may rewrite |
| Public to service | Destination NAT/load balancer maps |

## 3. Transport

Define ports and sockets, TCP handshake/termination, sequence/ACK, window, retransmission, flow/congestion control, and UDP trade-offs. Be precise: TCP guarantees a byte stream to the application only for a connected, functioning transport; it does not guarantee durable application delivery or exactly-once side effects.

## 4. DNS trace

Trace a lookup through stub, recursive resolver, root, TLD, and authoritative server. Distinguish cache and TTL from authoritative propagation. Compare recursive and iterative resolution. Review A, AAAA, CNAME, MX, TXT, NS, SRV, and SOA.

## 5. HTTPS end-to-end

Trace DNS → TCP/QUIC → TLS certificate validation/key establishment → HTTP request/response. State TLS's encryption, integrity, and server-authentication properties and HTTPS's limits. Review HTTP methods/status, headers/cookies, HTTP/1.1 versus /2 versus /3.

```mermaid
sequenceDiagram
    participant B as Browser
    participant D as DNS
    participant S as Server
    B->>D: Resolve hostname
    D-->>B: IP address(es)
    B->>S: TCP/QUIC connection
    B->>S: TLS handshake
    B->>S: HTTP request
    S-->>B: HTTP response
```

## 6. Communication pattern comparison

| Pattern | Best when | Follow-up concern |
|---|---|---|
| Polling | Updates are rare/simple compatibility | Empty load and latency |
| Long polling | Moderately frequent update and broad HTTP compatibility | Timeouts/reconnect |
| SSE | Server sends UTF-8 events | Reconnect/cursor/replay |
| WebSocket | Frequent bidirectional data | State, backpressure, reconnect |
| TCP | Ordered loss-sensitive bytes | Head-of-line/latency/recovery |
| UDP | Datagram/flexible real-time | Application-level loss/reordering |

## 7. System-design review

State latency sources and identify network boundaries for CDNs, load balancers, reverse/forward proxies, API gateways, caches, databases, queues, and regions. Ask whether TLS terminates at each boundary, whether health checks measure readiness, whether retries are safe, and whether timeouts are bounded.

## Common answer traps

- “DNS finds the physical server” → DNS answers names to records; routing delivers packets.
- “TCP retries the HTTP request” → TCP retransmits transport bytes, not application request semantics.
- “HTTPS encrypts everything” → It protects transport but not application/log/cache compromise.
- “UDP has no response” → It provides no delivery or handshake guarantee, not a ban on acknowledgment protocols.
- “WebSockets are automatically durable” → frames and reconnect are separate from storage and replay.
- “Round-robin is load balancing by current load” → Many algorithms do not account for queue/load unless designed to.

