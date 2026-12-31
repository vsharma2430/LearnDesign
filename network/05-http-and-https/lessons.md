# HTTP and HTTPS

## Chapter orientation

> **The central question:** How do HTTP semantics and TLS properties combine to create a safe, cacheable, and retryable web request?

Trace the request lifecycle, representation, security boundary, and retry behavior rather than treating a status code or transport as the whole protocol.

## HTTP fundamentals

HTTP is an application protocol where a client sends a request and a server sends a response. A request has a method, target, HTTP version, headers, optional body, and for HTTP/2 or /3 is transported through protocol frames rather than original text lines. A response has status, headers, optional body, and metadata such state and caching policy.

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Server
    C->>S: Request line/headers/body
    S-->>C: Status/headers/body
    C->>S: Subsequent request on a connection
```

HTTP is semantically structured for caches, intermediaries, and general clients. A TCP connection or HTTP/2 stream is not itself application session state. Sessions require cookies, tokens, or server/application state with defined expiry and security.

## Methods

| Method | Primary semantic | Safe | Idempotent |
|---|---:|---:|---:|
| GET | Retrieve representation | Yes | Yes |
| HEAD | Headers as GET without body | Yes | Yes |
| POST | Process or create data, often not idempotent | No | No |
| PUT | Replace target representation | No | Yes |
| PATCH | Apply partial changes | No | Usually not assumed |
| DELETE | Remove target representation | No | Yes |

Safe means should not alter server state; idempotent means repeated equivalent requests should have the same intended effect. Neither makes a request naturally secure. POST for a payment can create duplicate work unless an idempotency key exists.

## Status codes

| Range | Meaning | Examples |
|---|---|---|
| 1xx | Informational | 100 Continue, 103 Early Hints |
| 2xx | Successful | 200 OK, 201 Created, 204 No Content |
| 3xx | Redirection | 301, 302, 304 |
| 4xx | Client/request issue | 400, 401, 403, 404, 409, 429 |
| 5xx | Server-side failure | 500, 502, 503, 504 |

401 means authentication is missing or invalid; 403 means valid identity lacks authorization. 404 may hide existence for security, 410 says removal is intentional. 502 commonly means a valid gateway received an invalid/unresponsive upstream response; 503 means unavailable, often temporary. 504 means upstream timeout. Status should describe semantics, not merely a proxy's internal error.

## Headers, cookies, and sessions

Headers control representation, caching, routing, security, compression, and authentication. `Host` identifies the target virtual host; `Authorization` carries credentials; `Accept`/`Content-Type` describe representation; `Cache-Control` and `ETag` control cache behavior; `Set-Cookie` creates client cookie state.

Cookies carry a value with `Domain`, `Path`, `Expires`/`Max-Age`, `Secure`, `HttpOnly`, and `SameSite`. `Secure` helps transport but does not encrypt all application data in every context. `HttpOnly` blocks JavaScript access but does not stop all CSRF or cookie theft; `SameSite` reduces cross-site attachment but does not replace CSRF authorization on state-changing operations. Sessions should use unpredictable server-issued IDs, expiry, rotation after authentication, and secure storage.

## HTTPS and TLS

**HTTPS** is HTTP carried over TLS. TLS provides encryption in transit, server authentication through certificate validation, and integrity; it does not automatically prove application authorization or protect already compromised endpoints. Certificates bind a public key to names and are issued by trusted CAs or an organization-specific trust system.

The handshake negotiates protocol versions/ciphers, authenticates (normally server certificate), verifies signatures/key proofs, derives session keys, and starts encrypted application data. Modern TLS 1.3 is streamlined and encrypts more handshake metadata than TLS 1.2. A handshake failure can be certificate, trust, name, version/cipher, or network/timeout; a valid certificate does not guarantee the server's application behavior.

## Protocol evolution

| Protocol | Behavior | Trade-offs |
|---|---|---|
| HTTP/1.1 | Text protocol, persistent connections, queueing if shared | Simple, broad support; HOL/blocking and connection overhead |
| HTTP/2 | Binary multiplexed streams over one TCP connection | Efficient headers/connections; TCP loss can block streams |
| HTTP/3 | HTTP/2 semantics over QUIC/UDP | Independent streams, faster establishment/handshake recovery; more deployment variability |

HTTP/2 **header compression** and multiplexing reduce overhead but retain TCP transport head-of-line blocking. HTTP/3 uses QUIC on UDP, combines encryption and transport setup, and allows stream-level loss isolation. Adoption still depends on CDNs, clients, middleboxes, observability, and operational support.

