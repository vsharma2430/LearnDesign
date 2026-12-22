# Networking for System Design: Mock Interview

**Q1: Design an image delivery flow.**  
Use object storage as origin, CDN for caching and edge delivery, DNS/CDN routing for geographic reach, and signed URLs or tokens for private content. Set cache keys, TTL, purge strategy, fallback, and origin shields.

**Q2: Should every service be behind an API gateway?**  
Expose public APIs through one for consistent authentication, quotas, and routing. Avoid duplicating domain logic or requiring every internal call to traverse it. Gateways need autoscaling and failover.

**Q3: A load balancer distributes evenly but latency rises. Why?**  
Targets may have uneven queues, slow dependencies, connection churn, or unhealthy status passing a shallow check. Use readiness, least-queue/latency-aware strategy, per-target limits, and dependency-aware health.

**Q4: Repeated retries make a database outage worse. What changes?**  
Add bounded exponential backoff with jitter, idempotency keys, circuit breakers, deadlines, and bulkheads. Reuse connections and fail fast when capacity is unavailable.

**Q5: How do you identify network boundaries in a design?**  
Mark where process, address, trust, region, protocol, and ownership change. Each boundary needs policy, timeout, observability, encryption, and failure-mode definition.

**Scenario:** A chat API goes from one region to three. How will network design change? Add regional DNS/CDN/LBs, inter-region service and database replication, WebSocket connection affinity as needed, data residency, conflict policy, cross-region latency budgets, and failover testing.
