# Transport Layer

## Chapter orientation

> **The central question:** Which delivery semantics should an application rely on, and what work remains in the transport and application layers?

Compare ports, connection state, loss recovery, flow control, congestion control, and application-level exactly-once behavior.

## Ports and socket endpoints

The transport layer multiplexes data for applications. A **port** is a 16-bit number identifying an application endpoint, while a **socket** is the transport endpoint associated with protocol, local address/port, and for connections the remote address/port. Ports 0–1023 are well-known/system ports, 1024–49151 registered, and 49152–65535 commonly dynamic. Port numbers do not by themselves identify security; firewall policy and process ownership still matter.

The tuple for TCP/UDP is protocol plus source IP/port and destination IP/port. This lets a server accept many connections to one listening port while each connection has a unique source tuple.

## TCP overview

**TCP** is a connection-oriented, ordered, reliable byte stream. It detects loss and duplication, retransmits lost bytes, acknowledges received data, and provides flow and congestion control. Reliability is per transport stream, not an application-level guarantee: if a process crashes or an application loses its buffer, TCP does not reconstruct higher-level semantics.

| TCP concept | Purpose |
|---|---|
| Sequence numbers | Order bytes and detect gaps/duplicates |
| ACK | Confirm bytes received in sequence |
| Sliding window | Bound outstanding data by peer capacity |
| Retransmission | Recover lost packets |
| Flow control | Protect receiver buffers |
| Congestion control | Avoid overwhelming network bottlenecks |

**UDP** is connectionless and provides no delivery, ordering, or duplicate guarantees; it mainly adds ports, datagram boundaries, optional checksum, and minimal overhead. QUIC can add reliability and encryption on UDP.

| Property | TCP | UDP |
|---|---|---|
| Delivery | Reliable, ordered | No delivery guarantee |
| Connections | State plus handshake | No transport handshake |
| Head-of-line | Byte-stream ordering can block later bytes | Application/datagram order is independent |
| Typical use | HTTP, databases, file transfer | DNS, metrics, real-time media |
| Trade-off | Recovery and state overhead | Lower overhead, application-defined recovery |

## TCP connection lifecycle

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Server
    C->>S: SYN, initial sequence ISN_C
    S->>C: SYN-ACK, ISN_S
    C->>S: ACK
    C->>S: Application data
    C->>S: FIN
    S->>C: ACK
    S->>C: FIN
    C->>S: ACK
```

The **three-way handshake** establishes ISNs and connection state. The SYN consumes a sequence; SYN-ACK and ACK follow. The handshake can fail because of route, firewall, SYN backlog, or server process problems. SYN-ACK does not prove the application is ready to answer.

Termination normally uses FIN exchange in both directions: active closer FIN/ACK, peer FIN/ACK. TCP also has a timeout/time-wait state for preventing delayed packets from corrupting a later connection. RST can terminate immediately and is normal in some reset/rejection scenarios.

### Sequence numbers and sliding window

Sequence numbers identify bytes in the stream. ACK number indicates the next sequence the receiver expects, not merely “packet received.” A **sliding window** allows multiple bytes to remain unacknowledged; advertised window reflects receiver capacity, and congestion window reflects network capacity. Effective outstanding data is constrained by both.

Loss is detected by timeout or duplicate ACK indications. Retransmission may send the missing segment; if congestion is severe, TCP reduces its sending rate and probes for recovery. Fast recovery and congestion algorithms vary between implementations.

## Choosing a workload

Use TCP for ordered, loss-sensitive transfers such as HTTP, database protocols, and file transfer. Use UDP where latency or datagram semantics dominate and the application can tolerate or implement loss handling. QUIC is UDP-based but provides streams, transport reliability, and TLS in modern HTTP/3 deployments. “No handshake” UDP is attractive, but application protocols may need their own heartbeats, replay protection, and retransmission.

