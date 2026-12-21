# Error Handling and Reliability — Practice

For each situation, identify what the caller can do next and what the system
can safely claim happened.

## Error contracts

### 1. How should invalid user input differ from an unavailable database?

**Answer:** Invalid input is normally a caller-correctable outcome; report
which field or rule failed without exposing internals. Database unavailability
is a dependency failure that may be transient; return or propagate a
service-level failure the caller can handle. The exact exception or result
type should follow the language and application conventions.

### 2. When is a result type a reasonable choice?

**Answer:** When failure is an expected alternative callers should handle
explicitly, such as parsing or a business-rule rejection. An exception may be
more appropriate for unexpected failures or cross-layer propagation, depending
on the language. Neither mechanism should hide failures or invite callers to
ignore them.

### 3. When should a layer catch an exception?

**Answer:** When it can recover, add meaningful context, translate at a
boundary, or perform required cleanup. Avoid empty or overly broad catches.
When rethrowing, preserve the cause and useful context rather than replacing
it with a generic message.

### 4. What information belongs in an external error response?

**Answer:** Enough to explain the caller-visible outcome and next step, not
stack traces, secrets, or internal infrastructure details. Operators can use
safe structured logs and correlation identifiers for diagnosis.

## Retry and request identity

### 5. Design a retry policy for a transient network failure.

**Answer:** Retry only a failure classified as transient, use a small bounded
attempt count and total deadline, apply backoff with jitter, and stop if the
budget is exhausted. Ensure the operation is safe to repeat and avoid
independent retry loops in multiple layers that multiply load.

### 6. Which failures should not be retried unchanged?

**Answer:** Invalid input, authorization failures, and permanent business
rejections normally need a changed request or condition. Repeating them
unchanged adds load without improving the outcome.

### 7. A payment request times out after the provider may have charged the card. What next?

**Answer:** The result is uncertain; a timeout does not prove that the charge
did not occur. Retry with the same stable idempotency key if the provider
supports it, query by request identity, or reconcile before issuing a new
logical charge.

### 8. Why is an idempotency key alone not sufficient?

**Answer:** The service must durably and safely associate the key with the
operation and its outcome. Concurrent requests with the same key must not
both perform the side effect, and a crash must not lose the record while
leaving the external effect completed. Durable claims, provider support, and
reconciliation are part of the design.

### 9. Why can retry policies amplify an outage?

**Answer:** Many clients may retry together, increasing load on an already
unhealthy dependency. Backoff and jitter spread attempts; attempt and time
bounds cap work. Retries configured at several layers can multiply total
calls, so the overall retry budget matters.

## Timeouts and circuit breakers

### 10. Why propagate a deadline through nested calls?

**Answer:** If each nested operation starts a fresh full timeout, total request
time can exceed the caller's budget. A shared deadline or remaining time
prevents each layer from spending more than the overall allowance.

### 11. What does a timeout tell you about a remote write?

**Answer:** Only that the caller did not receive a result in time. The remote
operation may have completed. For side effects, treat the outcome as
uncertain and use request identity, query, or reconciliation before
repeating.

### 12. Describe the circuit-breaker states.

**Answer:** Closed allows calls while tracking failures. After a threshold it
opens and rejects quickly or uses a defined fallback. After a wait it becomes
half-open, permitting a limited probe. Probe success can close it; failure
can reopen it.

### 13. How do retries and circuit breakers differ?

**Answer:** Bounded retries try again for a transient error. A breaker
suppresses repeated calls when failures persist, limiting further damage and
fast-failing callers. They can complement one another but need coordinated
budgets.

### 14. When is a fallback unsafe?

**Answer:** When it changes business meaning without the caller knowing, such
as returning stale or partial data as if it were current and complete. State
the fallback semantics and expose an error when no safe alternative exists.

## Observability

### 15. Create a safe structured log for a failed order request.

**Answer:** Include fields such as event name, safe order identifier, operation,
dependency or error category, outcome, and correlation ID. Exclude payment
credentials, access tokens, and unnecessary personal data. Sanitize
untrusted text and choose severity based on impact.

### 16. How do logs, metrics, and traces differ?

**Answer:** Logs record individual contextual events; metrics summarize
counts, error rates, latency, or queue depth over time; traces connect work
across components and help locate latency or failure. Correlation identifiers
can link records but should not contain secrets.

### 17. Should a dependency failure make a service's liveness check fail?

**Answer:** Not automatically. Liveness asks whether the process can keep
running; readiness asks whether it should receive work. Treating every
dependency outage as non-live can trigger restarts without repairing the
dependency.

## Design review exercise

### 18. An order API catches every exception and returns HTTP 200 with `{ "ok": false }`. What concerns do you raise?

**Answer:** It hides distinctions among validation, transient dependency
failure, and programming defects; clients may treat failure as success.
Translate known outcomes into accurate boundary responses and preserve
unexpected failures for diagnostics and appropriate error handling.

### 19. What should a retry policy specify besides attempt count?

**Answer:** Which errors qualify, backoff and jitter, an overall deadline,
whether the operation is repeat-safe, how exhaustion is reported, and where
the policy lives so that retries do not multiply across layers.

### 20. What is your reliability checklist?

**Answer:** Classify failures by caller action, preserve context, bound
waiting and retries, treat side-effect timeouts as uncertain, define
idempotency and recovery, use breakers only with meaningful fallback/error
behavior, and expose actionable signals without logging secrets.
