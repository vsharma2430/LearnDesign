# HTTP and HTTPS: Practice

## Answer key

### 1. How do HTTP methods differ from status codes?
Methods express the intended operation on a target. Status codes report the result. A POST may return 201, 202, or 400 depending on outcome.

### 2. Why is PUT more retryable than POST?
PUT is idempotent: repeating replacement should lead to the same representation. POST is not inherently idempotent and may create duplicate resources.

### 3. What does 401 versus 403 communicate?
401 indicates authentication is missing or failed. 403 indicates the authenticated principal is not authorized.

### 4. What is the role of a cookie?
Carry client state such as a session ID. Server-side session state and cookie settings determine security and expiry.

### 5. Does TLS provide application authorization?
No. It authenticates encrypted transport identities, depending on certificate validation. Authorization is application-level.

### 6. What happens in an HTTPS handshake at a high level?
Endpoints negotiate TLS, validate server identity, exchange key evidence, derive traffic keys, and establish encrypted HTTP transport.

### 7. Which protocol reduces request head-of-line blocking most?
HTTP/3 with QUIC isolates streams from some transport loss, although network congestion and application dependencies can still delay work.

## Exercises

1. For create/update/delete operations, choose GET, POST, PUT, and DELETE and explain idempotency.
2. A request returns 502 after 30 seconds. Distinguish gateway, upstream, and timeout causes.
3. Design cookie flags for a session cookie.
4. Explain why HTTP/2 is faster for six small resources but can still block on TCP loss.
5. State one benefit and one deployment risk of HTTP/3.
