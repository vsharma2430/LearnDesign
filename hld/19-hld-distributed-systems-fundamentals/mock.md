# Distributed Systems Fundamentals: Real-World Interview Q&A

## Scenario: A replicated key-value service loses a node

**Interviewer:** A three-replica key-value store loses one replica during writes. How does it recover?

**Candidate:** First I would clarify the consistency contract, write acknowledgment rule, and failure domain. If writes can proceed with a quorum, the surviving replicas accept the operation with a version/sequence that supports conflict resolution. If a replica is unavailable, the system may retain a bounded hinted handoff entry. When it returns, hints are replayed, then anti-entropy compares replica state to find any missed or conflicting values.

Reads that encounter stale versions may perform read repair, but that only heals accessed keys. The system needs background anti-entropy for cold keys. I would monitor replica lag, hint queue age, repair backlog, conflict rates, and quorum failures. If no quorum is available, the behavior must follow the chosen availability/consistency contract rather than silently accepting conflicting writes.

## Scenario: Payment API times out after charge submission

**Interviewer:** The client sees a timeout and retries a payment. How do you prevent a double charge?

**Candidate:** The client supplies a stable idempotency key for the logical payment. The service persists the key and outcome atomically with the operation or provider request reference. Repeated requests return the known outcome or an explicit pending state. If the provider call’s outcome is unknown, query/reconcile with the provider before issuing a new charge. Retries are bounded and use the same key.

## Scenario: Global service during a network partition

**Interviewer:** Two regions cannot communicate. Should both accept writes?

**Candidate:** It depends on the invariant. For independent user-owned records, partition ownership may allow writes locally. For a globally unique username or balance invariant, accepting in both regions can create conflict or overspend. I would preserve a single authoritative owner/quorum for that operation or reject/defer writes in the minority region. I would state the user-visible trade-off and recovery/merge policy.
