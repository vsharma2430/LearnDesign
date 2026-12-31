# Inter-Process Communication (IPC)

## Chapter orientation

> **The central question:** How should independent processes exchange data or signals without losing ordering, synchronization, or resource ownership?

Compare mechanism semantics, copy cost, naming, access control, and failure behavior. (IPC)

## IPC models

IPC lets processes exchange data or events. **Shared-memory** models expose a common mapped region; **message passing** transfers discrete or stream data through the OS. Every IPC design needs a synchronization and ownership contract.

### Shared memory

Processes map the same physical pages. Data copies can be avoided, but readers and writers need locks, atomics, or other ordering. Shared memory is fast for large/steady data on one machine, but cannot itself make distributed processes consistent.

### Message passing

A sender calls an API and a receiver receives a message. The OS or library may copy data, route it, or reference it. Messages help isolate state and can provide a clear lifecycle, but serialization and queue overhead reduce large-transfer throughput.

### Pipes

A **pipe** is a byte stream, normally FIFO and unidirectional. Anonymous pipes connect related processes (shell `producer | consumer`); named pipes exist in a namespace and allow unrelated processes.

Pipes preserve order but have no application message boundaries. Writers block or return partially depending on API/nonblocking mode; readers must handle EOF and interrupted calls.

### Message queues

Message queues hold tagged/discrete messages. They help with direction, priority, and producer/consumer decoupling. Capacity limits, delivery semantics, ordering, and blocking behavior vary; a queue is not inherently durable or exactly-once.

### Sockets

Sockets support stream or datagram communication. Unix-domain sockets communicate locally with OS-specific addressing; TCP/UDP/IP sockets communicate across hosts.

| Property | Stream socket | Datagram socket |
|---|---|---|
| Boundary | Byte stream | Message/datagram |
| TCP reliability | Ordered, retransmitted | UDP no reliable delivery |
| Latency | Head-of-line possible | Lower protocol overhead |
| Use | RPC, files, persistent sessions | DNS-like bursts, telemetry |

Network communication can fail by loss, partition, delay, and endpoint crash; local IPC usually has less link loss but can still fail with process death.

### Signals

Signals notify a process of events or faults and can carry limited metadata. They are asynchronous and have process/thread/pid semantics. The same signal may be blocked, ignored, caught, or default-terminated.

Use signals for lifecycle and exceptional control, not as a general high-throughput data channel. Keep handlers minimal and use async-signal-safe operations.

## Choosing an IPC mechanism

| Need | Often suitable | Caveat |
|---|---|---|
| Large local data, repeated transfer | Shared memory | Synchronization and teardown |
| Simple streaming | Pipe | No typed messages |
| Independent producer/worker jobs | Queue | Backpressure, retries |
| Cross-host request/reply | Socket/RPC | Serialization, latency, failure |
| Process control/lifecycle | Signals | Limited payload and semantics |

For data sharing, choose memory ownership and synchronization. For network communication, define durability, retries, idempotency, authentication, and timeouts. One mechanism can be combined with another: a shared-memory ring may carry data while an eventfd/socket-like mechanism signals availability.

