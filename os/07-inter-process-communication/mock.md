# Inter-Process Communication: Technical Interview Mock

**Q1. A service writes structured JSON to a pipe and the reader sees an invalid partial object. Why?**

**Answer:** Writes are a byte stream. The reader must frame messages or only consume complete records. One `write` is not a guaranteed application message boundary.

**Follow-up: What does a robust protocol add?**

**Answer:** Length prefixes, delimiters with escaping, framing, validation, EOF handling, and a protocol version.

**Q2. Shared memory is faster, so why not use it for every local service?**

**Answer:** It couples process memory lifecycles and requires synchronization, crash recovery, and permission management. A crash can leave inconsistent state.

**Q3. A retry over network IPC duplicates a database update. How should the protocol change?**

**Answer:** Use idempotency keys and deduplicate completed operations, or an exactly-once transaction at the service boundary. TCP retries do not guarantee application exactly-once behavior.

**Q4. What happens if a UNIX process exits while holding a shared-memory lock?**

**Answer:** Kernel memory cleanup does not necessarily release application mutex state. Use robust locks, fencing, deadlines, or parent recovery.
