# Deadlocks

## Chapter orientation

> **The central question:** How can resource requests become permanently blocked, and which policy should prevent or recover from that state?

Model allocations and outstanding requests explicitly before choosing prevention, avoidance, detection, or recovery.

## Understanding deadlocks

A **deadlock** is a set of tasks permanently blocked because each waits for resources held by another. A cycle may involve one task and a resource (a self-dependency) or many tasks.

Four necessary conditions can hold simultaneously:

1. **Mutual exclusion:** a resource cannot be shared.
2. **Hold-and-wait:** a task holds a resource while waiting for another.
3. **No preemption:** resources cannot simply be taken away.
4. **Circular wait:** each task in a chain waits for the next resource.

All four are necessary, not a guarantee: the wait must remain indefinitely and no external recovery may occur.

### Resource allocation graphs

In a **resource-allocation graph**, processes and resource types are vertices. An assignment edge points from resource instance to process; a request edge points from process to resource.

For only one instance of each resource type, a cycle is sufficient to indicate deadlock. For multiple instances, a cycle is necessary but not always sufficient. Multiple instance types require a more detailed reachability or Banker's analysis.

```mermaid
flowchart LR
    P1[P1] -->|request| R2[(R2)]
    R2 -->|held| P2[P2]
    P2 -->|request| R1[(R1)]
    R1 -->|held| P1
```

## Handling deadlocks

### Prevention

Prevention eliminates at least one necessary condition:

- refuse exclusive use (share resources, where possible);
- require all resources at once (eliminates hold-and-wait);
- allow preemption (rollback or transfer state);
- impose a global resource order (eliminates circular wait).

Prevention can reduce concurrency and can require knowledge unavailable to applications.

### Avoidance

Avoidance allows requests if the resulting state remains **safe**. It requires advance knowledge or declared resource needs and may reduce utilization. Safe means a sequence exists in which every task can finish using currently available plus released resources.

### Banker's algorithm

For each resource type, track `Available`, `Max`, `Allocation`, and `Need = Max - Allocation`.

The algorithm checks whether a request fits `Available` and whether, after a hypothetical grant, there is a safe sequence:

1. Find a task whose `Need <= Available`.
2. Treat it as completing and add its `Allocation` to `Available`.
3. Repeat until all finish or no task remains.

If no request can lead to a safe sequence, deny or defer it. Banker's algorithm assumes declared maxima and known resource types.

### Detection and recovery

Detection periodically or on request checks a wait-for graph or resource graph. Recovery can terminate one or more tasks, roll back transaction state, or preempt resources.

Tradeoffs include detection cost, victim selection, repeated rollback, and process external side effects.

### Interview checklist

When asked "is there deadlock?", determine:

- resource multiplicity;
- current allocation and outstanding requests;
- whether tasks can finish with available resources;
- whether a wait cycle has unresolved wait forever;
- whether locks have timeouts or OS recovery.

