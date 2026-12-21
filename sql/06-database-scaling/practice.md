# Database Scaling: Practice Questions and Answers

Answer from first principles: state assumptions, row grain, SQL semantics, and edge cases. Use small examples to verify behavior.

## 1) What is read replication?

**Answer:**

Copies of a primary's writes serve read traffic, with freshness determined by replication lag.

## 2) Compare synchronous and asynchronous replication.

**Answer:**

Synchronous acknowledges writes with replica coordination; asynchronous usually lowers latency but can lose acknowledged lagging data.

## 3) What is partitioning?

**Answer:**

Splitting a logical table into physical partitions for management, pruning, retention, or distribution.

## 4) What is sharding?

**Answer:**

Separating tenant or key ranges across independent database instances.

## 5) Why is shard-key choice critical?

**Answer:**

It determines routing, balance, join scope, and whether a tenant/key becomes a hot partition.

## 6) What consistency should read replicas expose?

**Answer:**

State read freshness explicitly: primary-only, bounded lag, session consistency, or eventual.

## 7) What database bottlenecks should be measured?

**Answer:**

CPU, memory, I/O, locks, connections, network, hot keys, log flush, and replication lag.

## 8) Why is sharding a last resort?

**Answer:**

It introduces routing, cross-shard queries, distributed transactions, rebalancing, and operational complexity.
