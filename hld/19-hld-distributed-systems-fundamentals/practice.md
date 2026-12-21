# Distributed Systems Fundamentals: Practice Q&A

## 1. Why does a timeout not prove an operation failed?

**Answer:** The server may have completed the operation but its response was delayed or lost. The caller has an unknown outcome and must use an idempotency key/status lookup or safely repeat the request.

## 2. Compare partitioning and replication.

**Answer:** Partitioning divides ownership/data to distribute capacity; replication stores copies to improve availability or read capacity. Replication creates consistency and repair work, while partitioning creates routing and cross-partition query costs.

## 3. What is anti-entropy?

**Answer:** A background process compares replicas to find and repair divergence, often using hashes or Merkle trees. It repairs cold data missed by read-triggered repair, but consumes bandwidth and may take time.

## 4. Read repair versus hinted handoff?

**Answer:** Read repair reconciles replicas when a read detects mismatch. Hinted handoff temporarily stores an update for an unavailable replica and forwards it after recovery. Hints need expiry/storage limits and do not replace full reconciliation.

## 5. Why can retries reduce reliability?

**Answer:** Retries multiply load during an outage and may duplicate side effects. Use bounded exponential backoff with jitter, deadlines, idempotency, and a retry budget; shed load when a dependency is saturated.

## 6. Do quorum reads and writes guarantee linearizability?

**Answer:** Not by themselves. The guarantee depends on replication protocol, intersecting quorums, versions, conflict resolution, and failure assumptions. State the actual consistency contract.

## 7. What is partial failure?

**Answer:** Some components or network paths fail while others continue. A distributed design should isolate unhealthy dependencies and preserve independent functions instead of treating the whole system as either fully up or down.
