# Synchronization and Concurrency: Technical Interview Mock

**Q1. Two threads increment a counter but the result is wrong. What debugging steps do you recommend?**

**Answer:** Inspect whether increment is atomic in that language, identify the shared location, and replace ad hoc flags with a mutex, atomic, or serial operation. Add a happens-before and stress test.

**Follow-up: Would atomics always solve it?**

**Answer:** No. An atomic increment is fine for the counter but a transaction containing a read, condition check, and write needs a lock or an atomic algorithm.

**Q2. A service uses a semaphore as a mutex and one thread releases it. Why reject the design?**

**Answer:** Semaphores do not necessarily enforce ownership or prevent a thread from entering from one key and releasing from another. A mutex expresses resource ownership and support for priority/deadlock APIs.

**Q3. Reader-writer locking has a CPU-heavy workload but writers are starved. Which tradeoffs change under writer priority?**

**Answer:** New readers stop once writers are waiting, giving writers a bounded chance; average reader throughput may fall and read latency may rise.

**Q4. How do you test a lock implementation?**

**Answer:** Use randomized and stress workloads, mutual-exclusion invariants, race detectors, repeated CPU counts, lock-order diagrams, starvation probes, and fault injection. Unit tests alone rarely cover scheduling interleavings.
