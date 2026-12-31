# Linux and Interview Preparation

## Chapter orientation

> **The central question:** How do Linux process, memory, IPC, storage, and scheduling concepts appear in concise technical answers?

Anchor each answer to observable behavior, kernel or library boundaries, and one important trade-off.

## Processes and communication in Linux

### `fork` versus `exec`

`fork` creates a child by duplicating or copy-on-write mapping a task. It returns 0 to the child and the child's PID to the parent.

`execve` replaces the current process image with a new executable, preserving the PID and explicit descriptor/configuration rules. A shell commonly `fork`s, configures descriptors, and `exec`s.

```mermaid
flowchart LR
    S[Shell] --> F[fork]
    F --> C[Child]
    C --> E[execve]
    E --> P[Program]
    F --> W[parent wait]
```

`posix_spawn` combines creation and exec-like behavior for efficiency where POSIX implementations support it.

### Zombie and orphan processes

A **zombie** is a terminated child whose exit status has not been reaped by its parent. It no longer uses CPU or address space but retains process-table state.

An **orphan** has a parent that exited. It is reparented to a subreaper or the system's service manager/PID 1, which is responsible for reaping its exit status. A well-managed init system must not leave orphaned processes unreaped.

Use `wait`/`waitpid` and handle `SIGCHLD` correctly. Avoid calling unsafe or blocking operations from signal handlers.

### Signals and pipes

Linux signals notify tasks or process groups of asynchronous events. `SIGKILL` and `SIGSTOP` are special and cannot be caught. `SIGTERM` requests termination; `SIGINT` is interactive interruption.

Pipes are byte streams. Shell pipelines commonly have separate descriptors connected in `fork`; `pipe2`/`pipe` returns read/write ends. Handle EPIPE, partial writes, nonblocking flags, and close ordering.

### Shared memory

Linux offers POSIX shared memory, `mmap`, `memfd`, and System V shared-memory APIs. Choose semantics, lifecycle, namespace, permissions, and cleanup explicitly.

Shared memory is fast but synchronization and crash recovery remain application or kernel-lock concerns. Fenced/robust locks help, but shared data should have validation and versioning.

### Threads in Linux

Linux represents threads as tasks in a shared thread group, scheduled independently but sharing address-space and resources. The POSIX `pthread` API normally maps onto clone-like kernel tasks.

Thread-local storage, CPU affinity, `cgroups`, priority, and schedulers provide isolation and control. Realtime threads require permissions and admission.

### Daemon processes

A daemon is a long-running background service, not merely a detached process. Good daemons:

- run under a dedicated identity;
- close or redirect inherited descriptors;
- use a service manager for supervision;
- log to journald/syslog/files with rotation;
- handle reload and graceful shutdown;
- recover or restart children safely.

## Practical review

### Common Linux commands

| Goal | Commands |
|---|---|
| Process view | `ps`, `top`, `htop`, `pgrep`, `/proc` |
| Filesystem | `ls`, `stat`, `find`, `df`, `du`, `mount` |
| Networking | `ip`, `ss`, `ping`, `curl`, `tcpdump` |
| Tracing | `strace`, `perf`, `lsof`, `gdb` |
| Services | `systemctl`, `journalctl` |

### Interview operating-system checklist

- **Process:** lifecycle, PCB, fork/exec, zombies, context switch.
- **Scheduling:** preemption, FCFS/SJF/RR/priority, turnaround/response.
- **Synchronization:** race, mutex/semaphore/condition, classic problems.
- **Deadlock:** four conditions, graph, prevention/avoidance/detection.
- **Memory:** virtual addresses, paging, TLB, faults, replacement, thrashing.
- **Storage:** inode, allocation, journaling, scheduling, RAID.
- **IPC/I/O:** mechanism tradeoffs, DMA, interrupts, cache/buffer/spool.

### OS cheat sheet

Use precise terms: virtual address is not physical; thread is not process; mutex is not semaphore; deadlock detection is not prevention; cache hit is not TLB hit; hard link is not symbolic link. Explain a claim with workload and tradeoff.

