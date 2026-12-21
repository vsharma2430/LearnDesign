# High Availability and Disaster Recovery: Practice Q&A

## 1. Define RTO and RPO.

**Answer:** RTO is the target time to restore service; RPO is the maximum acceptable data loss measured in time. Both are business requirements that must be validated in recovery exercises.

## 2. Active-active versus active-passive?

**Answer:** Active-active serves traffic in multiple sites and can fail over quickly, but requires multi-writer conflict handling and global routing. Active-passive simplifies write authority but may take longer to promote and costs standby capacity.

## 3. Why are backups needed if data is replicated?

**Answer:** Replication propagates accidental deletes and corruption. Isolated, versioned backups allow restoration to a prior state and can protect against compromised production credentials.

## 4. Hot, warm, and cold standby?

**Answer:** Hot is ready for rapid takeover at higher cost; warm has partial capacity and needs scaling; cold is cheapest but requires longer provisioning/restoration. Match the approach to tested RTO and budget.

## 5. What does a multi-AZ deployment protect against?

**Answer:** Failure of a single availability zone, if compute, storage, and dependencies are distributed. It does not automatically protect against region-wide events, shared control-plane failures, or application-level corruption.

## 6. How do you test disaster recovery?

**Answer:** Run a controlled failover and restore exercise, validate data correctness and application dependencies, measure actual RTO/RPO, and update runbooks. A backup job reporting success is not a restore test.
