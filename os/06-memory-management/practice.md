# Memory Management: Practice and Answer Key

1. **How is virtual address 0x401000 mapped to RAM?**
   - **Answer:** Page-table indices and offset identify a frame; the MMU combines the frame with the page offset after TLB/page-table lookup.
2. **Give an example of internal fragmentation.**
   - **Answer:** A 10-byte request receives a 64-byte page or allocator block; 54 bytes may not be separately usable.
3. **What happens during a minor versus major page fault?**
   - **Answer:** A minor fault needs no disk block (copy-on-write or zero-fill); a major fault waits for backing storage.
4. **Why can FIFO have Belady's anomaly?**
   - **Answer:** Replacing oldest residency does not guarantee that more frames always reduce misses.
5. **Why is LRU costly to implement exactly?**
   - **Answer:** Updating or tracking every access order at hardware speed needs extra metadata or approximation.

**Replacement trace:** Pages 1,2,3,1,4,1; frames=3.

- **FIFO:** misses 1,2,3,4 = 4; replace 1,2,3 as order.
- **LRU:** misses 1,2,3,4 = 4? Sequence: 1 2 3 misses, 1 hit, 4 evicts2, 1 hit. =4.
- **Second Chance:** reference behavior may differ; use given reference-bit policy.

**Design prompt:** A database repeatedly scans 1000 pages but only needs 100 resident pages. Explain buffer pool, prefetch, and thrashing mitigation.
