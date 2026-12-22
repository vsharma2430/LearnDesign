# Deadlocks: Technical Interview Mock

**Q1. Two threads acquire locks A and B in opposite order. Is deadlock inevitable?**

**Answer:** No. It is dangerous because an overlap can produce a cycle, but schedule, timeout, or lock release may prevent it in a run.

**Follow-up: Give the strongest fix.**

**Answer:** Define lock order and verify every acquisition path follows it. Backoff/try-lock plus rollback is useful but must be bounded and tested.

**Q2. A database transaction waits for a row lock. Is it a deadlock until killed?**

**Answer:** Not automatically. If it is waiting on a long transaction that later exits, it may proceed. Use the wait-for graph and timeout or cancellation state to distinguish.

**Q3. Why does Banker's algorithm add `Allocation` when a task completes?**

**Answer:** Hypothetical completion assumes the task releases all of its held resources, making them available for later tasks.

**Q4. A victim process cannot be safely terminated due to external side effects. What alternatives exist?**

**Answer:** Roll back an explicit transaction, preempt supported resources, add a timeout, or deadlock-avoid before grant. External effects require compensation or idempotency.
