# Transactions and Concurrency

## 1. What Is a Transaction?

A transaction is a unit of work with one commit/rollback boundary. It protects a logical operation such as transferring funds or reserving inventory. The database does not infer the full business operation from a SQL statement; the application must group statements explicitly.

```mermaid
stateDiagram-v2
    [*] --> Active
    Active --> PartiallyCommitted: final statement
    PartiallyCommitted --> Committed: log flush/commit
    Active --> Failed: error or constraint
    Failed --> Aborted: rollback
    Committed --> [*]
    Aborted --> [*]
```

The transaction lifecycle is typically active, then commit or rollback. A commit is complete only after the database satisfies its configured durability behavior. An application timeout can occur after a commit, so retried operations need idempotency.

## 2. ACID in Depth

| Property | Engineering meaning | Example mechanism |
|---|---|---|
| Atomicity | Commit all or no logical changes | Undo/redo and rollback log |
| Consistency | Constraints hold at valid boundaries | Keys, checks, referential rules |
| Isolation | Concurrent views follow the selected level | Locks or MVCC snapshots |
| Durability | Commit survives configured crash scope | Write-ahead log and storage acknowledgment |

Referential constraints and checks enforce database consistency, but they cannot enforce every cross-table business rule. Use the appropriate transaction boundary for invariants that require it.

## 3. Isolation Anomalies

| Anomaly | What happens | Typical consequence |
|---|---|---|
| Dirty read | A transaction sees an uncommitted change | It may act on rolled-back data |
| Non-repeatable read | Re-reading a row returns changed data | Work combines different versions |
| Phantom read | Re-running a predicate finds a new/deleted matching row | Range decisions become inconsistent |

Isolation levels differ between database engines and implementations. Use the engine's documented semantics rather than treating names as equivalent.

| Isolation level | Typical protections | Main trade-off |
|---|---|---|
| Read uncommitted | None guaranteed by name | Fastest but dirty data possible |
| Read committed | No dirty reads | Repeated reads/ranges may differ |
| Repeatable read | Stable row reads in many implementations | Range behavior varies |
| Serializable | Equivalent to some serial execution | Highest coordination and retry risk |

## 4. Locking and MVCC

Pessimistic locking waits or aborts on a conflicting lock. Optimistic/MVCC designs create snapshots and detect conflicts at commit or write time. MVCC readers often avoid blocking writers, while old snapshots can increase storage cleanup and read-write conflicts.

Lock granularity includes rows, ranges/predicates, pages, tables, and database objects. Index design affects lock scope: a predicate without a selective index may lock more rows or scan a larger range.

```mermaid
sequenceDiagram
    participant A as Transaction A
    participant DB as Database
    participant B as Transaction B
    A->>DB: Begin
    A->>DB: Read and update balance
    B->>DB: Begin
    B->>DB: Update same account
    DB-->>B: Wait or conflict
    A->>DB: Commit
    DB-->>B: Apply/abort/retry according to concurrency policy
```

## 5. Deadlocks

A deadlock occurs when transactions wait cyclically on resources. Two common solutions are consistent lock order and short transactions.

1. Acquire related rows in a stable order.
2. Keep transactions small and avoid user/network work inside them.
3. Use retries for retryable serialization/deadlock errors.
4. Monitor wait graphs and lock duration.
5. Re-read current state after an optimistic conflict.

An application retry must preserve idempotency and business rules. Blindly replaying all statements can duplicate effects.
