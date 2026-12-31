# Synchronization and Concurrency

## Chapter orientation

> **The central question:** How can independent execution share state safely while preserving progress and predictable semantics?

Identify shared state, critical sections, ordering requirements, and the effects of interrupts or multiple processors.

## Correctness and mutual exclusion

### Race conditions

A **race condition** exists when correct behavior depends on scheduling or interleaving. Check-then-act bugs, lost updates, and data structure corruption are typical examples.

Example: two threads execute `count++` by reading `count`, incrementing, and storing it. Interleaving two reads of 10 can produce one store of 11 instead of 12.

Synchronization protects a **critical section**: code that accesses shared state. Its requirements are:

1. **Mutual exclusion:** at most one thread enters.
2. **Progress:** if no thread is in, a waiting eligible thread can enter.
3. **Bounded waiting:** a thread is not indefinitely skipped.

Busy waiting alone is often inefficient. Locks must have a clear ownership and release discipline.

### Mutexes and spinlocks

A **mutex** is mutually exclusive locking. Contended acquisition may block and let the scheduler run another task.

A **spinlock** retries atomically rather than yielding. It is useful for very short kernel critical sections or when sleeping is forbidden, but wastes CPU and can deadlock or livelock if the holder cannot run.

| Primitive | Long wait | Short wait | Sleep in holder |
|---|---|---|---|
| Mutex | Usually appropriate | Blocking overhead | Generally possible |
| Spinlock | Wasteful | Low overhead | Avoid |

Lock granularity is a tradeoff: coarse locks are simple but limit concurrency; fine-grained locks improve parallelism but add complexity and lock-order risk.

### Semaphores

A semaphore has an integer count and atomic wait/acquire and signal/release operations.

- **Counting semaphore:** tracks a number of identical resources or permits.
- **Binary semaphore:** represents 0/1 but may differ from a mutex by ownership and use.

A mutex protects a resource and is normally released by its owner. A semaphore may coordinate arbitrary event counts and permit a different thread to signal completion.

### Monitors and condition variables

A **monitor** associates shared state and methods with mutual exclusion. A **condition variable** allows a thread inside a monitor to wait until a predicate may hold.

Waiting must occur with a lock held in the correct implementation form, and predicates must be rechecked after wakeup:

```text
lock
while !condition:
    condition.wait(lock)
use state
unlock
```

Spurious wakeups are possible; a condition variable does not store a general predicate. Lost wakeups occur if state is checked without the coordinating lock or notification is missed.

## Classic synchronization problems

### Producer-consumer

A bounded queue requires mutual exclusion and synchronization for full/empty conditions. Producers wait when full and consumers wait when empty.

This is often solved with a mutex plus `notFull` and `notEmpty` condition variables, or semaphores for occupied and free slots.

### Readers-writers

Multiple readers may execute concurrently, but a writer requires exclusive access. A correct solution must protect shared state and define writer priority.

Reader preference may starve writers; writer preference may reduce reader throughput. Readers that hold a lock for long operations can block all writers. A timeout or fair lock may be needed in services.

### Dining philosophers

Five philosophers share five chopsticks. A naive "pick left, then right" algorithm can deadlock.

Solutions include at-most-four sitters, ordered/choreographed acquisition, a waiter, or two-tier/all-chopsticks acquisition. No solution should rely only on equal random backoff; bounded liveness needs a real fairness or ordering property.

