# Inter-Process Communication: Practice and Answer Key

1. **Why do shared-memory users still need synchronization?**
   - **Answer:** Memory visibility and access ordering do not prevent lost updates or readers observing partial structures.
2. **Why does a pipe need framing?**
   - **Answer:** A pipe is a byte stream, so `write("A")`, `write("B")` need not appear as application messages.
3. **When would Unix-domain sockets be preferable to TCP loopback?**
   - **Answer:** Local-only communication can use OS credentials and avoid TCP/IP network semantics; still validate protocol and permissions.
4. **Give one signal limitation.**
   - **Answer:** It can be coalesced/limited in payload and should not carry normal application throughput.
5. **What local IPC mechanism is best for a 100 MB image copied once?**
   - **Answer:** Shared memory or a zero-copy/file-backed mapping often avoids repeated copying; a single temporary pipe copy may still be simpler.

**Protocol exercise:** Design producer/consumer IPC for batch video frames. State buffer size, frame metadata, synchronization, backpressure, and shutdown.

- **Model answer:** Ring of shared-memory slots with sequence numbers and semaphores/conditions, metadata for dimensions and timestamps, bounded admission, and an explicit shutdown message/barrier.
