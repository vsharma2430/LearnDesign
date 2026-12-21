# High Availability and Disaster Recovery: Real-World Interview Q&A

## Scenario: Design recovery for a regional commerce service

**Interviewer:** Orders must survive a region outage. The business targets an RTO of 30 minutes and RPO of 5 minutes. What architecture and process do you propose?

**Candidate:** I would clarify whether checkout can pause during failover and whether payment/inventory providers are region-independent. A primary region with a warm standby may meet those targets if data replication lag stays within five minutes and promotion can be tested within thirty. Application images, infrastructure definitions, secrets recovery, DNS/traffic changes, and dependency configuration must all be part of the runbook.

The database uses a defined replication mode and write acknowledgment contract. Independent backups and point-in-time recovery cover corruption and operator errors. Failover includes fencing the old primary, promoting the standby, validating data, and then routing traffic. We would conduct regular exercises and measure actual RTO/RPO, replication lag, backup restore time, and error rate during recovery.

**Interviewer:** Would active-active be better?

**Candidate:** Only if low regional latency or faster failover justifies multi-region write coordination and conflict complexity. The stated targets may be met more simply with warm standby; compare evidence before adding multi-writer operations.

## Scenario: A bad deployment corrupts replicated records

**Interviewer:** Both primary and replicas now contain incorrect data.

**Candidate:** Stop the corrupting writer, preserve logs and forensic evidence, identify the affected interval, then restore to a point before corruption into an isolated environment. Validate and selectively replay legitimate changes if possible before promotion. Replication alone cannot recover this case. Review backup immutability, restore permissions, and detection time.

## Scenario: Validate a chaos experiment

**Interviewer:** A team wants to kill random production nodes to “test resilience.”

**Candidate:** Start with a specific hypothesis, limited blast radius, clear abort conditions, and customer-impact monitoring. Verify redundancy and rollback before injecting failure. Begin in a staging environment or a small production cohort, and avoid broad random failure until recovery behavior and ownership are understood. Chaos work supplements, not replaces, planned failover and restore drills.
