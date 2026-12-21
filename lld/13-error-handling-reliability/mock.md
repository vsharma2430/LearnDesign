# Error Handling and Reliability — Mock Interview

The sample answers show how to explain a safe outcome and the trade-offs
behind it. In an interview, clarify provider capabilities and business rules
before promising a retry or fallback.

## Uncertain payment outcome

### Interviewer: A customer submits a payment. Your service times out waiting for the provider. What do you return?

**Candidate:** I would not report that the payment definitely failed. The
provider may have completed the charge after our wait ended. I would return
an outcome that communicates the result is pending or uncertain, with a
stable request identifier for status lookup.

### Interviewer: The client retries the request. How do you prevent a duplicate charge?

**Candidate:** The client should repeat the same logical request with the same
idempotency key. We need durable handling that associates the key with the
operation, prevents concurrent duplicate processing, and returns or locates
the known result. I would also use the provider's idempotency support if
available.

### Interviewer: What if our process crashes after the provider charged but before we saved success?

**Candidate:** That is why a local key record alone is not enough unless the
side effect and record are coordinated, which may not be possible across
systems. We need a recoverable state for the in-flight request and a
reconciliation path using the stable provider/request identity. Until the
outcome is known, we should not issue a new logical charge.

### Interviewer: Can you guarantee exactly once?

**Candidate:** I would avoid that claim across independent systems. We can
make retries safe with deduplication and reconcile uncertain outcomes, but
the guarantee depends on the provider contract and durable state. I would
describe those assumptions precisely.

## Retry policy

### Interviewer: A downstream call fails intermittently. How do you design retries?

**Candidate:** First I classify which errors are transient and whether the
operation can safely repeat. Then I bound attempt count and total time, use
backoff with jitter, and propagate the caller's deadline. Permanent validation
or authorization failures would not be retried unchanged.

### Interviewer: Why add jitter?

**Candidate:** If many clients fail together and use the same fixed backoff,
they can retry together again and create a burst. Jitter spreads those
attempts. It does not replace limits; I still cap attempts and time.

### Interviewer: Three service layers each retry four times. Is that okay?

**Candidate:** It can multiply downstream attempts substantially for one
logical request. I would put retry ownership at a layer with enough semantic
context, or make a shared total budget explicit. The policy should be
observable so we know actual attempts and exhaustion.

## Circuit breaker and fallback

### Interviewer: The dependency is failing continuously. What is the breaker behavior?

**Candidate:** In closed state, calls proceed and failures are observed. Once
the configured threshold is reached, it opens and rejects quickly or invokes
a defined fallback. After a wait it allows a limited half-open probe. Success
closes it; failure reopens it.

### Interviewer: What should the caller see while it is open?

**Candidate:** A clear unavailable outcome unless a safe, documented fallback
exists. A fallback must preserve acceptable semantics. If it returns stale
data, the caller should not mistake it for fresh data.

### Interviewer: Do retries make a breaker unnecessary?

**Candidate:** No. A bounded retry can help a transient fault, while a breaker
reduces repeated calls during persistent failure. They address different
conditions and must be coordinated to avoid a large retry burst before the
breaker opens.

## Exception boundaries

### Interviewer: How do you represent bad user input versus a failed database call?

**Candidate:** Bad input is an expected, correctable outcome, so I would
return a precise validation result or appropriate client error. A database
failure is a dependency problem that may be transient and should map to a
service-level failure. Whether internal APIs use exceptions or result types
depends on the language and project conventions.

### Interviewer: A broad catch lets the API always return success. What is wrong with it?

**Candidate:** It hides whether the operation happened and can hide
programming defects. I would catch only where I can recover, translate, or
clean up, preserve the cause, and return a boundary response that represents
the actual outcome.

### Interviewer: What would you log?

**Candidate:** A structured event with operation name, safe request or order
identifier, dependency, error category, and correlation ID. I would exclude
credentials and payment data, sanitize user-controlled content, and keep
internal stack details out of the public response.

## Timeout and health behavior

### Interviewer: Why is a timeout not proof that the operation stopped?

**Candidate:** It bounds the caller's wait. A remote server may still be
processing, and cancellation is not necessarily guaranteed. We need to
distinguish “did not receive a response” from “operation did not happen.”

### Interviewer: A database is down. Should the service fail liveness?

**Candidate:** Not necessarily. Liveness indicates whether the process can
continue running. Readiness determines whether it should receive requests.
If the process remains healthy but cannot serve a dependency-backed request,
readiness may be false while liveness remains true, avoiding pointless
restart loops.

### Interviewer: Close with your reliability approach.

**Candidate:** I define caller-visible outcomes and recovery actions, preserve
failure context, and bound retries and waiting. I treat timed-out side effects
as uncertain, use idempotency and reconciliation where duplicates matter,
and define breaker behavior and safe fallbacks. Then I add actionable logs,
metrics, and traces without exposing sensitive data.
