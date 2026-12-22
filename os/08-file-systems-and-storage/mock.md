# File Systems and Storage: Technical Interview Mock

**Q1. A database calls `write()` and then reports success after power loss. Why might data be lost?**

**Answer:** `write()` reaches a cache but does not guarantee stable storage; use `fsync`/appropriate file-system and hardware semantics. Journaled metadata still needs data durability contracts.

**Q2. Your HDD queue runs SSTF and a request starves. How fix?**

**Answer:** Add aging or a fair/SCAN policy and latency-aware batching. SSTF only optimizes nearest seek and lacks a worst-case bound.

**Q3. An SSD has high write amplification. What causes it?**

**Answer:** Small/random writes, wear leveling, garbage collection, and filesystem erase/block granularity. Sequential aligned writes and free space provisioning can help.

**Q4. RAID rebuild is slow and another disk fails. What should the interview answer emphasize?**

**Answer:** The array is under stress and redundant data can be insufficient. RAID 5 has a one-disk-loss margin; use copy/replica and backup policies, monitor SMART, and test recovery.

**Q5. A file is reported as 100 MB but consumes 64 KB. Why?**

**Answer:** Sparse file: logical size and allocated blocks differ. A hole has no disk block and reads as zero.
