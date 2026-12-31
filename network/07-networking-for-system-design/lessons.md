# Networking for System Design

## Chapter orientation

> **The central question:** Where do network boundaries, latency, failures, and retries affect a distributed service's behavior?

Identify each hop and trust boundary, then state the timeout, consistency, recovery, and observability choice at that boundary.

## Network components

A system design must identify every network boundary: client-to-DNS, DNS-to-edge, edge-to-load balancer, load balancer-to-service, service-to-cache/database, service-to-queue, and cross-region links. Different boundaries have distinct latency, failure, trust, encryption, and observability.

### CDNs

A **CDN** caches and serves content from edge locations near users. It reduces origin load and RTT, supports TLS and DDoS filtering, and can accelerate large/static or programmable dynamic content. Cache key, invalidation, TTL, origin shields, signed URLs, cookies, and personalized responses determine correctness.

| Use | Benefit | Caution |
|---|---|---|
| Static assets | Lower latency, origin offload | Stale cache, purge delay |
| API with public cache | Reduced load | Personalization/private headers |
| Streaming | Regional scale | Key rotation, chunk availability |
| Dynamic edge logic | Reduced RTT | Added consistency/control complexity |

### Load balancers

Load balancers distribute traffic across targets. L4 load balancing routes IP/TCP flows without application visibility; L7 routes HTTP methods, hosts, paths, headers, cookies, or gRPC metadata. Key strategies include round robin, weighted least connections, consistent hashing, and health-aware routing.

| Concern | L4 | L7 |
|---|---|---|
| Visibility | IP/TCP/UDP | HTTP/gRPC/application |
| Routing | Host/port/flow | Host, path, header, cookie |
| TLS | Pass-through or terminate | Terminates/re-originates |
| Complexity | Lower | Higher but richer policy |

Health checks must distinguish process readiness from connectivity. A passing TCP check may not prove database or dependency health. Draining and connection limits prevent connection churn. Layer 7 affinity may add sticky state and should not replace service-level state.

### Reverse proxies and forward proxies

A **reverse proxy** represents backend servers to clients and may terminate TLS, route, cache, compress, limit connections, or shield origin. A **forward proxy** represents clients to destinations and is used for outbound policy, filtering, privacy, or enterprise control. Names describe orientation, not a universal implementation.

### API gateways

An API gateway centralizes external API routing, authentication, authorization, schema or protocol translation, throttling, quotas, and observability. It can become a latency and availability bottleneck. Prefer lightweight gateway policy and keep domain logic in services where appropriate.

## Latency and bottlenecks

Network latency is the result of propagation (physical distance), transmission (bandwidth and message size), queueing (congestion or server backlog), processing (TLS, routing, proxies), and retransmission/recovery. Round-trip count is often more important than raw bandwidth for small requests.

```mermaid
flowchart LR
    B["Browser"] --> D["DNS"]
    D --> E["CDN/edge"]
    E --> LB["Load balancer"]
    LB --> P["Reverse proxy/service"]
    P --> C["Cache"]
    P --> DB["Database"]
    C -. miss .-> DB
```

Common bottlenecks are DNS/TLS setup, connection limits, queueing, cross-region dependencies, large response payloads, packet loss, and database calls in a request path. Adding parallel calls reduces serial wait but consumes capacity and requires deadlines.

## Browser to database request

1. Browser resolves DNS and selects an IP.
2. It establishes TCP and TLS (or QUIC), including certificate validation.
3. CDN/edge handles cache and WAF policy.
4. A load balancer routes to a healthy application instance.
5. A proxy/service authenticates and validates the request.
6. The service checks cache, then database or upstream APIs.
7. Response data is serialized and returned through the same network boundaries.

Practical performance controls include CDN caching, connection reuse, keep-alives, pagination/compression, regional placement, bounded retries, request deadlines, bulkheads, and timeouts. Network retries must be idempotent or guarded by an idempotency key.

