# Storage Systems: Practice Questions and Answers

## 1. Object versus file versus block storage?

**Answer:** Block storage exposes volumes and suits databases or filesystems needing low-level random access. File storage exposes shared path semantics and suits shared directories. Object storage uses keys and whole objects, scaling well for media and backups but generally not providing POSIX behavior or cheap in-place mutation.

## 2. Replication or erasure coding?

**Answer:** Replication stores complete copies and usually offers simpler, lower-latency recovery at higher raw capacity cost. Erasure coding stores data and parity fragments, reducing storage overhead for large datasets but adding encoding and reconstruction costs. Select based on access frequency, repair bandwidth, failure domains, and recovery objectives.

## 3. Why is replication not a backup?

**Answer:** Replication may copy accidental deletion, corruption, or malicious changes immediately. A backup should have independent retention and access controls and be restorable to a prior point. Regular restore tests validate the backup rather than merely confirming that files exist.

## 4. What is content-addressable storage?

**Answer:** Objects are identified by a digest of their content. This helps detect corruption and deduplicate identical content, but requires collision-safe design and care not to expose whether a sensitive object already exists.

## 5. What must a lifecycle policy specify?

**Answer:** Transition timing, access/retrieval expectations, minimum retention, deletion behavior, legal holds, and handling of derived copies. Cold tiers can lower storage cost but retrieval fees and delay may be substantial.

## 6. What operational signals matter for a distributed storage cluster?

**Answer:** Capacity forecast, failed checksums, replication/repair backlog, degraded fragment count, restore duration, metadata-service health, and lifecycle transition failures. Total free space alone can hide a failure to repair data.
