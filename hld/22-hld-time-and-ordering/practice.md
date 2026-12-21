# Time and Ordering: Practice Q&A

## 1. Can timestamps establish the order of writes from two machines?

**Answer:** Not reliably. Clock skew and network delay can make timestamps misleading. Use a sequence from an authority or causal metadata when ordering is part of correctness.

## 2. Why use monotonic clocks for timeouts?

**Answer:** Wall clocks can jump due to synchronization or administrative changes. Monotonic clocks measure elapsed time without moving backward, making them safer for durations on one host.

## 3. What does a Lamport clock tell you?

**Answer:** If event A causally precedes B, A’s Lamport value is lower than B’s. The reverse does not prove causality; concurrent events may still have ordered scalar values.

## 4. How do vector clocks detect concurrency?

**Answer:** Compare components. If one vector is no greater in every component and lower in at least one, it causally precedes the other. If neither dominates, they are concurrent and need merge/conflict handling.

## 5. What is the cost of vector clocks?

**Answer:** Metadata grows with participants/replicas and participant identity must be managed. Pruning is difficult if old replicas can return with stale versions.

## 6. When is a per-entity sequence better than a global sequence?

**Answer:** When ordering is needed only within an account, document, or conversation. It avoids global coordination and allows independent entities to progress concurrently.
