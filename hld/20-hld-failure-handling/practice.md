# Failure Handling: Practice Questions and Answers

## 1. What does a heartbeat tell you?

**Answer:** It indicates recent communication, not certainty that a process is healthy. A process may be paused or the network delayed. Combine heartbeats with leases, readiness checks, and fencing where ownership matters.

## 2. How do you choose a timeout?

**Answer:** Derive it from the end-to-end user deadline and dependency latency distribution, leave time for useful fallback/retry, and propagate the remaining budget. A timeout that is too long ties up resources; too short creates false failures.

## 3. How do you configure retries safely?

**Answer:** Retry only likely transient errors, use bounded exponential backoff plus jitter, respect deadlines, and require idempotency for mutations. Set a retry budget so retries do not dominate original traffic during an outage.

## 4. What is a circuit breaker?

**Answer:** It temporarily stops calls to a dependency after repeated failures, then probes recovery in a half-open state. It protects caller resources but should be tuned to avoid flapping and should not hide persistent dependency failure.

## 5. What does graceful shutdown require?

**Answer:** Stop new traffic, finish or checkpoint in-flight work within a deadline, flush durable state, close connections, and exit. Correctness still must tolerate abrupt termination because shutdown hooks may not run.

## 6. How are liveness and readiness different?

**Answer:** Liveness asks whether a process should be restarted; readiness asks whether it should receive traffic. A slow shared dependency should not necessarily make every process fail liveness and trigger a restart storm.
