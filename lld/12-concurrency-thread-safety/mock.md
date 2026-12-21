# Concurrency and Thread Safety — Mock Interview

The interviewer prompts below are followed by example answers. Treat them as
a model for clear reasoning, not a script to memorize.

## Shared inventory reservation

### Interviewer: Two customers try to reserve the last seat at nearly the same time. Design the operation.

**Candidate:** I would first state the invariant: a seat can have at most one
active reservation. Is the inventory stored in one process, or can multiple
service instances update it?

### Interviewer: Assume multiple threads in one process for now.

**Candidate:** Then the availability check and reservation update must be one
atomic operation. If the in-memory seat object owns that state, I can guard
both steps with its lock. An atomic state transition could also work for a
simple status value, but I would not use a standalone counter if assignment
and reservation records must stay consistent.

### Interviewer: What response does the losing customer get?

**Candidate:** A clear unavailable result, not a success with a later
correction. I would test two concurrent attempts against one remaining seat
and assert that exactly one reservation succeeds and the invariant holds.

### Interviewer: Does a lock solve this once we use two service instances?

**Candidate:** No. A process-local lock coordinates threads in that process,
not independent instances. We would need an atomic guarantee at the shared
state boundary, such as a transaction or conditional update in the shared
store. That is a separate scope decision from this in-process design.

## Queue and overload policy

### Interviewer: A notification producer can generate work faster than workers can send it. What do you do?

**Candidate:** I would use a bounded queue so overload is visible instead of
allowing unbounded memory and latency growth. Then I need the delivery
requirement: may notifications be rejected, delayed, or moved to durable
storage? If they are important, silently dropping them is not acceptable.

### Interviewer: Which queue-full policy do you choose?

**Candidate:** If the caller can retry safely, I would reject submission
clearly and return a retryable outcome. If the producer can wait within its
deadline, blocking may apply backpressure. If notifications must survive
process loss, an in-memory queue is not enough; I would use a durable handoff.
I would avoid choosing a policy before clarifying these constraints.

### Interviewer: Does the queue guarantee a notification gets sent once?

**Candidate:** No. It coordinates handoff to consumers but does not guarantee
successful processing or exactly-once effects. We need to define retry and
deduplication behavior, and whether a worker can safely repeat a send.

## Locks and deadlock

### Interviewer: An order update locks the order then its inventory; a cancellation locks inventory then order. Diagnose it.

**Candidate:** Those opposite acquisition orders can create a cycle: one
operation holds order and waits for inventory while the other holds inventory
and waits for order. I would establish a consistent global lock order and
make both paths follow it. I would also check whether either operation does
slow external work while holding those locks.

### Interviewer: Could a timeout replace the ordering rule?

**Candidate:** A timeout can bound how long a caller waits and turn a hang
into an observable failure, but it does not remove the underlying deadlock
possibility. I would treat it as a defensive bound, not the primary
correctness strategy.

### Interviewer: What is livelock?

**Candidate:** Threads keep running and retrying but continually prevent one
another from making progress. Backoff with jitter can reduce synchronized
retries, but it must be bounded and observed. That is distinct from deadlock,
where participants are blocked waiting.

## Choosing primitives

### Interviewer: We have three database connections available. Would you use a mutex?

**Candidate:** If the requirement is to allow up to three concurrent users,
a semaphore with three permits represents that capacity. A mutex would limit
use to one at a time. If we also need to protect shared connection-pool state,
that is a separate invariant and may need its own synchronization.

### Interviewer: A map is thread-safe. Can I check whether a key exists and then insert it?

**Candidate:** Only if the map contract says that compound operation is
atomic. Usually the lookup and insert are individually safe, but two threads
can both observe absence. I would use the collection's documented
insert-if-absent operation or coordinate the sequence.

### Interviewer: Would you choose a read-write lock for a cache?

**Candidate:** I would first measure the workload. It can allow concurrent
readers while a writer is excluded, but adds overhead and can starve a class
of callers depending on fairness behavior. For short critical sections or
frequent updates, a mutex may be simpler and faster.

## Visibility and safe publication

### Interviewer: A worker writes `ready = true`; another thread polls it. Why might this fail?

**Candidate:** Without language-defined synchronization, the second thread
is not guaranteed to observe the write promptly or observe related initialized
fields consistently. A delay or repeated polling is not a visibility
guarantee. I would use the language's atomic or lock-based synchronization.

### Interviewer: What does safe publication mean for a singleton?

**Candidate:** The reference and completed initialization must be visible to
other threads according to the language memory model. I would use the
language-supported initialization pattern or a tested library mechanism
rather than custom double-checked initialization without understanding its
memory-order guarantees.

## Rate limiting and final review

### Interviewer: Our API should allow bursts of ten but average no more than a steady rate. Which limiter?

**Candidate:** A token bucket fits the stated burst behavior: capacity controls
the burst and refill controls the sustained average. I would clarify whether
limits are per user or global, what happens when tokens are unavailable, and
whether multiple instances share limiter state.

### Interviewer: What would make you choose a leaky bucket?

**Candidate:** If the main goal is to smooth outgoing work at a steadier pace,
a leaky bucket is a natural model. I would then define whether incoming work
queues or is rejected and how a full queue is handled.

### Interviewer: Summarize your concurrency review checklist.

**Candidate:** I identify shared mutable state and its invariant, then choose
ownership or synchronization that protects the complete operation. I check
visibility, safe publication, compound collection actions, lock ordering,
resource bounds, and behavior under saturation and shutdown. Finally, I test
the invariant under concurrent attempts rather than relying on timing.
