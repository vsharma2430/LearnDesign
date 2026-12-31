# Input/Output Systems

## Chapter orientation

> **The central question:** How should the OS move data between applications and devices with bounded latency and correct ordering?

Distinguish interrupt, DMA, buffering, polling, and device-driver responsibilities before comparing I/O policies.

## I/O mechanisms

### Interrupts

An **interrupt** requests CPU attention from hardware or software. The CPU saves state, enters an interrupt handler, acknowledges work, and schedules deferred processing. Interrupt coalescing combines events and improves throughput but adds latency.

Top-half handling is short and bounded; bottom halves, soft IRQs, threads, or workqueues perform large work outside the critical interrupt context. Interrupts expose priority inversion and reentrancy risks.

### DMA

**Direct Memory Access (DMA)** lets a device transfer between memory and itself without a CPU instruction for every byte. The CPU still sets descriptors, starts the operation, and handles completion.

DMA requires cache coherency and IOMMU/device address constraints. A CPU cache may hold stale bytes if DMA writes memory not marked coherent or invalidate policies are incorrect.

| Mechanism | CPU work | Latency/throughput | Use |
|---|---|---|---|
| Programmed I/O | Per operation | High CPU cost | Simple/fast devices |
| Interrupt I/O | Completion attention | Good moderate work | Keyboard/network completion |
| DMA | Setup/completion | Excellent bulk transfer | Disk, network, GPU |

## I/O performance

### Buffering

Buffering copies data between producer/consumer speeds or API boundaries. Double buffering lets one side fill while the other consumes. Buffers trade memory for throughput and can hide short stalls.

### Caching

Caching stores recently or predictably used data for fast access. OS page caches avoid repeated disk reads and buffer user writes. Eviction and writeback policies balance memory, latency, and durability.

Cache vs. buffer: a cache answers repeated reads with a copy of earlier data; a buffer regulates data movement and space. Systems use both together.

### Spooling

**Spooling** queues independent work outside the device, freeing producers and serializing a slow shared device. A print spooler stages files and sends jobs one by one.

Spooling changes delivery semantics: the submit operation may mean "accepted" rather than "printed." Retry, storage capacity, priorities, and disk failure must be managed.

