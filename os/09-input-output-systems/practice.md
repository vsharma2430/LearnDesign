# Input/Output Systems: Practice and Answer Key

1. **Why is an interrupt handler short?**
   - **Answer:** It blocks or delays processor work and must be preemptible-safe; defer heavy work to scheduled context.
2. **What does DMA avoid?**
   - **Answer:** CPU involvement in every data byte/word transfer, though setup and completion remain.
3. **How does an IOMMU help?**
   - **Answer:** It provides device address translation/isolation and prevents an unauthorized device from arbitrary physical memory access.
4. **When does buffering help?**
   - **Answer:** A fast producer or slow consumer needs temporary decoupling, and bursts should not block immediately.
5. **Why is a print spooler useful?**
   - **Answer:** It accepts jobs while a printer is busy and serializes shared device access.

**Exercise:** Design keyboard and disk I/O. Keyboard should interrupt, disk should DMA. Explain deferred disk work and cache policy.
