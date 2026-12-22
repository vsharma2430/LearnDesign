# Transport Layer: Mock Interview

**Q1: An API times out after connecting. Could TCP handshakes succeed while requests fail?**  
Yes. SYN/SYN-ACK/ACK establishes transport but says nothing about application listeners, thread pools, TLS, authentication, or dependencies. Check server accept and application logs after confirming ports.

**Q2: A TCP connection retransmits. What might it indicate?**  
Packet loss, an overloaded link/device, asymmetric routing, MTU/fragmentation issues, or endpoint performance. Retransmission is a symptom, not a diagnosis. Inspect loss counters and RTT, not just retransmission rate.

**Q3: Why might UDP be chosen for gaming or live telemetry?**  
Newer samples may matter more than delayed old ones. UDP avoids TCP blocking old bytes behind loss, but the application needs sequence, replay, authentication, and sometimes selective recovery handling.

**Q4: TCP has a sliding window of 10 MB. Why isn't it always full?**  
The peer advertised window, congestion window, bandwidth-delay product, and receiver/application processing can constrain it. A 10 MB window does not create 10 MB of bandwidth.

**Q5: A packet is received twice. Does TCP always deliver twice?**  
No. TCP detects duplicate sequence ranges and normally suppresses duplicate application delivery. At-most-once application semantics require an application/transaction id as TCP is a connection transport.

**Scenario: A DNS server uses TCP during a large response. Why?**  
DNS commonly uses UDP for small queries, but TCP is used for large responses, truncation retry, or zone transfer. The protocol fallback is a trade-off between overhead and guaranteed byte transfer.

**Follow-up:** Why might HTTP/3 be resilient to a packet loss? QUIC separates streams so loss in one stream may not block independent streams, reducing head-of-line blocking among HTTP/2 streams on one TCP connection.
