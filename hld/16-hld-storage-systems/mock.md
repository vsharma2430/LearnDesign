# Storage Systems: Real-World Interview Q&A

## Scenario: Store user-generated photos and videos

**Interviewer:** Design storage for uploads, thumbnails, originals, and user deletion requests.

**Candidate:** I would store media as objects and keep metadata, ownership, access policy, and lifecycle state in a separate database. Uploads use scoped credentials and validate size/type. Processing creates versioned thumbnails/transcodes asynchronously. A CDN serves derived public or authorized content; the origin remains durable object storage.

Lifecycle rules can move older originals to a cheaper tier while keeping commonly read derivatives hot. The model must capture retention, legal holds, encryption keys, regional residency, and deletion state. A deletion workflow removes or tombstones metadata, invalidates CDN copies, deletes derivatives, and tracks backups according to the agreed retention policy. I would report completion status rather than claiming immediate erasure where backups have scheduled expiry.

**Interviewer:** How do you protect against silent corruption?

**Candidate:** Compute and store checksums at ingest, verify on reads or background scrubs, and repair from another copy or parity fragments. Monitor checksum mismatches and repair backlog.

## Scenario: Reduce storage cost for a large archive

**Interviewer:** A company has petabytes of files rarely accessed. How do you reduce cost without losing recoverability?

**Candidate:** Classify access and retrieval objectives, then tier based on measured age/access rather than one arbitrary cutoff. Keep isolated backups and test sampled restores. Erasure coding may reduce capacity overhead for cold data, while replication may be preferable for hot objects or quick repair. Include retrieval fees, restore time, and rehydration bandwidth in cost estimates.

I would pilot on a representative dataset, validate integrity, and track lifecycle failures, retrieval latency, and savings. Retention and deletion rules must still apply across tiers.

## Scenario: One zone has multiple disk failures

**Interviewer:** A zone is losing nodes and the repair queue is growing.

**Candidate:** First preserve remaining fault tolerance: identify affected placement groups/fragments and prioritize repairs by risk, not merely age. Throttle background repair so it does not starve foreground I/O, but ensure capacity and bandwidth are sufficient. If the design spans independent zones, validate the failure domain assumptions and avoid placing all replicas in the affected zone. Communicate degraded durability and prevent risky maintenance until redundancy is restored.
