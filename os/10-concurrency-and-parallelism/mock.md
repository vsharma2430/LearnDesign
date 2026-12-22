# Concurrency and Parallelism: Technical Interview Mock

**Q1. A server doubles threads and throughput rises only 10%. Diagnose.**

**Answer:** Check Amdahl's serial fraction, lock contention, I/O saturation, memory bandwidth, NUMA, and false sharing. More threads do not create independent work.

**Follow-up: How would you measure?**

**Answer:** Profile CPU states, lock waits, context switches, queue depth, tail latency, and utilization per NUMA node.

**Q2. Is a threadsafe counter guaranteed to improve parallel throughput?**

**Answer:** No. A shared atomic counter serializes cache-line ownership and can become the bottleneck. Per-thread counters or partitioning may help.

**Q3. When are processes better than threads?**

**Answer:** Isolation, crash containment, security boundaries, and third-party native code favor processes. Communication and setup costs are then acceptable or shared memory is needed.

**Q4. What can thread pools hide?**

**Answer:** They hide thread creation and limit concurrency, but they do not fix slow blocking dependencies or prevent queue buildup.
