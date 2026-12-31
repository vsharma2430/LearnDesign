# Memory Management

## Chapter orientation

> **The central question:** How does virtual memory create isolation and capacity while keeping the common working set fast?

Separate address translation, allocation, protection, swapping, and replacement, then connect each to observed performance.

## Address spaces and allocation

**Logical/virtual addresses** are interpreted through mappings; **physical addresses** identify RAM or devices. A CPU converts virtual addresses with MMU hardware and page tables. Some systems also use segmentation or direct addresses.

**Address binding** can occur compile, load, or execution time. Virtual memory permits execution-time mapping and relocation. Static linking and absolute addresses reduce flexibility; dynamic loaders and position-independent code support sharing.

Memory allocators divide free space using first-fit, next-fit, best-fit, or buddy strategies. First-fit is fast and often practical; best-fit can leave unusable fragments; buddy allocators reduce external fragmentation but have internal rounding loss.

| Problem | Meaning | Mitigation |
|---|---|---|
| Internal fragmentation | Allocated block larger than requested | Smaller classes, size classes, paging |
| External fragmentation | Free RAM split into unusable gaps | Compaction, paging, coalescing |
| Metadata overhead | Allocator tracking bytes | Packed metadata, arenas |

**Swapping** moves whole processes or regions to backing storage. It differs from demand paging, which transfers individual pages. Excess swapping creates I/O and scheduling pressure.

## Virtual memory

### Paging and page tables

A **page** is a fixed virtual block; a **frame** is a fixed physical block. Page tables map virtual pages to frames and carry valid, present, protection, dirty, accessed, and execute controls.

Multi-level page tables reduce storage for sparse address spaces. Inverted tables bound metadata by physical pages, with lookup tradeoffs. A page-table walk can require memory accesses, but hardware caches translations.

### Segmentation

Segmentation uses variable logical regions such as code, data, heap, and stack with base/limit or segment descriptors. It helps protection and sharing, but external fragmentation and segment growth are harder. Modern OSes use paging and a small segmentation model or flat address spaces.

### TLB

A **Translation Lookaside Buffer** caches virtual-to-physical translations. A TLB hit avoids a page-table walk; a miss walks tables. Context switches may require flushing or address-space tags. Larger pages improve TLB reach but increase internal/page-copy granularity.

### Demand paging and page faults

Only needed pages are resident in demand paging. A valid resident access continues; a **page fault** occurs for missing or nonresident pages.

```mermaid
flowchart TD
    A[Memory access] --> B{Page mapping valid?}
    B -- no --> C[Protection fault]
    B -- yes --> D{Present?}
    D -- no --> E[Page fault]
    E --> F[Locate/reconstruct page]
    F --> G[Choose frame]
    G --> H[Update PTE and continue]
    D -- yes --> I[TLB lookup]
    I --> J[Physical access]
```

The OS handles major faults by reading disk and minor faults by establishing mappings, copy-on-write, or shared pages. Copy-on-write improves process creation but dirties pages when first written.

### Thrashing

**Thrashing** occurs when the working sets of tasks exceed memory and replacement causes continuous faults. Throughput falls despite runnable tasks.

Mitigations include process suspension/admission control, working-set estimates, larger memory, fewer concurrent tasks, locality fixes, and I/O prioritization.

## Page replacement

| Algorithm | Rule | Behavior |
|---|---|---|
| FIFO | Replace oldest resident page | Easy; can suffer Belady anomaly |
| LRU | Replace least recently used | Good locality, hard exact implementation |
| Optimal | Replace page used farthest in future | Offline best bound, not practical on demand |
| Second Chance | Approximate FIFO, clear reference bit | More robust than pure FIFO |

LRU is approximated with reference bits, aging counters, CLOCK/second-chance, or sampling. Page replacement must account for dirty pages, shared mappings, I/O in progress, and NUMA locality.

