# Data Structures for Scale: Real-World Interview Q&A

## Scenario: Find nearby drivers efficiently

**Interviewer:** A ride service needs drivers within a radius of a pickup point, with frequent location updates.

**Candidate:** I would index recent driver positions spatially and partition the index by region. A geohash grid is easy to distribute and query by neighboring cells, while a quadtree can adapt to varying density; an R-tree can suit rectangle-based queries. I would retrieve candidates from intersecting cells, then compute exact geographic distance and filter by availability and freshness.

Location updates are ephemeral and high-volume, so use TTL/leases and avoid treating the spatial index as the durable trip record. Hot downtown cells may need finer subdivision or capacity-aware partitioning. I would measure candidate count, cell skew, update lag, and matching latency.

## Scenario: Estimate unique active users from a huge event stream

**Interviewer:** Exact distinct counting is too expensive for a dashboard.

**Candidate:** HyperLogLog is a reasonable approximate cardinality sketch if its error is acceptable. Keep separate sketches by time bucket and merge them for larger windows, carefully accounting for overlap and expiration. Validate the estimate against exact samples. If the count triggers billing or eligibility, use exact authoritative data for that decision.

## Scenario: Reconcile two large replicas

**Interviewer:** Two storage replicas may differ after an outage. Comparing every object is expensive.

**Candidate:** Build Merkle trees over deterministic key ranges and compare root hashes. For mismatching branches, descend only into differing subtrees, then reconcile keys using version/conflict policy. Ensure the tree reflects a consistent snapshot or that concurrent updates are accounted for. Monitor scan duration and avoid saturating foreground traffic.
