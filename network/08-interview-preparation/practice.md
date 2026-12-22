# Networking Interview Preparation: Practice

## Answer key

### 1. Which questions test networking fluency?
Trace a request, explain encapsulation, calculate CIDR ranges, describe longest-prefix routing, and compare protocols by use case.

### 2. What does TLS authenticate?
Server identity through certificate validation and a proof tied to its private key. Client authentication may be optional and application authorization remains separate.

### 3. How does DNS differ from routing?
DNS maps names to records. Routing chooses paths for IP packets.

### 4. Why is TCP retransmission not application retry?
TCP retransmits lost bytes in the same connection; HTTP retries may execute the operation again and need idempotency.

### 5. How would you compare HTTP/2 and /3 in an interview?
State HTTP/2 multiplexing on TCP and TCP HOL; HTTP/3 moves HTTP semantics over QUIC/UDP with stream-level loss isolation and faster setup.

### 6. Which pattern is best for low-frequency server notifications?
Polling or SSE depending on latency and infrastructure. Polling is simplest; SSE reduces empty requests.

### 7. What is the key network boundary in a system design?
Where protocol, ownership, trust, addressing, or failure behavior changes.

## Exercises

1. Explain the layers involved in opening `https://shop.example.com/orders`.
2. Calculate hosts and range for `192.168.50.64/26`.
3. Trace DNS, TCP/TLS, LB, service, cache, and database.
4. Compare TCP/UDP for live telemetry and file transfer.
5. In 60 seconds, answer “Why can HTTP/2 still block?”
6. Describe three network failures for a CDN-missed request.
7. Write a five-sentence answer comparing WebSocket and SSE.
