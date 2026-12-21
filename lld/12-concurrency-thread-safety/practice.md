# Concurrency and Thread Safety — Practice

These questions use only the concepts in the lesson notes. For each answer,
name the shared state, the invariant, and the guarantee provided by your
chosen coordination mechanism.

## Shared state and synchronization

### 1. Two threads increment a shared counter. What can go wrong?

**Answer:** An increment is a read-modify-write sequence. Both threads can read
the same old value and each write back the same incremented value, losing one
update. Use an atomic increment if the only invariant is the counter value, or
a mutex when the counter participates in a larger invariant. Do not protect
only the final write.

### 2. A wallet must never have a negative balance. How do you protect a debit?

**Answer:** The balance check and subtraction form one logical operation. A
lock around both steps prevents two debits from both passing a check against
the same old balance. Alternatively, a carefully designed atomic state
transition can compare and update the balance as one operation. An atomic
counter alone is not enough if the separate check can race.

### 3. Is every race condition a data race?

**Answer:** No. A data race is a conflicting unsynchronized access to shared
memory under a language's memory model. A race condition is broader: timing
changes the logical result. Two individually thread-safe map operations can
still form a race condition when the overall check-then-act workflow is not
atomic.

### 4. A thread-safe map is used with `if absent then insert`. Is it safe?

**Answer:** Not necessarily. The map may make each lookup and insertion safe
individually without making their pair indivisible. Use a documented atomic
compute/insert-if-absent operation if it matches the need, or synchronize the
compound operation.

### 5. When would you use a semaphore instead of a mutex?

**Answer:** Use a mutex to serialize access to a critical section protecting
shared state. Use a semaphore when a fixed number of users may access a
resource concurrently, such as limiting active connections to three. A
semaphore with several permits does not automatically protect an object's
multi-field invariant.

### 6. When is a read-write lock appropriate?

**Answer:** Consider it when reads are frequent and writes are comparatively
rare, and read operations are substantial enough that concurrent readers can
offset the extra coordination overhead. Measure realistic workloads and
check starvation behavior. A simple mutex may perform better for short
operations or high write rates.

### 7. What is the difference among deadlock, livelock, and starvation?

**Answer:** Deadlock is a cycle of participants waiting on one another.
Livelock is continued activity without useful progress, often repeated
retries. Starvation is indefinite delay because other work keeps taking the
needed resource or opportunity. Their symptoms and remedies differ.

### 8. Two operations need locks A and B. How can deadlock arise?

**Answer:** If one operation acquires A then waits for B while another holds B
and waits for A, each prevents the other from proceeding. Give locks a global
order and always acquire them in that order. Keep critical sections narrow
and avoid slow external work while holding locks.

### 9. Why is sleeping between reads not a visibility guarantee?

**Answer:** A delay does not establish a language-defined synchronization
relationship. Compiler, runtime, or processor behavior may still leave a
write unobserved under the language's memory model. Use appropriate locks or
atomic operations to establish the required ordering and visibility.

### 10. What does safe publication mean for a shared singleton?

**Answer:** Other threads must see the fully initialized object, not just a
reference whose initialization writes are not guaranteed visible. Prefer
language-supported initialization or a known library pattern. A check for
whether the instance is null does not by itself establish safe publication.

## Work queues and resource limits

### 11. Producers can outpace consumers indefinitely. What should the queue do?

**Answer:** Bound the queue and define what happens at capacity. Options
include blocking producers, rejecting submissions, dropping work only if
loss is acceptable, or routing work to a durable mechanism. The choice should
reflect latency and delivery requirements; an unbounded queue can turn
overload into memory growth and long delays.

### 12. Does a thread pool make submitted tasks thread-safe?

**Answer:** No. A pool controls worker reuse and potentially the number of
concurrently executing tasks. Tasks that share mutable state still need
ownership, immutability, or synchronization. Pool queue capacity, rejection,
and shutdown behavior also need explicit policies.

### 13. What should a service define when shutting down a work queue?

**Answer:** State whether queued work is drained, cancelled, or rejected,
what happens to running work, and who owns retry decisions for failures.
The queue provides handoff, not guaranteed successful or exactly-once
processing.

### 14. Compare token bucket and leaky bucket for an API that allows bursts.

**Answer:** A token bucket allows a short burst up to its token capacity while
bounding the sustained average through refill. A leaky bucket releases work at
a steadier pace and may delay or queue bursts. Specify queue overflow,
limiter scope, denial behavior, and whether state is shared across servers.

### 15. What does a local rate limiter mean in a multi-instance service?

**Answer:** Each process may enforce its own local limit, so aggregate traffic
can exceed the intended service-wide limit. If a global limit is required,
the design needs shared state and defined consistency/availability behavior.
Do not claim that a process-local counter coordinates all instances.

### 16. Why can CAS be useful, and what is its cost?

**Answer:** CAS conditionally replaces a value only if it still matches an
expected value, allowing a state transition without a lock for some simple
cases. Under contention, retry loops may repeatedly redo work. A larger
invariant or memory-order requirement may make a lock clearer and safer.

## Design review exercise

### 17. A shared inventory count must never fall below zero. State the design.

**Answer:** Identify decrement and availability check as one invariant.
Protect them as a single operation using a lock or an atomic compare-and-set
transition. Define what the caller sees when stock is unavailable. Test
simultaneous attempts against one remaining item and verify only one succeeds.

### 18. A read-heavy cache uses a read-write lock. What would you measure?

**Answer:** Measure read/write proportions, lock wait time, throughput,
latency, and whether writers are delayed under sustained reads. Compare
against a mutex using representative operation durations. Confirm that
cache updates are protected consistently and that the lock implementation's
fairness behavior fits requirements.

### 19. How would you test concurrent correctness without relying on sleeps?

**Answer:** Exercise many concurrent operations and assert the resulting
invariants, such as no duplicate reservation and a correct final count.
Use synchronization primitives in the test to coordinate starts or control
interleavings where practical. A sleep only makes a timing outcome more
likely; it does not prove a guarantee.

### 20. What are the first questions to ask when reviewing shared state?

**Answer:** What is shared? Which operations access it? What invariant spans
those accesses? Who owns it or what synchronization protects it? How does
the design behave under contention, queue saturation, cancellation, and
shutdown?
