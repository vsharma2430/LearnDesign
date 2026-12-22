# Memory Management: Technical Interview Mock

**Q1. A process starts fast, but performance falls after all tasks launch. Diagnose.**

**Answer:** Working sets may exceed RAM, producing thrashing, page faults, and disk queuing. Compare fault and I/O counters with available memory and suspend or batch a subset.

**Follow-up: Why can adding faster disk fail?**

**Answer:** It reduces fault latency but not the page-fault frequency or memory pressure; admission control or locality fixes address the root.

**Q2. Is virtual memory always more secure than physical addressing?**

**Answer:** It enables isolation and permissions, but mapped shared memory, executable pages, speculative execution, and kernel bugs remain risks. Virtual memory is a mechanism, not a complete security policy.

**Q3. Why use large pages?**

**Answer:** They increase TLB coverage and reduce table walks, but waste or increase internal fragmentation and memory-copy granularity.

**Q4. How does copy-on-write improve `fork`?**

**Answer:** Child and parent share private mappings initially and copy only upon writes, avoiding eager memory copying.

**Follow-up: What is the downside?**

**Answer:** Metadata remains; every write to a private COW page faults and can split pages. Program patterns that write heavily lose the benefit.
