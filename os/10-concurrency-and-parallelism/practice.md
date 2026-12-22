# Concurrency and Parallelism: Practice and Answer Key

1. **Can two coroutines on one CPU be concurrent?**
   - **Answer:** Yes. They overlap in logical progress but do not execute machine instructions simultaneously.
2. **Can parallelism occur with a single CPU?**
   - **Answer:** No for simultaneous instruction execution within ordinary one-core boundaries, though threads and processes can be concurrent.
3. **What is false sharing?**
   - **Answer:** Threads modify different variables in the same cache line, causing invalidation traffic even without logical shared variables.
4. **Why does a pool need bounded queues?**
   - **Answer:** To provide backpressure and prevent unbounded memory growth under burst demand.
5. **Give a safe thread-pool shutdown pattern.**
   - **Answer:** Reject or drain submissions, signal workers, stop accepting, join/drain tasks, and report incomplete work.

**Exercise:** A pool has 128 workers but 64 CPU-bound tasks run slowly. Name likely issues: oversubscription, cache contention, NUMA, or locks.
