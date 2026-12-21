# Coordination and Consensus

## Chapter orientation

> **The design question:** How do processes establish one safe owner or agreed log when messages can be delayed and nodes can pause?

Consensus provides an agreed decision under stated membership and fault assumptions; a lease or election alone does not stop a former owner from acting. The resource being protected must be able to reject stale ownership, usually by checking an increasing fencing epoch.

### Chapter map

1. **Consensus and leader election** — Use quorum-backed decisions and distinguish election from safe ownership.
2. **Gossip and distributed locking** — Use eventual dissemination and locks only with explicit stale-holder protection.
3. **Byzantine faults and split brain** — Match protocol complexity to the fault and trust model.

Coordination lets independent processes agree on ownership, configuration, or an ordered log despite failures. Consensus is not a generic “distributed lock”: it has assumptions about membership, network communication, and the number/type of failures tolerated.

## 1. Consensus and leader election

Consensus protocols such as Raft or Paxos let a quorum agree on a value or replicated log. In crash-fault settings, a majority quorum can continue while a minority is unavailable; a network partition cannot allow both sides to safely commit conflicting decisions. A leader sequences writes, and terms/epochs help reject stale leaders. Consensus availability depends on reachable quorum and stable communication.

Leader election selects a coordinator, but election alone does not prevent an old leader from acting after a partition. Use monotonically increasing fencing tokens checked by the protected resource. Leases need bounded clock assumptions or a consensus-backed authority. Avoid using a lock when a single-writer partition or idempotent operation would be simpler.

## 2. Gossip and distributed locking

Gossip spreads membership and state probabilistically with scalable network cost. It is eventually convergent and useful for health dissemination, not immediate global truth. Membership entries should expire or be refuted so transient network delays do not permanently remove healthy nodes.

Distributed locks coordinate access to a shared resource but can be unsafe if a holder pauses past its lease and resumes. Fencing tokens make each ownership epoch distinguishable. Keep locks short, define lease renewal and crash behavior, and ensure the data store enforces the token. If the operation can be made idempotent or partition-owned, that is often safer.

## 3. Byzantine faults and split brain

Byzantine fault tolerance handles arbitrary faulty or malicious participants, requiring stronger assumptions and more communication than crash-fault consensus. It is appropriate only when the threat model includes mutually distrustful or compromised nodes. In ordinary service clusters, authenticated membership and crash-fault handling are usually simpler.

Split brain occurs when two components both believe they are authoritative. Prevent it with quorum rules, fencing, and explicit write ownership; detect it through epoch/term checks. During recovery, reconcile state according to the protocol, not by accepting whichever node has the newest wall-clock timestamp.

```mermaid
flowchart TD
    N[Nodes propose value] --> Q{Quorum reachable?}
    Q -->|yes| L[Leader/term commits ordered value]
    Q -->|no| W[Writes pause or become unavailable]
    L --> F[Fencing epoch checked by resource]
```

| Approach | Fault model | Strength | Cost |
|---|---|---|---|
| Raft/Paxos-style consensus | Crash/omission faults | Quorum-backed ordered state | Coordination latency; minority unavailable |
| Gossip | Delay and partial membership knowledge | Scalable eventual dissemination | No immediate authoritative agreement |
| Lease lock | Cooperative processes with timing assumptions | Simple temporary ownership | Stale holder risk without fencing |
| Byzantine consensus | Arbitrary/malicious participants | Tolerates stronger adversary model | Higher complexity and communication |

Use consensus for small critical metadata or ordered logs, not every request by default. See [practice.md](./practice.md) and [mock.md](./mock.md).

## Worked example: A paused lock holder resumes after its lease expires

Worker A holds fencing token 41, pauses for a long time, and loses its lease. Worker B acquires token 42. If A resumes, the storage service rejects its write carrying token 41; expiring the lock alone would not stop that stale process from sending a request.

| Mechanism | Protection | Caveat |
|---|---|---|
| Lease expiry | Lets another worker attempt takeover. | Old holder may resume and still act. |
| Fencing token checked by resource | Rejects writes from an older ownership epoch. | The protected resource must enforce token order. |

---

## Chapter check

Before moving on, answer these questions without relying on the wording of the lesson:

1. Why can a leader election succeed while split-brain writes remain possible?
2. What does a quorum guarantee during a network partition?
3. Where must fencing tokens be checked to protect shared state?

The safe owner is defined by the resource that accepts writes, not by a process’s belief that its lease is still valid. Use [practice exercises](./practice.md) and [interview scenarios](./mock.md).
