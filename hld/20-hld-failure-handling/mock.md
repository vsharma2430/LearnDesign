# Failure Handling: Real-World Interview Q&A

## Scenario: Downstream inventory is intermittently slow

**Interviewer:** Checkout requests block on inventory calls that sometimes take several seconds. What would you change?

**Candidate:** I would establish an end-to-end checkout deadline and assign a smaller budget to inventory. Use bounded concurrency and a circuit breaker to avoid tying up all request threads. For operations that can be asynchronous, enqueue a durable reservation workflow and return a pending state; for synchronous checkout, fail clearly within the budget rather than waiting indefinitely. Retries should be limited to safe transient failures and use an idempotency key.

I would measure inventory latency percentiles, timeout rate, breaker state, in-flight work, and user conversion impact. A cache may help availability reads but cannot replace an authoritative reservation.

## Scenario: Workers duplicate a job during restart

**Interviewer:** A worker is restarted while processing a job, and the queue redelivers it.

**Candidate:** Assume at-least-once delivery. The handler should be idempotent using a stable job ID and durable completion record or unique constraint. Acknowledge only after the side effect is committed. If the side effect and completion record are separate systems, use an outbox/inbox or reconciliation strategy. Graceful shutdown drains/checkpoints when possible, but correctness cannot rely on that path.

## Scenario: Planned deployment causes request failures

**Interviewer:** Deployments intermittently return errors from instances being terminated.

**Candidate:** Implement readiness removal before process termination, allow load-balancer propagation, stop accepting new requests, and give in-flight work a bounded drain period. Clients and gateways need appropriate retry behavior for idempotent operations. Check termination grace periods against request/job duration. Test forced termination too, and alert on shutdown timeout, connection resets, and deploy-correlated error rate.
