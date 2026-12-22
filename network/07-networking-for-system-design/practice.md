# Networking for System Design: Practice

## Answer key

### 1. What is a CDN's main networking benefit?
Serving cached content from locations near users, reducing RTT and origin bandwidth/load.

### 2. What must be set before caching personalized API responses?
A safe cache key and policy for cookies/authorization, privacy, and per-user variability.

### 3. L4 versus L7 load balancing?
L4 routes on IP/TCP/UDP; L7 can inspect HTTP/gRPC and route by application attributes.

### 4. Why is a TCP health check insufficient?
The listener can respond while application dependencies, database pools, or request processing are unhealthy.

### 5. Reverse versus forward proxy?
A reverse proxy represents backend services to clients; a forward proxy represents clients to destinations.

### 6. Name five latency sources.
Propagation, transmission, queueing, TLS/TCP setup, proxy processing, retransmission, and cross-region hops.

### 7. Why bound retries?
Retries can amplify load and turn partial outages into storms.

## Exercises

1. Trace a browser image request across DNS, CDN, LB, service, cache, and origin.
2. Choose L4 or L7 routing for WebSocket and HTTP path routing; justify.
3. Define a health check for an app that depends on PostgreSQL and Redis.
4. Identify three network bottlenecks for a cross-region checkout.
5. Add deadlines, cache, and retries to a request flow without causing duplicate writes.
