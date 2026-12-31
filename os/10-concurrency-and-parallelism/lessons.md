# Concurrency and Parallelism

## Chapter orientation

> **The central question:** How do concurrent tasks relate to hardware parallelism, synchronization, and observable speedup?

Separate logical overlap from physical execution and use Amdahl's or workload-specific limits when explaining scaling.

## Execution models

### Concurrency versus parallelism

**Concurrency** means tasks can make progress in overlapping logical periods. **Parallelism** means instructions execute simultaneously on multiple processors.

Concurrency does not imply parallelism: one CPU can rapidly interleave coroutines or threads. Parallelism does imply concurrency, but also depends on independent work and hardware.

### Multithreading versus multiprocessing

| Model | Shared state | Isolation | Communication |
|---|---|---|---|
| Multithreading | Native shared address space | Low | Locks/atomics/shared memory |
| Multiprocessing | Separate address space | High | IPC/shared memory |

Threads have low context-switch and data-sharing costs. Processes have stronger fault isolation and easier use of third-party native code, but IPC and memory copies add cost.

A process may contain many threads, and several processes may run in parallel. Choose based on isolation, data sharing, runtime support, and failure domains.

## Safe and scalable execution

### Thread safety

Thread-safe code preserves its API contract when concurrent calls occur. This includes:

- synchronized or immutable shared state;
- documented lock ownership;
- no data races or torn updates;
- safe publication and happens-before ordering;
- reentrancy when callbacks can re-enter;
- correct handling of destructors and lifetime.

**Data race:** unsynchronized conflicting accesses (at least one write). **Race condition:** observable scheduling-dependent logic, which can exist even with safe primitives.

Thread safety is not necessarily the same as **race-free**. A cache with one lock can be race-free but serialized, while atomics can be linearizable yet allow semantic lost updates.

### Thread pools

A thread pool maintains reusable workers and a bounded queue. It reduces repeated thread creation and allows resource limits.

```mermaid
flowchart LR
    P[Producer] --> Q[Bounded work queue]
    Q --> W1[Worker]
    Q --> W2[Worker]
    Q --> Wn[Worker]
    W1 --> R[Result]
    W2 --> R
    Wn --> R
```

Pool sizing depends on CPU-bound, I/O-bound, and mixed work. CPU-bound pools near available parallelism; I/O-bound pools may need backlog-aware sizing. Blocking, long tasks, and queue growth can cause thread starvation or tail latency.

Scalable patterns include immutable work units, partitioning, lock-free reads, fixed/partitioned queues, backpressure, and task cancellation. Shared lock contention, false sharing, NUMA distance, and stragglers can limit speedup.

