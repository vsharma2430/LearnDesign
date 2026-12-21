# Query Optimization Basics

## Chapter orientation

> **The central question:** What work does the current plan perform, and which change reduces that work without changing the result?

### A useful way to read this chapter

- Establish the result the query must return, then measure a baseline on representative data.
- Read the execution plan from its input rows upward; compare estimates with actual rows and loops.
- Change one thing at a time and verify result equivalence, latency, throughput, and resource use.

### Chapter map

1. **1. How a Database Executes a Query** — distinguish logical SQL from physical operators.
2. **2. Reading Execution Plans** — find row-estimate errors, repeated work, and spills.
3. **3. How Indexes Affect Queries** — test selectivity, ordering, and index eligibility.
4. **4. Identify Expensive Operations** — separate query work from waits and resource bottlenecks.
5. **5. Relate Query Shape to Access Paths** — preserve meaning while enabling efficient access.
6. **6. Validate Changes** — compare like-for-like workloads and guard against regressions.


## 1. How a Database Executes a Query

SQL is declarative: it describes results, not the exact operation sequence. The database parses, validates, resolves names, creates an operator plan, estimates cost, and executes that plan.

```mermaid
flowchart LR
    SQL[SQL text] --> P[Parse and validate]
    P --> R[Rewrite]
    R --> O[Cost-based plan options]
    O --> E[Execution engine]
    E --> D[(Tables and indexes)]
    E --> C[Result set]
```

The logical intention and physical plan differ. Rewrites may simplify subqueries or predicates, and the optimizer selects join order and strategy using estimates. The query below says what rows are wanted; it does not prescribe an index lookup.

### Worked example: find high-value orders

Suppose `orders` contains `(order_id=81, account_id=17, total=140)`, `(82, 17, 60)`, and `(83, 18, 220)`. The query returns only `(81, 140)`. On a small table, a scan is fine; on a much larger table with few matching account/total pairs, an appropriate index may reduce examined rows.

```sql
SELECT order_id, total
FROM orders
WHERE account_id = 17
  AND total >= 100;
```

An optimizer might scan the table, seek into an index, or combine access paths. All are valid if they return the same qualifying rows.

## 2. Reading Execution Plans

An execution plan is a tree of operators. Read from leaf inputs toward the final result and inspect estimated versus actual rows, loops, time, and I/O. A sort can be reasonable for 20 rows; a nested-loop inner scan repeated 100,000 times may not be. “Full scan” is not automatically wrong if most rows are needed.

| Plan feature | Likely question |
|---|---|
| Sequential/full scan | Is the filter selective? Is an index usable? |
| Index scan vs lookup | Does the index cover the query or require many row fetches? |
| Nested loop | Are inner rows selective and repeatedly reused? |
| Hash join | Is memory sufficient? Is the join key accurate? |
| Sort | Can an index preserve order or can the result be bounded? |
| Spill | Did memory estimates understate the work? |

Imagine the plan estimates 10 qualifying orders but the filter actually produces 40,000. The likely problem is not the operator label by itself; check stale statistics, skewed values, parameter-specific behavior, and whether the predicate matches the index. Do not optimize from a vendor's abstract “cost” number alone. Test elapsed time, rows, I/O, and plan shape on production-like data.

## 3. How Indexes Affect Queries

Indexes help when predicates select a small fraction of rows or when they preserve required order. An index on `(status, created_at)` can help `status = 'open' ORDER BY created_at`; an index on only `status` may still require sorting. If most rows have status `open`, the scan may still be cheaper.

The optimizer may ignore an index for low selectivity, a predicate that does not match the key order, implicit casts, incompatible collation, or parameter-specific estimates. A leading wildcard such as `LIKE '%son'` is generally not searchable by a normal B-tree prefix.

## 4. Identify Expensive Operations

Start by reproducing the complaint. Capture latency, throughput, lock/wait time, I/O, and rows processed. Separate CPU, network, disk, lock, and application work: an efficient plan can still wait behind a lock, and faster SQL cannot fix a saturated connection pool.

```mermaid
flowchart TD
    S[Slow query] --> M[Measure baseline]
    M --> P[Inspect plan]
    P --> W{Wait or CPU/I/O?}
    W -->|Wait| L[Locks, queue, network]
    W -->|CPU| J[Joins, expressions, sorts]
    W -->|I/O| I[Index, scan, caching]
    L --> C[Change and remeasure]
    J --> C
    I --> C
```

Common expensive patterns include repeated queries (N+1), accidental cross joins, oversized result sets, non-selective joins, sorting every row, and selecting unused wide columns. Record a baseline before changing the query so a cache warm-up is not mistaken for an improvement.

## 5. Relate Query Shape to Access Paths

Rewrite for clarity and valid semantics first. Then align predicates with indexes. Avoid applying functions to indexed columns unless an equivalent expression index exists. For a date range, a half-open interval is often clearer and can match a B-tree range:

```sql
WHERE created_at >= '2025-01-01'
  AND created_at <  '2026-01-01'
```

The timestamp type, timezone convention, literal syntax, and date boundaries must match the application's data model.

| Pattern | Better shape | Reason |
|---|---|---|
| `YEAR(created_at) = 2025` | `created_at >= ... AND created_at < ...` | Range may use an index |
| Large `IN` list | Join/temporary set if appropriate | Binds, plan limits, and cardinality differ |
| `OFFSET` deep paging | Cursor by stable key | Avoids scanning skipped rows |
| `COUNT(*)` for existence | `EXISTS` | Stops after the first match |

| Goal | Common choice | Trade-off |
|---|---|---|
| Return an arbitrary page | `OFFSET` plus stable order | Work can grow with the offset |
| Continue through a large ordered set | Keyset/cursor predicate | Requires a stable, unique tie-break key |
| Need only one matching child | `EXISTS` | Does not return child details |

## 6. Validate Changes

Measure before and after with the same parameters, data volume, concurrency, and cache conditions where possible. Check data growth, plan reuse, lock behavior, and peak concurrency. An optimization that improves one query but harms writes or memory may be wrong overall.

Use transactions for experiments only when safe, and include rollback or staging plans for index changes.

For a rewrite, compare result sets as well as timings—especially duplicates, `NULL`, ties in ordering, and empty input. For an index, compare both read benefit and write cost. Keep the change only when it improves the intended workload without violating correctness or service-level targets.

---

## Chapter check

Use the `orders` query in this chapter:

1. **Read it:** Which plan node reads `orders`, and how many rows does it estimate versus actually examine?
2. **Diagnose it:** If the estimate is 10 but actual matches are 40,000, what distribution or statistics would you inspect?
3. **Validate it:** What data, parameters, concurrency, and correctness cases belong in a before/after comparison?

Describe a measured change in terms of actual work removed, not a generic rule such as “indexes are faster.” Use [practice exercises](./practice.md) and [interview scenarios](./mock.md) to test the result.
