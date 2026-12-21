# Transactions and Concurrency: Practice Questions and Answers

Answer from first principles: state assumptions, row grain, SQL semantics, and edge cases. Use small examples to verify behavior.

## 1) What is a transaction?

**Answer:**

A unit of work with one commit or rollback boundary.

## 2) Define dirty, non-repeatable, and phantom reads.

**Answer:**

Dirty reads see uncommitted data; non-repeatable reads see changing row values; phantom reads see changing result sets for a predicate.

## 3) Compare MVCC and pessimistic locking.

**Answer:**

MVCC gives snapshots and checks conflicts at read/commit; pessimistic locking reserves resources before work.

## 4) What is repeatable read?

**Answer:**

A level in which read behavior must remain stable according to that engine's documented implementation.

## 5) What causes a deadlock?

**Answer:**

Transactions wait cyclically for resources held by each other.

## 6) How should a transaction retry serialization failures?

**Answer:**

Rerun the whole logical operation from a correct state using idempotency and current business invariants.

## 7) Why keep transactions short?

**Answer:**

Short transactions reduce lock duration, abort cost, and the chance of conflicts/deadlocks.

## 8) When might serializable isolation be needed?

**Answer:**

When concurrent operations must not permit anomalies that weaker levels allow.
