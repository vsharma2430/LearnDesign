# Database Fundamentals and Architecture: Practice Questions and Answers

Answer from first principles: state assumptions, row grain, SQL semantics, and edge cases. Use small examples to verify behavior.

## 1) Why do applications need a database instead of ordinary files?

**Answer:**

Because shared state needs concurrency control, transactions, constraints, indexing, authorization, backup, and recovery. Files generally leave these behaviors to application code.

## 2) What is the difference between an application architecture and a storage engine?

**Answer:**

The application architecture defines services and APIs; the storage engine defines page access, WAL, locking/MVCC, caches, and crash recovery.

## 3) Explain the four ACID properties.

**Answer:**

Atomicity makes a unit all-or-nothing, consistency preserves valid states, isolation limits concurrent transaction interference, and durability retains acknowledged commits.

## 4) How does CAP theorem differ from ACID?

**Answer:**

ACID describes transaction guarantees. CAP describes distributed trade-offs during network partitions.

## 5) What is the distinction between OLTP and OLAP?

**Answer:**

OLTP optimizes short concurrent transactions; OLAP optimizes large scans and analytics.

## 6) Compare relational and document databases.

**Answer:**

Relational systems favor constraints, joins, and transactions. Document databases favor flexible nested records and model-specific access patterns.

## 7) What happens during crash recovery?

**Answer:**

The database uses the WAL and storage state to restore committed operations and roll back incomplete work.

## 8) Why is 'NoSQL' not a consistency guarantee?

**Answer:**

It describes a data model or storage style, not a single behavioral contract. Systems vary widely in consistency and transactions.
