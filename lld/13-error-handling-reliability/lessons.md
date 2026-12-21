# Error Handling and Reliability — Lesson Notes

## Chapter orientation

> **The central question:** After an operation fails or times out, what does the caller know, and what is the safe next action?

Treat error handling as part of the operation contract. Classify failure by recovery, identify where errors change vocabulary, and distinguish a known rejection from an uncertain side effect before choosing retries, timeouts, or fallback behavior.

### Chapter map

1. **Classify failure by recovery** — connect each category to a safe next action.
2. **Exceptions and result types** — choose how expected and unexpected failures cross a call boundary.
3. **Error boundaries and information safety** — preserve diagnostic context without leaking secrets.
4. **Retries, backoff, and idempotency** — bound repeat attempts and prevent duplicate effects.
5. **Timeouts and deadlines** — bound waiting while acknowledging uncertain completion.
6. **Circuit breakers and fallbacks** — contain persistent faults without inventing success.
7. **Observability** — make failure and recovery visible to operators.
8. **Practical error-handling checklist** — review the full failure contract.


Reliable systems do not assume that every operation succeeds. They make
failures visible, classify them by what can be done next, limit the effect of
faults, and preserve important business invariants. A useful error design
answers two questions: what happened, and what is the safe next action?

## Classify failure by recovery

Design errors around caller action rather than around implementation detail.
A caller may correct input, retry later, use a fallback, ask a human, or stop.
Distinguish expected outcomes (such as validation failure or a missing record)
from unexpected failures (such as an invariant violation or programming bug).
Do not convert every failure into a generic success-shaped value: that hides
whether the requested work actually occurred.

| Failure kind | Example | Reasonable next action |
| --- | --- | --- |
| Invalid or unsupported input | Malformed date or unknown option | Return a useful validation error; let the caller correct it |
| Permanent business rejection | Account is not eligible | Report the decision; retrying unchanged input will not help |
| Transient dependency failure | Temporary connection reset | Retry selectively within a bounded policy |
| Timeout / unknown outcome | Remote call did not respond in time | Treat completion as uncertain; query or reconcile before repeating effects |
| Programming or invariant failure | Impossible internal state | Preserve diagnostics, alert appropriately, and avoid pretending success |

## Exceptions and result types

Exceptions are useful for failures that cross a call stack and are not ordinary
values in the chosen language or codebase. Checked exceptions, where supported,
must be declared or handled at compile time. Unchecked exceptions generally do
not require declaration and are often used for programming errors or failures a
caller cannot reasonably recover from at that immediate layer. Languages
differ, so follow their conventions and existing project style.

Result or error-value types make expected alternatives explicit in a function's
return contract. They are often a good fit when failure is an ordinary outcome
the caller must branch on, such as parsing or a business rule. Do not mechanically
wrap every possible failure in a result type if doing so obscures the normal
control flow.

| Choice | Makes failure visible where? | Often fits | Watch for |
| --- | --- | --- | --- |
| Exception | Through propagation and handlers | Exceptional or cross-layer failures | Broad catches can hide defects; preserve cause and context |
| Result / error value | In the return type and caller's branch | Expected alternatives callers must handle | Callers may ignore the error unless the type/API encourages handling |
| Status code / response | At an API boundary | Communicating outcomes to a client | Do not leak internal stack traces or sensitive details |

Catch an exception only when the current layer can recover, add meaningful
context, translate it to an appropriate boundary error, or perform cleanup.
Avoid empty catch blocks and broad catches that discard the cause. If you
rethrow, retain the original cause where the language allows it. Add context
once at a useful boundary rather than repeating the same message at every
layer.

## Error boundaries and information safety

Keep internal diagnostics separate from the message returned to an untrusted
caller. Logs may include an operation, safe identifiers, dependency name, and
error category; public responses should reveal only what the caller needs to
act. Never log passwords, access tokens, full payment credentials, or other
sensitive data. Sanitize untrusted text to avoid misleading or malformed logs.

Translate errors at boundaries where the vocabulary changes: for example, a
database-specific failure can become a service-level unavailable result, and a
service-level result can become an appropriate HTTP response. Translation
should preserve useful cause and correlation information for operators.

## Retries, backoff, and idempotency

Retry only failures that may resolve without changing the request, such as a
temporary network interruption or selected service-unavailable responses.
Do not retry permanent validation or authorization failures without a changed
condition. Retry policy belongs near the layer that understands whether the
operation is safe to repeat.

Bound the number of attempts and the total time spent retrying. Use backoff so
repeated attempts are spaced apart; add jitter so many clients do not retry in
lockstep after a shared outage. Respect an overall deadline. Retrying in several
layers can multiply attempts: if three layers each make four attempts, a single
logical request can cause many downstream calls. Prefer one deliberate policy
or make the combined budget explicit.

Idempotency means repeating a request has the same intended effect as doing it
once. It is crucial when a caller cannot tell whether a side effect completed.
An idempotency key identifies the logical request; the service needs durable
semantics for claiming that key and returning or locating its result. A key
alone is not enough if two workers can process it concurrently or if its
record is lost before the side effect is safely accounted for.

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Service
    participant P as Payment provider
    C->>S: Submit payment with idempotency key
    S->>P: Charge using stable request identity
    P-->>S: Result (response may be lost)
    S-->>C: Result or timeout
    C->>S: Retry same logical request and key
    S->>S: Find prior outcome or reconcile uncertainty
    S-->>C: Return known outcome
```

For external side effects, use the provider's idempotency facility when
available, record the request state durably, and reconcile uncertain outcomes.
Do not assume that a client timeout means the provider did not complete the
operation. Exactly-once effects across independent systems are not obtained
simply by retrying; design for deduplication and recovery.

## Timeouts and deadlines

A timeout bounds how long a caller waits for an operation. Set time limits at
relevant boundaries: connection establishment, response reads, queue waits, and
overall request handling as appropriate. Propagate a deadline or remaining
budget so nested calls do not each consume a fresh full timeout.

A timeout limits waiting, not necessarily execution. A remote system may still
finish after the caller gives up. Cancellation may be best-effort, and the
operation's outcome may be unknown. For reads, the caller may safely retry
depending on semantics; for writes or payments, query by request identity or
reconcile before repeating a side effect.

## Circuit breakers and fallbacks

A circuit breaker limits repeated calls to a dependency that appears unhealthy.
It typically has three states:

| State | Behavior | Transition |
| --- | --- | --- |
| Closed | Calls are allowed; failures are observed | Sufficient failures may open it |
| Open | Calls are rejected quickly or sent to a defined fallback | After a wait, allow a limited probe |
| Half-open | A small number of test calls check recovery | Success may close it; failure may reopen it |

Thresholds and timing need to fit the dependency and traffic pattern. An open
breaker protects callers and the dependency from an endless stream of failing
calls, but it does not repair the dependency. Callers must receive a clear
failure or a documented fallback. A fallback is valid only when it preserves
acceptable semantics; returning stale or partial data should be explicit.

```mermaid
stateDiagram-v2
    [*] --> Closed
    Closed --> Open: failure threshold reached
    Open --> HalfOpen: recovery wait elapsed
    HalfOpen --> Closed: probe succeeds
    HalfOpen --> Open: probe fails
```

Retries and circuit breakers solve different problems. A bounded retry can
recover from a brief transient fault; a breaker suppresses calls when failures
persist. A poorly coordinated retry policy can still overload a dependency
before the breaker opens.

## Observability: logs, metrics, traces, and health

Observability helps determine what failed, how broadly it failed, and where
time was spent. Use structured logs with fields that can be queried, meaningful
severity, and enough safe context to diagnose the operation. Avoid both noisy
per-attempt logs and silent failure.

Metrics summarize behavior over time, such as request counts, error rates,
latency, queue depth, or breaker state. Traces connect work across service
boundaries and help locate latency or failure in a request path. Correlation or
request identifiers connect related events, but should not contain secrets or
unbounded user-controlled values.

Health checks should reflect what their consumer needs to know. A liveness
check typically asks whether the process can continue running; a readiness
check asks whether it should receive work. A dependency outage need not
necessarily make a process non-live, which could trigger restart loops.
Instrumentation should report outcomes without silently changing business
behavior.

## Practical error-handling checklist

- Define caller-visible outcomes and recovery actions.
- Separate expected business alternatives from unexpected faults.
- Preserve cause and useful context; do not swallow errors.
- Translate errors at boundaries and avoid leaking internal or sensitive data.
- Retry only transient, repeat-safe operations with bounded attempts and jitter.
- Budget retries and timeouts together; propagate deadlines.
- Treat timeouts on side effects as uncertain outcomes.
- Use durable idempotency and reconciliation where duplicates matter.
- Define breaker thresholds, probe behavior, and caller-visible fallback.
- Emit actionable logs, metrics, and traces without excessive or sensitive data.


## Worked example: a payment response is lost

A service sends a payment request with a stable idempotency key. The provider may complete the charge while the response is lost, so the service cannot treat a timeout as a rejection. It records the request identity and status durably, then a repeat with the same key returns or reconciles the known outcome rather than creating a second charge. A new key would represent a new logical payment and could duplicate the effect.

The caller needs an honest outcome such as pending or unknown until reconciliation completes. A bounded retry is appropriate only if the provider honors the key; a circuit breaker can suppress calls during a sustained outage but cannot decide whether an earlier charge succeeded. Keep the invariant that one logical payment produces at most one charge, and test both a normal response and a lost-response retry.

---

## Chapter check

Use the payment scenario to test failure semantics:

1. Why does a client timeout not prove that the payment was rejected?
2. What makes retrying with the same idempotency key safe, and what must be durable?
3. Which failure should be returned to the caller, retried, or reconciled?

If you can explain the caller-visible outcome, retry budget, and invariant against duplicate effects, use [practice exercises](./practice.md) and [interview scenarios](./mock.md) to test the result.
