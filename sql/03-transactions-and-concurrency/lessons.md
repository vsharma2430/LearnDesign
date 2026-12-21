# Transactions and Concurrency

## Chapter orientation

> **The central question:** Which concurrent histories are allowed, and what should an application do when the database rejects one?

### A useful way to read this chapter

- Treat a transaction as a business operation, not just a group of SQL statements.
- Write the interleaving of two transactions that could break an invariant.
- Separate a database rollback from an application timeout: the caller may not know whether a commit succeeded.

### Chapter map

1. **1. What Is a Transaction?** — make a multi-statement business change all-or-nothing.
2. **2. ACID in Depth** — connect transaction guarantees to checks and recovery.
3. **3. Isolation Anomalies** — predict what two overlapping transactions can observe.
4. **4. Locking and MVCC** — compare waiting on conflicts with reading snapshots.
5. **5. Deadlocks** — identify cycles and retry safely.


## 1. What Is a Transaction?

A transaction is a unit of work with one commit/rollback boundary. It protects a logical operation such as transferring funds or reserving inventory. The database does not infer the business operation from one statement; the application must group all state changes that maintain the invariant.

### Worked example: transfer ten units

Suppose accounts A and B have balances `70` and `30`. A transfer of `10` must debit A and credit B in the same transaction:

```sql
BEGIN;
UPDATE accounts
SET balance = balance - 10
WHERE account_id = 'A' AND balance >= 10;
-- The application must verify exactly one row changed.
UPDATE accounts
SET balance = balance + 10
WHERE account_id = 'B';
COMMIT;
```

If either update does not affect the expected account, roll back instead of committing half a transfer. After success, the expected balances are A=`60`, B=`40`, and the sum remains `100`. Transaction syntax and affected-row APIs vary slightly by driver, but the invariant is portable.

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

The lifecycle is typically active, then commit or rollback. A commit is complete only after the configured durability condition is met. A client timeout is not proof of rollback: the server may have committed while the response was lost. Retrying a payment or transfer therefore needs an idempotency key or a way to check the operation's recorded outcome.

## 2. ACID in Depth

| Property | Engineering meaning | Example mechanism |
|---|---|---|
| Atomicity | Commit all or no logical changes | Undo/redo and rollback log |
| Consistency | Constraints hold at valid boundaries | Keys, checks, referential rules |
| Isolation | Concurrent views follow the selected level | Locks or MVCC snapshots |
| Durability | Commit survives configured crash scope | Write-ahead log and storage acknowledgment |

Referential constraints and checks enforce some database consistency, but not every business rule. For example, a check can require `balance >= 0` on one row; a transfer also needs both account updates to commit together. Define the transaction boundary around the complete invariant.

## 3. Isolation Anomalies

| Anomaly | What happens | Typical consequence |
|---|---|---|
| Dirty read | A transaction sees an uncommitted change | It may act on rolled-back data |
| Non-repeatable read | Re-reading a row returns changed data | Work combines different versions |
| Phantom read | Re-running a predicate finds a new/deleted matching row | Range decisions become inconsistent |

Example: two transactions each run `SELECT COUNT(*) FROM reservations WHERE room_id = 7` and see zero, then each inserts a reservation. If the rule is “at most one active reservation,” a simple read followed by insert is unsafe unless isolation or a unique constraint closes the race. Prefer a database-enforced uniqueness rule where the schema can express it.

Isolation-level names are not a complete behavior specification. Engines may differ in how they implement a level and which anomalies it prevents; test and consult the product's documented semantics.

| Isolation level | Typical intent (implementation varies) | What to verify |
|---|---|---|
| Read uncommitted | May permit observing uncommitted changes | Whether dirty reads are actually possible |
| Read committed | Each statement reads committed data | Whether a second read sees a newer commit |
| Repeatable read | Keep previously read rows stable within a transaction | Whether predicate/range inserts are protected |
| Serializable | Outcome equivalent to some serial order | Which conflicts abort and how to retry |

## 4. Locking and MVCC

Pessimistic locking waits or aborts on a conflicting lock. MVCC versions rows and lets a reader use a snapshot; concurrent writers may still block or conflict. MVCC readers often avoid blocking writers, but long-lived snapshots can delay cleanup or increase retained-version storage.

| Mechanism | Reader behavior | Conflict cost |
|---|---|---|
| Locks | May wait for a conflicting writer/reader | Blocking and deadlock risk |
| MVCC snapshot | Reads a version visible to its snapshot | Old versions and possible write/serialization conflicts |

These are implementation families, not mutually exclusive features: many engines combine locks with MVCC.

Lock granularity includes rows, ranges/predicates, pages, tables, and database objects. A selective index can narrow the records examined, but exact lock scope depends on the engine and isolation level; do not assume an index always means a row-only lock.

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

A deadlock occurs when transactions wait cyclically on resources. For instance, transaction A holds row 1 and waits for row 2, while transaction B holds row 2 and waits for row 1. The engine normally chooses a victim and aborts it; the application must retry the whole logical transaction if it is safe.

1. Acquire related rows in a stable order.
2. Keep transactions small and avoid user/network work inside them.
3. Use retries for retryable serialization/deadlock errors.
4. Monitor wait graphs and lock duration.
5. Re-read current state after an optimistic conflict.

An application retry must preserve idempotency and business rules. Blindly replaying all statements can duplicate effects.

Short, consistently ordered transactions reduce deadlock risk but cannot eliminate every conflict. Add bounded retries with backoff for known retryable errors, and ensure the retry does not repeat external side effects such as sending a message or charging a card.

---

## Chapter check

Use the transfer and reservation examples:

1. **Preserve an invariant:** What must roll back if the account debit succeeds but the credit fails?
2. **Close a race:** What constraint or isolation behavior prevents two transactions from reserving the same room?
3. **Handle uncertainty:** If the client times out during `COMMIT`, how can it safely discover whether the transfer completed?

Distinguish a definite rollback from an unknown commit outcome, and explain the retry boundary. Use [practice exercises](./practice.md) and [interview scenarios](./mock.md) to test the result.
