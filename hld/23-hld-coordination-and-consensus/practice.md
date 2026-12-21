# Coordination and Consensus: Practice Q&A

## 1. Why does Raft need a majority quorum?

**Answer:** Majorities intersect, so two disjoint partitions cannot both independently commit conflicting entries under the protocol’s assumptions. A minority may remain available for reads depending on the system, but cannot safely commit quorum writes.

## 2. Why is leader election insufficient for safe ownership?

**Answer:** An old leader may be paused or partitioned and later resume. The protected resource should enforce a monotonically increasing fencing token or epoch so stale owners cannot write.

## 3. What is gossip good for?

**Answer:** Scalable, eventual dissemination of membership or status. It is not a substitute for quorum agreement on a critical decision because replicas may temporarily disagree.

## 4. What makes a distributed lock risky?

**Answer:** Lease expiry, pauses, and network delay can allow a previous holder to act after a new holder acquired the lock. Fencing tokens checked by the resource mitigate stale ownership.

## 5. When would Byzantine fault tolerance be appropriate?

**Answer:** When participants may behave arbitrarily or maliciously and the threat model justifies the protocol complexity, such as a consortium of distrustful operators. It is usually unnecessary for a trusted cluster designed for crash failures.

## 6. What is split brain?

**Answer:** Multiple nodes believe they are authoritative and accept conflicting writes. Prevent with quorum/ownership rules, fencing, and protocol epochs; reconcile according to protocol rather than wall-clock recency.
