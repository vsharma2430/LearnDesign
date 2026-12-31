# CPU Scheduling

## Chapter orientation

> **The central question:** Which scheduling policy gives the desired responsiveness and throughput under a specific workload?

Compare policy decisions with the arrival pattern, preemption rules, and measured latency or utilization goals.

## Scheduling fundamentals

Scheduling selects which runnable task receives a CPU. It is needed because multiple tasks compete for limited processors and because I/O, interrupts, priorities, fairness, and deadlines require arbitration.

**Preemptive** scheduling allows the OS to suspend a running task (timer interrupt or higher-priority arrival). **Non-preemptive** scheduling lets a running task continue until it blocks or exits. Preemption improves response and enforcement but adds context-switch and bookkeeping cost.

Common metrics:

| Metric | Meaning | Typical goal |
|---|---|---|
| Throughput | Completed work per unit time | Maximize |
| Turnaround | Completion minus arrival | Minimize |
| Waiting time | Time in ready/runnable state | Minimize |
| Response time | First response minus arrival | Minimize for interactive work |
| CPU utilization | Useful CPU fraction | Balance, not blindly maximize |
| Fairness/deadline | Share or deadline success | Policy-dependent |

No scheduler can maximize every metric equally. A measure must be paired with workload and percentiles.

## Algorithms

### FCFS

**First-Come, First-Served** runs tasks in arrival order. It is simple and non-preemptive or can be implemented preemptively only by queue position, but it can create a convoy: a long process holds the CPU while short processes wait.

### SJF and SRTF

**Shortest Job First** minimizes average waiting time among non-preemptive choices if burst lengths are known. **Shortest Remaining Time First** is its preemptive form: it chooses the task with the shortest remaining burst and replaces the runner on a shorter arrival.

Both depend on estimates. A scheduler may predict next bursts with historical averages or aging and can starve long jobs.

### Priority scheduling

Tasks receive static or dynamic priorities. Preemptive priority scheduling replaces the current task for a sufficiently higher priority one; non-preemptive priority waits until the current run ends.

Starvation is prevented by aging: progressively raise the priority of waiting tasks. Priority inversion occurs when a low-priority task holds a lock needed by high-priority work while an intermediate task runs. Priority inheritance or ceiling protocols address it.

### Round Robin

**Round Robin (RR)** gives each runnable task a time quantum in cyclic order. Small quanta improve response and fairness but increase context switches; large quanta approach FCFS and may worsen response.

The quantum is usually measured with timer interruptions and adjusted alongside I/O behavior.

### Real-world schedulers

Real kernels combine per-CPU run queues, priorities, dynamic interactivity estimates, load balancing, affinity, control groups, and special deadline or real-time policies. Linux CFS-like fair scheduling distributes virtual runtime; Windows and macOS use priority and feedback structures. Exact rules and APIs are implementation-specific.

### Scheduling trade-offs

| Goal | Helpful policy | Cost |
|---|---|---|
| Interactive response | Short quantum/priority | More switches |
| CPU throughput | Longer runs/batching | Worse tail latency |
| Fairness | Equal CPU share | Ignores deadlines |
| Deadline service | EDF/RT policy | Admission/control and overload risk |
| Efficiency | NUMA/CPU affinity | Migration or cache tradeoffs |

An overload policy matters: admission control, shedding, quotas, or deadlines may be preferable to trying to run every task immediately.

