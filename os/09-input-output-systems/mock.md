# Input/Output Systems: Technical Interview Mock

**Q1. A network card interrupts for every packet and CPU throughput falls. What can help?**

**Answer:** Interrupt coalescing, NAPI-style polling, batching, larger receive buffers, and RSS/queue affinity. Trade latency and interrupt utilization.

**Q2. DMA completed but users read stale data. Diagnose.**

**Answer:** Possible cache-coherence or invalidation problem. The device could write memory while CPU cache lines remain dirty. Use consistent DMA buffers or explicit barriers/cache ops.

**Q3. How does spooling differ from caching?**

**Answer:** Spooling stages jobs awaiting a slow device and may persist them; caching retains frequently used data for faster repeated access.

**Q4. Why can `write()` to disk return while data is still volatile?**

**Answer:** Page cache/writeback decouples application write from media write. Use `fsync`, storage flush, and application-level acknowledgment semantics if durability matters.
