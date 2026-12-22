# Modern Web Communication: Mock Interview

**Q1: Real-time analytics has 10,000 users. Polling or SSE?**  
SSE is often better for server→client updates because a persistent stream avoids repeated HTTP setup and empty polls. It requires connection capacity, buffering, reconnect cursors, and proxy timeout planning.

**Q2: WebSocket sends stop when mobile switches networks. How recover?**  
Authenticate/reconnect, resume from a last sequence or snapshot, deduplicate, and handle server-side disconnect cleanup. Heartbeats detect silent failures while application-level timeout policies account for mobile transport.

**Q3: gRPC is HTTP/2. Should it replace every REST API?**  
No. REST and JSON suit browser/public/cache use; gRPC suits typed internal services and streaming. Consider gateway support, observability, schema governance, compatibility, and clients.

**Q4: SSE is one-way. How does the client send acknowledgments or writes?**  
Use normal HTTP POST/PUT requests or another request channel. Do not assume acknowledgments are part of SSE unless added as application protocol.

**Q5: Can WebSocket guarantee exactly-once messages?**  
No. The WebSocket transport can deliver framing reliably, but reconnects and application failures allow duplicate or missing state. Add ids, server state, transaction semantics, or replay.

**Scenario:** A chat server stores messages only in live WebSocket memory. What is missing? A durable database/event log, delivery status, replay cursor, offline queue, and at-least-once processing are needed. WebSockets optimize interaction; they are not the full consistency or durability architecture.
