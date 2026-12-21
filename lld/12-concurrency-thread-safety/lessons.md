# Concurrency and Thread Safety — Lesson Notes

## Chapter orientation

> **The central question:** Which invariant must survive every permitted interleaving, and what boundary makes its update indivisible?

Begin with shared state and the operation that protects its invariant; choose synchronization only after identifying the full check-and-update boundary. Then examine visibility, contention, capacity, and what happens when work is blocked or rejected.

### Chapter map

1. **Processes, threads, and executors** — understand which state is shared and how work is admitted.
2. **Thread safety and invariants** — define what must remain true under concurrent calls.
3. **Coordination primitives** — compare locks, semaphores, atomics, and concurrent collections.
4. **Atomicity and CAS** — distinguish a single atomic operation from a compound decision.
5. **Visibility and happens-before** — use language-defined synchronization, not timing assumptions.
6. **Locks, deadlock, livelock, and starvation** — reason about progress as well as mutual exclusion.
7. **Immutability, ownership, and collections** — reduce shared mutation where possible.
8. **Producer-consumer and backpressure** — bound queued work and define saturation behavior.
9. **Rate limiting** — control admission over time and make its scope explicit.


Concurrency is a property of a system's execution: multiple tasks can make progress
overlapping in time. Parallelism means tasks are executing at the same instant,
usually on different processors or cores. A concurrent design must be correct
whether operations interleave in any permitted order; correctness must not depend
on a scheduler happening to run one thread first.

## Processes, threads, and executors

A process normally has its own address space and operating-system resources.
Threads in one process share its heap and other process resources, while each
thread has its own execution stack and register state. Sharing memory makes
communication inexpensive, but creates the possibility of data races.

An executor or thread pool separates the work submitted by an application from
the workers that run it. Reusing a bounded set of workers avoids creating one
thread per task and lets the system control concurrency. The pool alone does not
make tasks safe: shared objects still need a clear ownership or synchronization
policy.

Pool design includes more than worker count. Decide whether pending work is
bounded, what happens when the queue is full, whether tasks can be rejected or
run by the submitter, and how shutdown handles queued and running work. An
unbounded queue can turn overload into growing latency and memory use. A bounded
queue makes overload visible and allows backpressure or rejection.

## Thread safety and invariants

An object is thread-safe when its public operations preserve its invariants even
when multiple threads call them concurrently. An invariant is a condition that
must remain true, such as a nonnegative balance or a map entry and its index
being consistent.

Start by identifying:

1. Which state is shared?
2. Which operations read or mutate it?
3. Which invariant spans one field or several fields?
4. What boundary makes each operation appear atomic to other callers?

A data race occurs when conflicting accesses to shared mutable memory are not
properly coordinated under the language's memory model. Some languages define
such races as errors or undefined behavior; in others, the result can still be
unpredictable. A race condition is the broader category: an outcome depends on
the timing or ordering of operations. Not every race condition is a low-level
data race; a sequence of individually safe operations can still be logically
incorrect.

For example, `balance = balance - amount` is a read-modify-write sequence. Two
withdrawals may both read the same old value and overwrite each other's update.
Protecting only the write is insufficient; the check and update that uphold the
balance invariant must be coordinated together.

## Coordination primitives

| Primitive | What it provides | Typical use | Important limitation |
| --- | --- | --- | --- |
| Mutex / lock | Exclusive access to a critical section | Protect related mutable state | Lock scope and ordering must be designed |
| Semaphore | A count of permits | Limit simultaneous use of a resource | Does not by itself protect a multi-field invariant |
| Read-write lock | Shared readers, exclusive writer access | Read-heavy state when writes are less frequent | More overhead and possible reader or writer starvation |
| Atomic operation | Indivisible operation on a supported value | Counters, flags, simple state transitions | Does not automatically make a larger operation atomic |
| Concurrent collection | Thread-safe collection operations | Shared queues, maps, or sets | Compound workflows may still need coordination |

A mutex serializes access: a thread must acquire the lock before entering the
protected region and release it after. Keep the region small enough to avoid
unnecessary contention, but large enough to protect the full invariant. Do not
call unknown or slow code while holding a lock unless the design accounts for
blocking, re-entry, and lock ordering.

A semaphore represents a number of available permits. Acquiring one reduces
availability; releasing one returns it. A semaphore with three permits can
limit access to at most three concurrent users, for example three connections.
It is not the same as a mutex: its permit count may be greater than one, and it
usually does not encode ownership of a particular protected object.

A read-write lock can allow multiple readers when no writer is active, while a
writer needs exclusive access. It can help when reads are frequent and
long-enough to outweigh the lock's extra coordination cost. Measure the actual
workload. Fairness policies, implementation, and sustained arrivals determine
whether readers or writers can starve; do not assume the lock is automatically
faster than a mutex.

## Atomicity, CAS, and compound operations

An operation is atomic when observers see it as one indivisible transition:
either before or after, not a partially applied intermediate state. Hardware
and language libraries provide atomic operations for particular values and
memory-order guarantees.

Compare-and-swap (CAS) checks whether a value still equals an expected value;
if so, it replaces it, otherwise it reports failure. A typical loop reads a
candidate state, derives an updated state, and retries if another thread changed
the value first. Contention may cause repeated work, so a CAS loop is not
automatically more efficient than a lock.

An atomic counter can safely increment one count. It does not make
`if (count < limit) then increment` an atomic admission decision unless that
whole transition uses an appropriate atomic operation or lock. Similarly, a
thread-safe map protects its documented individual operations, but does not
necessarily make `if key is absent, then insert` one indivisible transaction.
Look for collection APIs that explicitly provide an atomic operation, or
coordinate the compound action yourself.

CAS-based designs also need to consider whether an observed value can change
away and later return to the same value (the ABA issue), and whether the
language's memory ordering is sufficient for associated data. Use these
techniques only when the required guarantee is clear; prefer well-understood
library primitives over hand-written lock-free algorithms.

## Visibility and happens-before

Visibility concerns whether a write made by one thread becomes observable to
another thread. A processor, compiler, or runtime may reorder or cache
operations within the guarantees allowed by the language memory model. Seeing
a value in a debugger or relying on a delay is not a synchronization mechanism.

Language-defined synchronization, such as acquiring and releasing the same
lock or using specified atomic operations, establishes ordering/visibility
guarantees. A happens-before relationship means the relevant earlier actions
are guaranteed to be visible before later actions in another thread. Exact
rules vary by language, so use that language's concurrency primitives and
documentation rather than assuming all platforms behave identically.

Safe publication matters too: a fully initialized object must be made
available through a mechanism that guarantees another thread sees its
initialization. A thread-safe singleton therefore needs safe publication, not
just a check that it has not yet been created. Prefer language-supported
initialization guarantees or a well-tested library pattern over custom
double-checked logic whose correctness depends on memory-order details.

## Locks, deadlock, livelock, and starvation

A deadlock is a state in which participants are permanently waiting for one
another. A common deadlock requires a cycle: thread A holds lock A and waits for
lock B, while thread B holds lock B and waits for lock A.

```mermaid
sequenceDiagram
    participant T1 as Thread 1
    participant T2 as Thread 2
    T1->>T1: acquire A
    T2->>T2: acquire B
    T1->>T2: wait for B
    T2->>T1: wait for A
```

Prevent this pattern by giving locks a global order and acquiring them only in
that order. Also keep critical sections narrow, avoid waiting for external work
while holding locks, and document lock ownership where needed. Timeouts can
bound a wait and expose a failure, but they do not prove the underlying lock
design is correct.

Livelock is different: participants remain active, often repeatedly backing
off or retrying, but make no useful progress. Randomized or increasing
backoff can reduce synchronized retries, but must be bounded and observable.
Starvation means a task waits indefinitely because others repeatedly get the
needed resource or scheduling opportunity. Fairness can help in some settings,
but may lower throughput; choose it based on the requirement.

## Immutability, ownership, and collections

Immutable objects do not change after construction. Once safely published,
immutable state is straightforward to share because readers cannot observe
partially applied mutations. Immutability is especially useful for values,
configuration snapshots, and messages passed between tasks.

When state must change, an ownership model can be simpler than widespread
locking: one thread owns and mutates an object, while others communicate with
it through messages or a queue. Shared mutable state should be minimized and
its synchronization policy documented at the boundary.

Concurrent collections provide thread-safe operations according to their
contracts. They do not make every multi-step business action atomic, and
different collection implementations have different semantics and costs.
Choose based on required operations, ordering, blocking behavior, and capacity.

## Producer-consumer and backpressure

In producer-consumer, producers create work and place it in a queue; consumers
take and process it. A bounded queue limits in-flight work and provides a place
to apply backpressure. When full, the system must choose an explicit policy:
block producers, reject submissions, drop work only when allowed, or route it
to another durable mechanism. The right answer depends on whether work can be
lost and how much latency callers can tolerate.

```mermaid
flowchart LR
    P[Producers] --> Q[Bounded work queue]
    Q --> C[Consumer workers]
    Q -. full: apply backpressure or reject .-> P
```

Also define shutdown, cancellation, and failure handling: who owns a task
after it is queued, whether a failed task is retried, and how workers are
drained or stopped. A queue protects the handoff; it does not guarantee that
processing succeeds exactly once.

## Rate limiting

A rate limiter controls admission over time. Define its scope (per user,
resource, or whole service), the clock and time-window behavior, the response
when a request is denied, and whether state is local or shared across service
instances.

| Approach | Behavior | Useful when | Trade-off |
| --- | --- | --- | --- |
| Token bucket | Tokens accrue up to a capacity; each request consumes one | Short bursts are allowed while average rate is bounded | Burst size depends on capacity; refill and shared-state behavior matter |
| Leaky bucket | Work is released at a steadier configured pace | Smoothing output is more important than immediate burst service | Requests may queue or be delayed; queue overflow needs a policy |

These are conceptual policies, not guarantees about a particular library's
implementation. A distributed limiter also needs a consistency and availability
choice for shared counters. State the intended semantics rather than implying
that a local in-memory limiter coordinates all servers.

## A practical design checklist

- State the invariant before choosing a primitive.
- Identify every access to the shared state, not just the obvious writer.
- Prefer immutable data or single-owner message passing where practical.
- Protect the complete check-and-update operation.
- Bound worker counts, queues, waits, retries, and retained work where needed.
- Specify what happens on saturation, cancellation, and shutdown.
- Use language-defined synchronization for visibility and safe publication.
- Test interleavings and invariants; do not use sleeps as proof of correctness.
- Measure contention and throughput before adding complex synchronization.


## Worked example: reserve one seat

Suppose two requests try to reserve the same seat. The invariant is not merely “the seat is marked occupied”; it is “at most one active reservation owns this seat.” A `SeatInventory.tryReserve(seatId)` operation must combine the availability check with the state change under one synchronization boundary, or delegate to a storage operation that provides the same atomic guarantee. Locking only the write leaves a gap in which both callers can pass the check.

For a small shared in-memory inventory, a lock around the full transition is usually easier to verify than a custom CAS loop. A single-owner worker and message queue can avoid shared mutation, but adds queueing and failure semantics. Test simultaneous attempts and assert exactly one succeeds. Also define what happens when the request queue is full; thread safety does not by itself provide backpressure or prevent overload.

---

## Chapter check

Use a seat-inventory reservation to test the concurrency model:

1. Which check and update must be atomic so two callers cannot claim the same seat?
2. When is a lock clearer than a CAS loop or single-owner queue?
3. What should happen when the worker queue or rate limit is saturated?

If you can name the shared invariant, its synchronization boundary, and the behavior under overload, use [practice exercises](./practice.md) and [interview scenarios](./mock.md) to test the result.
