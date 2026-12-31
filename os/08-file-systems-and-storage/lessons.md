# File Systems and Storage

## Chapter orientation

> **The central question:** How does the OS organize persistent data, enforce a namespace, and maintain integrity across crashes and device failures?

Follow an operation from an application API through caching, file-system metadata, allocation, and the storage device.

## File-system fundamentals

A file system maps names to persistent objects and coordinates allocation, metadata, access control, caching, and crash recovery. Typical operations include create, open, read, write, seek, truncate, fsync, close, unlink, and directory lookup.

### Directories

Directories are mappings from names to entries. Single-level trees, hierarchical directories, and mount namespaces organize namespace. Lookup uses component traversal and permissions. Hard links point to the same inode; symbolic links store a path reference.

### Inodes

An **inode** stores file metadata and block pointers, excluding the human name. It commonly contains type, owner/group, permissions, size, timestamps, link count, and allocation pointers.

Names are directory entries. Deleting a name decrements link count; data remains allocated until the final link and open references are released.

### File allocation

| Method | Strength | Weakness |
|---|---|---|
| Contiguous | Simple sequential access | External fragmentation/growth |
| Linked | Easy growth | Poor random access |
| Indexed (block map) | Random access and growth | Index block overhead/levels |
| Extents | Compact ranges | Range allocation, fragmentation |

Modern file systems use block allocation with extents, trees, and free-space structures; exact allocation differs.

### Journaling

Journaling records metadata or full data before or during commits, enabling recovery after crash. A write-ahead journal may make metadata atomic but does not necessarily guarantee application data durability unless data journaling or `fsync` semantics are used.

It reduces lengthy full scans but adds writes and may double data traffic.

## Storage devices and scheduling

### Disk scheduling

Seek and rotational latency motivate scheduling. FCFS is simple; SSTF minimizes nearby seek greedily but can starve; SCAN/elevator moves in one direction and returns; CLOOK is circular and avoids an outermost full sweep.

Modern kernels combine I/O schedulers with device/queue knowledge. SSD I/O does not need identical seek ordering, and large systems prioritize latency, fairness, and batching.

### SSD versus HDD

| Feature | HDD | SSD |
|---|---|---|
| Latency | Seek/rotation | NAND/electronics, wear controller |
| Sequential | Good | Very good |
| Random read | Poorer | Much better |
| Write behavior | In place | Erase blocks, wear-leveling, GC |
| Failure | Mechanical | Wear, capacity, controller |

SSDs use a logical-to-physical Flash Translation Layer and over-provisioning. TRIM informs that blocks are reclaimable. Durability depends on workload and overprovisioning.

### RAID

RAID combines disks for redundancy or performance:

| RAID | Method | Tradeoff |
|---|---|---|
| 0 | Striping | Throughput, no redundancy |
| 1 | Mirroring | Strong simple redundancy, 50% usable |
| 5 | Distributed parity | Tolerates one disk loss, rebuild risk |
| 6 | Double parity | Tolerates two losses, write overhead |
| 10 | Mirrors plus stripes | Good performance/recovery, 50% usable |

RAID is not backup: it does not protect from deletion, ransomware, or corruption. Rebuild can stress remaining disks and take long in large arrays.

