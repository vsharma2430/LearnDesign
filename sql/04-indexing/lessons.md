# Indexing

## Chapter orientation

> **The central question:** Which extra search structure makes a measured query cheaper without making writes or storage too expensive?

### A useful way to read this chapter

- Start from a query and its predicate, sort order, and expected result count.
- Predict whether an index can narrow the search, supply the order, or cover the requested columns.
- Check the plan and write cost on representative data; an index is a maintained data structure, not a free hint.

### Chapter map

1. **1. Why Indexes Are Used** — compare a scan with a selective lookup.
2. **2. Clustered and Non-Clustered Indexes** — separate row organization from secondary lookup structures.
3. **3. Composite and Covering Indexes** — match key order to real predicates and projections.
4. **4. B-Tree and Hash Structures** — choose by equality, range, ordering, and engine support.
5. **5. Write, Read, and Storage Trade-Offs** — account for maintenance, size, and changing plans.


## 1. Why Indexes Are Used

An index is a redundant search structure that maps key values to row locations or row identifiers. It reduces random or full-scan work, enforces uniqueness, and supports sorting/grouping in some plans.

An index does not make every query faster. It consumes memory and storage, adds write cost, and may be ignored if estimates or predicates do not fit.

Suppose `users` has 100,000 rows and only 3 have `email = 'lee@example.test'`. A scan may test many rows; an index on `email` can locate the matching key and fetch those rows. If a query asks for 80% of the table, scanning sequentially may be cheaper than many index lookups.

```mermaid
flowchart LR
    Q[Predicate on email] --> P[Planner]
    P -->|selective| I[(Email index)]
    I --> R[Heap/table rows]
    P -->|not selective| T[Table scan]
```

## 2. Clustered and Non-Clustered Indexes

A clustered index determines the physical row order for a table in products that support clustering. There is usually at most one. A non-clustered/secondary index stores keys and a reference to the row or clustered key.

| Index form or property | Strength | Cost/constraint |
|---|---|---|
| Clustered | Range scans and primary-key lookups are organized | Broad key increases secondary-index and rewrite cost |
| Non-clustered | Fast lookup for a specific predicate | May require table lookup |
| Unique | Enforces uniqueness | Costs write checks and space |
| Covering | Index contains every needed column | Larger index and write amplification |

“Clustered” means the index defines or strongly influences row organization in products that support it; it does not have one portable physical meaning. A secondary index usually points to a row identifier or to the clustered key. Choose a stable, narrow organizing key where this model applies, and avoid assuming that another engine has the same clustered-index behavior.

## 3. Composite and Covering Indexes

Column order in a composite index is significant. For `(country, city, status)`, a predicate on `country` can use the leading key; `country` plus `city` can use a longer prefix; `status` alone cannot generally seek to a narrow range because earlier key values are unconstrained. Exact skip-scan and index-intersection behavior is engine-specific.

A covering index contains all columns needed to satisfy a query. It can avoid fetching table rows, but copied payload columns increase storage and maintenance.

### Worked example: one account's history

Suppose the rows are `(17, '2025-01-03', 40)`, `(17, '2025-01-01', 25)`, and `(18, '2025-01-02', 10)` for `(account_id, created_at, total)`. The account-17 query returns the first two rows in date order; account 18 is excluded. The key order `(account_id, created_at)` supports the equality filter followed by the date range/order.

The query is:

```sql
SELECT created_at, total
FROM orders
WHERE account_id = 17
  AND created_at >= '2025-01-01'
ORDER BY created_at;
```

An index beginning `(account_id, created_at)` can seek by account and date range and may provide the requested order. Adding `total` as an included/payload column can make it covering where the engine supports that feature; included-column syntax differs by product.

| Query pattern | Index example | Why it works |
|---|---|---|
| Login by email | `(email)` | Selective point lookup |
| Orders for account/date | `(account_id, created_at)` | Equality first, range after |
| Active pending tasks | `(status, priority, created_at)` | Composite filter plus sort |
| Customer orders by date | `(customer_id, order_date)` | Filters and orders a customer's rows |

| Workload | Candidate order | Reason |
|---|---|---|
| `account_id = ?` and date range/order | `(account_id, created_at)` | Equality prefix, then ordered range |
| `status = ?` across all accounts | `(status, account_id)` | Starts with the queried status |
| Lookup only by `created_at` | `(created_at, account_id)` or another design | The first column must match that access path |

## 4. B-Tree and Hash Structures

B-trees support equality and ordered range operations. Hash indexes support equality lookup but not range and ordering in a portable way. Different engines implement indexing features differently.

| Structure | Supports | Typical limitation |
|---|---|---|
| B-tree | Equality, ranges, sorting/prefixes | Larger structure and balanced maintenance |
| Hash | Direct equality | Poor range/ordering support |
| Bitmap | Low-cardinality scan/filter in some systems | Lock/maintenance and concurrency differences |
| Full-text/vector/spatial | Specialized matching | Specialized query syntax and tuning |

For a B-tree, equality and ordered ranges can often use the same structure; for a hash index, equality is the common use and range ordering is not generally available. This is a general comparison, not a promise that every product exposes both choices. The plan and engine documentation determine whether a structure is usable.

## 5. Write, Read, and Storage Trade-Offs

Every insert or indexed-column update may maintain several structures. Indexes can improve read latency but increase write work, log volume, cache pressure, and storage. A write-heavy table with many rarely used indexes may spend more time maintaining the indexes than serving the reads they accelerate.

- Remove duplicates and unused indexes.
- Keep keys narrow.
- Align index order with actual predicates.
- Add covering columns only when measurements justify them.
- Use partial/index predicates where supported.
- Rebuild or reorganize only when fragmentation evidence shows benefit.

Validate with representative data and inspect estimated versus actual rows. Cardinality distribution matters: an index on a flag where nearly every row is `active` may not help the common query, while it may help a rare status. Parameter values can also change the chosen plan.

For a simple test, compare the same query before and after the index with warm and cold cache conditions recorded. Check read latency and rows/pages examined, then compare insert/update throughput and index size. Keep an index only when the combined workload justifies it.

---

## Chapter check

Use the `orders` query above:

1. **Predict it:** Which part of `(account_id, created_at)` helps equality, and which part bounds the range?
2. **Compare it:** Why is `(created_at, account_id)` a different choice for a query that filters only by account?
3. **Measure it:** What read-plan evidence and write/storage cost would justify keeping a covering index?

Explain the trade-off for the query's actual selectivity and engine. Use [practice exercises](./practice.md) and [interview scenarios](./mock.md) to test the result.
