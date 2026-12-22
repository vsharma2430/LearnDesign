# Core Concepts: Technical Interview Mock

## Scenario 1: Privilege boundaries

**Q1. Why does an OS need two privilege modes?**

**Strong answer:** Privilege separation limits damage and provides a controlled place for resource arbitration. User code can be preempted and replaced, but privileged code can affect memory mappings, I/O, and all processes.

**Follow-up: What can still go wrong in a monolithic kernel?**

**Answer:** A driver or subsystem can have a memory-safety or logic defect that executes in kernel mode, so privilege separation does not guarantee internal kernel safety.

## Scenario 2: Choosing architecture

**Q2. Your team proposes rewriting an embedded Linux-like system as a microkernel. Is the architecture alone sufficient?**

**Answer:** No. It may improve fault isolation and replaceability, but IPC latency, shared-state consistency, and service restart behavior could hurt the real-time workload. Measure end-to-end deadlines and fault recovery.

**Follow-up: When might monolithic architecture be preferable?**

**Answer:** When predictable fast internal communication, mature tooling, device support, or low IPC overhead are more important and strong internal isolation is not required.

## Scenario 3: System-call trace

**Q3. An application calls `read()`. What are the likely steps?**

**Answer:** The libc ABI prepares arguments, enters the kernel, the kernel validates the descriptor and count, looks up file state and permissions, waits or copies available data, and returns bytes plus status. The requested data may come from cache or storage.

**Follow-up: Why can `read()` be slow even after returning quickly once?**

**Answer:** Cold cache, disk latency, scheduler delay, device contention, or lock contention can vary; a single timing cannot establish all costs.

## Scenario 4: Boot investigation

**Q4. A server is powered on but cannot SSH. Where do you begin?**

**Answer:** Distinguish no power/firmware, bootloader failure, kernel panic, storage/init failure, network initialization, and SSH daemon failure. Use console logs and boot stage indicators.

**Follow-up: What is the first user-space process's role?**

**Answer:** It adopts the userspace lifecycle, starts and supervises services, and becomes part of system recovery. Exact identity depends on the OS (`init`, systemd, or equivalent).

## Scenario 5: Library versus kernel

**Q5. A user reports that `malloc()` leaks memory. Is this necessarily a kernel leak?**

**Answer:** No. A process can retain freed memory in libc arena structures, fail to call free, or keep mappings; the kernel only sees allocations/mappings at its interface. Inspect heap profiling and process RSS/VMS separately.
