# Processes and Threads

## Chapter orientation

> **The central question:** How does the operating system represent a unit of execution and protect its state across scheduling and lifecycle changes?

Distinguish process, thread, task, and address-space concepts as you follow creation, scheduling, state transitions, and termination.

## Processes

### What is a process?

A **process** is an executing instance of a program with a protected address space and OS-managed resources. A program is passive bytes on disk; a process is active state: registers, mapped memory, open files, scheduling state, and account information.

Several processes may run the same executable independently. They normally do not share writable memory unless explicitly mapped or inherited through an IPC mechanism.

### Process lifecycle and states

```mermaid
stateDiagram-v2
    [*] --> New
    New --> Ready
    Ready --> Running
    Running --> Ready: preempted
    Running --> Waiting: I/O or event
    Waiting --> Ready: event
    Running --> Terminated
    Terminated --> [*]
```

- **New:** being created.
- **Ready:** runnable but waiting for a CPU.
- **Running:** executing instructions.
- **Waiting/blocked:** unable to proceed until an event or resource.
- **Terminated:** execution ended; cleanup and wait status remain visible.

Implementations add suspended, stopped, zombie, and defunct states. Unix `stop`/`SIGCONT` is distinct from blocking on I/O.

### Process Control Block (PCB)

The PCB, or task structure, records execution and resource state:

- process identity and parent/children relationships;
- process state and scheduling priority;
- saved registers and program counter;
- address-space/page-table references;
- open file descriptors and I/O state;
- credentials, limits, accounting, and pending signals.

The OS has a kernel representation for every active task. A PCB is logical; its fields and data structures vary across operating systems.

### Context switching

A context switch preserves the outgoing execution state and restores the incoming state. A typical sequence includes scheduler selection, saving registers and kernel state, changing address-space mappings, restoring registers, and transferring control.

It is a performance cost, not a pure allocation of time. It consumes CPU, may cold-cache the TLB and caches, and is unnecessary if the kernel can continue work in the same process context.

## Threads

### What is a thread?

A **thread** is a schedulable execution stream within a process. Threads share address space, files, and many process resources, but each has a private stack, register state, scheduling position, and often thread-local storage.

### Process versus thread

| Dimension | Process | Thread |
|---|---|---|
| Address space | Usually isolated | Shared with peers |
| Default memory sharing | Explicit | Direct |
| Creation cost | Higher in many systems | Lower |
| Context-switch cost | Often higher | Often lower |
| Failure isolation | Stronger | One bad thread can corrupt the process |
| IPC | OS mechanisms | Shared memory and synchronization |

Creating more threads is not automatically faster: each thread consumes stack/kernel resources and synchronization or cache contention can dominate.

### User threads versus kernel threads

**User-level threads** are scheduled in a runtime library. They can switch cheaply and customize scheduling, but if one blocks a kernel-visible worker or kernel does not support cooperative mapping, unrelated runnable threads may be unable to execute.

**Kernel threads** are native tasks known to the kernel and can use multiple CPUs. They require kernel-managed scheduling and can incur larger transition costs.

Modern systems commonly use one-to-one, many-to-one, or hybrid mappings. Practical runtimes may use kernel threads plus a user-space scheduler (work-stealing) and must integrate blocking I/O carefully.

### Multithreading basics

Use threads to:

- overlap I/O with computation;
- exploit CPU parallelism for independent work;
- keep UI or control paths responsive;
- isolate blocking work from critical work.

Avoid multithreading if a workload is I/O dependent in a single request, has little independent work, or has synchronization so coarse that it serializes execution. Multithreading introduces races, deadlocks, memory visibility concerns, and debugging difficulty.

