# Failure Handling

Failures are often ambiguous: a caller may time out after the server committed a request. Robust systems bound waiting, limit retry amplification, and make recovery visible. Define failure behavior for every dependency on the critical path.

## 1. Heartbeats and failure detection

Heartbeats are periodic signals that a process or connection is alive. Missed heartbeats indicate suspicion, not certainty: networks can be slow and processes paused. Short detection intervals improve reaction time but increase false positives and control traffic. Use leases with expirations for registrations such as presence or worker ownership, and fence stale owners so an old process cannot keep acting after a replacement takes over.

Failure detectors often use thresholds, rolling latency, or phi-accrual suspicion rather than a single missed packet. Separate liveness from readiness: a process may be running but unable to serve requests. Health checks should not cause synchronized restart storms or mark a whole fleet unhealthy because one shared dependency is briefly slow.

## 2. Timeouts, retries, and graceful shutdown

Set end-to-end deadlines and pass remaining time to downstream calls; otherwise nested timeouts add up beyond the user’s budget. Retry only transient failures, with bounded exponential backoff and jitter. Respect idempotency and retry budgets. Use circuit breakers to stop calls likely to fail and bulkheads to limit resource exhaustion across unrelated work.

Graceful shutdown removes an instance from new traffic, finishes or rejects in-flight work within a deadline, flushes durable state, closes connections, and exits. Long-running jobs need checkpointing or lease transfer. A force-kill fallback is still required, so correctness must not depend on shutdown hooks running.

```mermaid
sequenceDiagram
    participant LB as Load balancer
    participant S as Service
    participant Q as Queue
    LB->>S: Mark draining
    LB--xS: Stop new requests
    S->>Q: Finish or checkpoint work
    S->>S: Close connections before deadline
    S-->>LB: Ready to terminate
```

| Control | Protects against | Risk if misconfigured |
|---|---|---|
| Timeout/deadline | Hung or slow dependency | Too short creates false failures; too long ties up resources |
| Bounded retry + jitter | Transient errors | Retry storms and duplicate side effects |
| Circuit breaker | Repeated failing calls | Flapping or suppressing recovered service |
| Bulkhead | One workload consuming all capacity | Underutilization if limits are too tight |
| Graceful drain | Abrupt loss of in-flight work | Long shutdown or stuck deploys |

Observe failure rate, timeout rate, retry count, queue age, health transitions, and shutdown completion. Test process termination and network partitions, not just clean exceptions. See [practice.md](./practice.md) and [mock.md](./mock.md).
