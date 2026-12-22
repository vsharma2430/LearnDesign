# Processes and Threads: Practice and Answer Key

## Part A: Recall

1. **Can two processes ever share memory without IPC?**
   - **Answer:** Not by ordinary independent address spaces. Shared mappings, shared libraries, copy-on-write, or IPC mechanisms can create controlled sharing.
2. **What state is a process in while blocked on disk I/O?**
   - **Answer:** Waiting/blocked, not running or ready.
3. **What fields in a PCB are essential to resume execution?**
   - **Answer:** Saved registers/program counter, process state, address-space reference, and scheduling information.
4. **Why might one thread corrupt another thread but a process usually cannot corrupt an unrelated process?**
   - **Answer:** Threads share a process address space; processes are independently protected.

## Part B: Lifecycle trace

A process starts, waits for keyboard input, is suspended by the shell, receives input, resumes, and exits.

**Answer:** New → Ready → Running → Waiting; suspension may add `Stopped`; input moves it to Ready; resuming may make it Running; termination produces a final/zombie or reaped state depending on wait semantics.

## Part C: Process/thread calculation

A web server creates one OS thread per connection. 5,000 connections are idle and 10 are active.

- **Expected concern:** Creation and stack/resource overhead, scheduler and cache load, and thundering herd behavior.
- **Alternative:** Thread pool or event loop plus asynchronous I/O.
- **When threads win:** CPU-bound independent handlers or when blocking APIs dominate and an async conversion is infeasible.

## Part D: Context-switch experiment

Write a benchmark that alternates work on two processes and two threads.

- **Answer outline:** Separate CPU-bound and I/O-bound cases; run repeated trials; report throughput and tail latency. Control affinity, TLB/cache effects, and warm-up.
- **Interpretation:** A process switch may include address-space replacement; a thread switch remains in the process but still changes execution state.

## Part E: Open design

Choose process or thread isolation for:

| Workload | Better unit | Rationale |
|---|---|---|
| PDF renderer plugin with third-party code | Process | Fault and memory isolation |
| Matrix multiplication over independent blocks | Threads/processes | Threads when sharing input/output; processes for isolation |
| Independent `git` commands | Processes | Existing OS process model and resource isolation |
