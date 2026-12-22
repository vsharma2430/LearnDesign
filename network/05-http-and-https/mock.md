# HTTP and HTTPS: Mock Interview

**Q1: An HTTPS login works in the browser but API clients reject it. Why?**  
Likely certificate trust, hostname mismatch, TLS version/cipher, or custom proxy root configuration. Browsers may have a CA or enterprise trust store that CLI/API runtimes do not share.

**Q2: An endpoint is secure with HTTPS. Can it also expose sensitive data in logs or caches?**  
Yes. TLS protects network transport, not application logs, browser caches, CDN storage, proxy policies, or server memory. Layered controls and data minimization are still required.

**Q3: Why is GET not always safe in practice?**  
HTTP semantics say it should not cause application state changes, but incorrect implementations or side-effecting monitoring agents can violate that contract. Cache, audit, and authorization controls still apply.

**Q4: 429 versus 503: which status does the client need?**  
429 means the caller is being rate-limited and may need backoff/retry after `Retry-After`. 503 means the service is temporarily unavailable and should be retried according to server guidance or health.

**Q5: Why multiplex HTTP/2 streams over one TCP connection?**  
It avoids separate TCP connection overhead and enables many logical requests to share one transport, but packet loss in the TCP stream can delay independent HTTP/2 streams.

**Q6: Why might an HTTP/3 migration improve latency and still fail in production?**  
QUIC 0-RTT/1-RTT setup can reduce handshake time and stream loss can improve HOL, but UDP may be blocked or poorly handled by devices; monitoring, load balancers, and middleboxes must support it.

**Follow-up: Why use an idempotency key for POST?**  
Network retries can duplicate a POST if the client cannot tell whether an earlier result reached the server. A server-scoped idempotency key maps retry values to the original response or state change.
