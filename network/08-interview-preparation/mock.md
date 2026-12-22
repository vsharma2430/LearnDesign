# Networking Interview Preparation: Mock Interview

**Q1: Explain an HTTPS request from browser to database.**  
DNS resolves, OS chooses a route, TCP/QUIC establishes transport, TLS authenticates and encrypts, HTTP reaches CDN/LB/proxy, application validates and calls cache/database, and the response reverses boundaries. Mention TLS, timeouts, and network failures at each hop.

**Q2: The application sees packet loss. Is that TCP or DNS?**  
Packet loss is transport/network evidence, not necessarily application/DNS. Check DNS answers, route, retransmits, RTT, packet loss, and server health.

**Q3: Can TCP guarantee exactly once?**  
No. It guarantees ordered reliable byte delivery within a connection if endpoints survive. At-least-once retries and application crashes require IDs or transactional logic.

**Q4: When would you choose UDP for a workload?**  
When datagram semantics or low overhead matter and the application tolerates loss or adds a fit-for-purpose acknowledgment/replay protocol. Live sensor or media streams are common examples.

**Q5: What is more important for a system design: bandwidth or RTT?**  
It depends. Small interactive requests can be RTT/handshake dominated; large transfers are bandwidth and congestion dominated. Analyze message size and round trips.

**Q6: How would you diagnose a 504 but not a 404?**  
A 504 indicates gateway-upstream timeout or routing; 404 is HTTP application semantics that resource was not found. Trace LB/service logs, upstream reachability, DNS, pool pressure, and latency.

**Scenario: Interviewer: “A global app has high latency.”**  
Measure DNS, TLS, edge, origin, service, and database RTT separately. Test cache hit/miss, regional placement, TCP loss, connection reuse, payload size, and serial dependencies. Fix with measurement-backed changes rather than adding components blindly.
