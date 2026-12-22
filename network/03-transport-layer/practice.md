# Transport Layer: Practice

## Answer key

### 1. What uniquely identifies a TCP connection?
Protocol, local IP/port, and remote IP/port. Servers can distinguish connections sharing one listening address/port through the remote tuple.

### 2. Why is TCP called reliable if a server can crash?
TCP reliably transports bytes while both endpoints and connection remain valid. It cannot guarantee durable application state or processing after an endpoint crashes.

### 3. What does an ACK number mean?
It identifies the next in-order byte the receiver expects.

### 4. Explain flow versus congestion control.
Flow control protects the receiver from being overwhelmed; congestion control reduces/adjusts sending against packet loss, delay, or network bottlenecks.

### 5. Is UDP “unreliable” by design?
Yes, it does not guarantee datagram delivery, ordering, or duplicate suppression. An application may add reliability or may accept loss.

### 6. What happens in the TCP handshake?
Client SYN, server SYN-ACK, and client ACK establish sequence state and endpoints. Application data may follow.

### 7. Why does TCP expose ordered byte-stream behavior?
The receiver buffers and reorders bytes until missing gaps arrive, preventing application reads from observing packet-reordering gaps.

## Exercises

1. A client sends 4 KB, receives ACK for 2 KB, and advertised window is 1 KB. Which limit constrains more: receiver advertised window or congestion window, if congestion window is 512 bytes?
2. Choose TCP or UDP for video conferencing and justify with two trade-offs.
3. Describe a TCP handshake failure that looks like an application timeout.
4. Explain the difference between FIN and RST.
5. Give a workload where out-of-order delivery is acceptable even with TCP.
