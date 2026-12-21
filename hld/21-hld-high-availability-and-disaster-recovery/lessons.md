# High Availability and Disaster Recovery

## Chapter orientation

> **The design question:** Which failure must the system ride through automatically, and which event requires restoring a known-good state?

High availability and disaster recovery protect different time horizons. Failover tries to keep serving after component or site loss; recovery restores service and data after corruption, deletion, or a broad incident. Replication helps the first and can spread the second.

### Chapter map

1. **Availability topologies and failover** — Compare active and standby designs by recovery speed and write ownership.
2. **RTO, RPO, backup, and point-in-time recovery** — Translate business impact into measurable recovery targets.
3. **Chaos engineering and recovery readiness** — Verify the runbook and targets with controlled exercises.

High availability limits interruption during routine component failures; disaster recovery restores service and data after a larger event such as regional loss, corruption, or accidental deletion. Replication improves failover but can also replicate corruption. Backups and tested recovery procedures remain essential.

## 1. Availability topologies and failover

Active-active regions serve traffic concurrently. They improve local latency and can fail over quickly, but require conflict handling, global routing, and careful data ownership. Active-passive keeps a standby ready to take over, simplifying writes but potentially increasing failover time and leaving capacity underused.

Hot standby is provisioned and synchronized for rapid takeover; warm standby needs scaling or recovery work; cold standby is cheaper but takes longer. Multi-AZ deployments protect against a zone failure only when dependencies and network paths are also distributed. Failover needs health criteria, traffic steering, fencing to prevent dual writers, and a tested failback plan.

| Pattern | Recovery speed | Cost/complexity | Typical trade-off |
|---|---|---|---|
| Active-active | Fast routing failover | Highest conflict and coordination complexity | Local serving with multi-writer consistency challenges |
| Active-passive hot | Fast | Standby capacity and replication cost | Simpler authority, standby resource cost |
| Warm standby | Moderate | Partial capacity/automation | Scale-up delay |
| Cold standby | Slow | Lowest continuously running cost | Longer restore and validation |

## 2. RTO, RPO, backup, and point-in-time recovery

Recovery Time Objective (RTO) is the target time to restore service. Recovery Point Objective (RPO) is the maximum acceptable data loss measured in time. These targets must be derived from business impact and validated by exercises; they are not guaranteed by choosing a topology.

Backups should be isolated from production credentials and failure domains, encrypted, retained according to policy, and regularly restore-tested. Point-in-time recovery combines a base backup with logs/change records to restore to a selected moment. Validate integrity and application consistency before exposing restored data. Replicas are not backups because deletes and corruption can propagate.

```mermaid
flowchart LR
    P[Primary region] -->|continuous replication| S[Standby region]
    P -->|scheduled snapshots + logs| B[(Isolated backups)]
    F[Failure / corruption] --> D[Detect and declare]
    D --> R[Promote or restore]
    R --> V[Validate data and dependencies]
    V --> T[Route traffic and monitor]
```

## 3. Chaos engineering and recovery readiness

Fault injection tests a hypothesis about resilience under controlled conditions: instance loss, latency, dependency outage, or zone disruption. Start in low-risk environments, define blast radius and abort criteria, and verify customer-visible outcomes. Chaos testing does not replace backup restoration or regional failover drills.

| Exercise | Validates | Must measure |
|---|---|---|
| Kill one instance | Replication and health routing | Error rate, failover delay |
| Disable one zone | Fault-domain independence | Capacity, dependency placement |
| Restore backup | Recoverability | Actual RTO/RPO and data correctness |
| Regional failover | Runbook and traffic shift | Data loss, split-brain prevention |

Track achieved RTO/RPO, backup age, restore success, failover time, and unresolved runbook steps. See [practice.md](./practice.md) and [mock.md](./mock.md).

## Worked example: A bad delete replicates to the standby region

An active-passive replica can take over quickly after a region failure, but it may also receive an accidental deletion from the primary. A separate backup plus point-in-time recovery provides a path to an earlier state. The recovery exercise must measure how long service takes to return and how much recent data is missing.

| Mechanism | Useful for | Does not solve |
|---|---|---|
| Regional replica | Fast failover after site loss. | Corruption or deletion already replicated. |
| Isolated backup + restore | Recovery to a retained good point. | Immediate failover without restore time. |

---

## Chapter check

Before moving on, answer these questions without relying on the wording of the lesson:

1. State the difference between RTO and RPO in terms a product owner can validate.
2. Why is a replica not a backup?
3. What evidence would demonstrate that a restore target is achievable?

Tie each failure scenario to a recovery path, then prove the path with timed, data-checked exercises. Use [practice exercises](./practice.md) and [interview scenarios](./mock.md) to test the plan.
