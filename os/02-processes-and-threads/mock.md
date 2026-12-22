# Processes and Threads: Technical Interview Mock

## Scenario 1: Process state

**Q1. A process calls a blocking read. Why does the OS move it to Waiting rather than leave it Running?**

**Strong answer:** The task cannot make progress, so leaving it running would waste CPU. The OS records the wait event and selects another ready task.

**Follow-up: How does it become runnable?**

**Answer:** The device or I/O completion path sends an event or wakes the waiting task, which moves to Ready and awaits scheduling.

## Scenario 2: Context switch

**Q2. Your benchmark shows high CPU time and low application throughput. Could context switching be the cause?**

**Answer:** Yes, especially if switching is frequent or cache/TLB misses dominate. Use run-queue, scheduler, and context-switch counters, then vary work granularity and affinity.

**Follow-up: Are all context switches equally expensive?**

**Answer:** No. Thread switches avoid process address-space replacement, and hardware/cache state plus kernel work varies. Work locality matters.

## Scenario 3: Threads and crash isolation

**Q3. A web app's two features run in threads. One segfault. What happens?**

**Answer:** In many runtimes, a fatal memory fault terminates the entire process, because address-space and process resources are shared. Per-feature worker processes can isolate failures.

**Follow-up: What tradeoff is introduced?**

**Answer:** Worker processes require IPC, copy or share data explicitly, and have higher restart and communication costs.

## Scenario 4: User threads

**Q4. Why might a user-level thread library not utilize all CPUs?**

**Answer:** It has no kernel schedulable parallel units in a many-to-one mapping. Blocking operations may also prevent the process from running another user thread.

**Follow-up: How can a runtime improve this?**

**Answer:** Map onto multiple kernel threads, perform nonblocking/asynchronous I/O, or use scheduler-aware blocking interfaces.

## Scenario 5: Real design

**Q5. You are designing an image transcoder: decode, transform, and encode many independent images. Discuss process versus thread.**

**Answer:** Threads are efficient if shared bounded buffers and immutable work units are enough. Processes add crash isolation and sandboxing but require IPC/shared memory. Threads also need accurate CPU affinity and backpressure. Process workers are useful for third-party decoders or memory leaks.
