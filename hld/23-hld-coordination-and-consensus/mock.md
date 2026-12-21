# Coordination and Consensus: Real-World Interview Q&A

## Scenario: Elect a leader for a scheduled job

**Interviewer:** Several workers may execute a monthly billing job, but it must run once. How do you coordinate it?

**Candidate:** First, I would make the job idempotent using a billing-period key, because coordination alone cannot guarantee exactly-once side effects across crashes. A consensus-backed lease/lock can nominate one worker, and the job records a monotonically increasing fencing epoch. The billing store rejects writes from older epochs and enforces a unique period/customer operation.

If a worker pauses beyond lease expiry, a new owner may start, but the fencing check prevents the old owner from committing. The workflow records progress durably and can resume. I would monitor lease churn, duplicate attempts, job completion, and stuck partitions.

## Scenario: A coordination cluster loses quorum

**Interviewer:** A three-node cluster has only one reachable node. Should it accept configuration changes?

**Candidate:** No, not if changes require quorum consensus. Accepting them on one isolated node risks conflicting state with the majority when connectivity returns. The system should clearly report unavailable writes, retain safe reads only if protocol permits, and restore quorum through recovery. Adding a replacement node must follow membership-change rules.

## Scenario: Is a gossip heartbeat enough to route writes?

**Interviewer:** The service uses gossip membership and marks the lowest-latency node as leader.

**Candidate:** Gossip membership is eventually consistent and latency measurements can fluctuate. It can help discover candidates but is insufficient for authoritative write leadership. Use a consensus/lease authority and fencing enforced at the data store. Apply hysteresis to health signals to avoid leader flapping.
