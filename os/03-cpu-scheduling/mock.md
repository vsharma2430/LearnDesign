# CPU Scheduling: Technical Interview Mock

## Scenario 1: Two policies

**Q1. Why does SJF claim good average waiting time but remain uncommon alone?**

**Answer:** It needs accurate burst knowledge and can starve long work. Estimates can be wrong, and fairness/deadlines may matter more than the average.

**Follow-up: How can prediction be made practical?**

**Answer:** Use recent-burst estimates, priority aging, categories, and per-policy exceptions.

## Scenario 2: Time quantum

**Q2. Your interactive RR server feels slow after quadrupling the quantum. Why?**

**Answer:** Each task waits behind more runnable work before receiving CPU, increasing response time even though fewer switches occur.

**Follow-up: What data supports reducing or increasing it?**

**Answer:** Context-switch rate, CPU bursts, tail response, throughput, cache behavior, and workload composition.

## Scenario 3: Priority inversion

**Q3. A high-priority mail worker blocks on a lock held by a low-priority worker, but a medium-priority task keeps running. Diagnose.**

**Answer:** Priority inversion. The low-priority worker is starved of CPU, never releases the lock, and blocks high-priority work. Priority inheritance can temporarily raise the lock holder.

**Follow-up: Why is priority inheritance not a universal free fix?**

**Answer:** It may create new blocking, nesting complexity, or bounded preemption behavior. Lock holder duration and protocol correctness still matter.

## Scenario 4: Real-time overload

**Q4. A real-time system accepts more periodic tasks than schedulability allows. What happens?**

**Answer:** Some deadlines will be missed. Static or online admission control, overload shedding, or degraded modes prevent promising impossible guarantees.
