# File Systems and Storage: Practice and Answer Key

1. **Does deleting a hard link delete file data immediately?**
   - **Answer:** It removes the link and decrements link count; data remains until the last link and open handle are gone.
2. **What is stored in an inode?**
   - **Answer:** Metadata and block/extents pointers, not the directory name.
3. **Why can journaling require a metadata scan?**
   - **Answer:** It prevents ordinary full scans and narrows recovery to journal records, though data/state and implementation vary.
4. **Compare SSTF and SCAN.**
   - **Answer:** SSTF minimizes immediate travel but may starve; SCAN gives bounded direction sweeps.
5. **Why is RAID 1 not a backup?**
   - **Answer:** It protects some disk failures but not deletion, corruption, or disaster if shared.

**Scheduling trace:** Requests 82,170,43,140,24,16,190; head 50, moving upward. For CLOOK, visit 82,140,170,190,24,16,43.
