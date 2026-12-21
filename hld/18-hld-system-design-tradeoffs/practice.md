# System Design Trade-offs: Practice Questions and Answers

## 1. When scale vertically and when horizontally?

**Answer:** Vertical scale is simple and useful while a larger node provides adequate capacity and resilience. Horizontal scale helps exceed one-node limits and distribute failure/load, but requires partitioning and coordination. Use workload measurements and growth forecasts rather than assuming horizontal is always superior.

## 2. Concurrency versus parallelism?

**Answer:** Concurrency allows tasks to make progress in overlapping periods; parallelism executes multiple tasks simultaneously. An asynchronous single-threaded event loop is concurrent without parallel CPU execution. Parallel work can improve throughput but needs synchronization and may increase contention.

## 3. Strong versus eventual consistency?

**Answer:** Strong consistency provides an ordered view according to a defined contract, often with coordination latency or reduced availability during partition. Eventual consistency allows temporary stale/conflicting observations and later convergence. Apply strong guarantees to invariants that need them and weaker guarantees to tolerant reads.

## 4. Push versus pull?

**Answer:** Push lowers notification delay but makes fan-out and slow-consumer handling difficult. Pull lets consumers control rate and recover after outages, but adds polling delay and repeated reads. Persistent subscriptions often combine push delivery with pull-based replay.

## 5. Stateful versus stateless services?

**Answer:** Stateless instances are easier to replace and load balance when durable state is externalized. Stateful instances can reduce remote calls or support session continuity but need replication, placement, and recovery. Keep only bounded ephemeral state locally unless the benefit justifies the operational work.

## 6. How do you discuss cost versus performance?

**Answer:** Compare cost per useful operation and include compute, storage, network egress, redundancy, and operations. State the SLO and workload; then explain which latency/capacity improvement the extra cost buys and the threshold at which the design should change.
