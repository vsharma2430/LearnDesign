# SQL Optimization and Interview Preparation

## 1. SQL Optimization Techniques

Start from requirements and data shape. Optimize the smallest unit that proves expensive, then remeasure with production-like cardinality.

| Technique | When useful | Caveat |
|---|---|---|
| Add/filter index | Selective predicate, sort, join key | Write/storage and plan trade-offs |
| Replace correlated work | Repeated nested lookups | Check duplicate and NULL semantics |
| Cursor pagination | Deep/large offset lists | Stable key and tie-break needed |
| Pre-aggregate | Repeated dashboard computation | Refresh/freshness rules |
| Partition/prune | Large time/tenant ranges | Key must match queries |
| Add execution limits | Protect shared service | May hide incomplete result |

Avoid generic advice such as “index every column.” Each index must map to a measured or proven access pattern.

## 2. Reading Execution Plans

Capture actual and estimated rows, join strategy, sort, scan, spill, and I/O. Compare the plan after parameter, statistics, or data-distribution changes.

```mermaid
flowchart TD
    B[Baseline query] --> M[Measure]
    M --> P[Plan]
    P --> O{Bottleneck}
    O -->|selectivity| I[Index/predicate]
    O -->|join| J[Join key/order/strategy]
    O -->|sort| S[Order/index/frame]
    O -->|aggregation| A[Grouping/preaggregate]
    I --> V[Validate]
    J --> V
    S --> V
    A --> V
```

## 3. How Indexes Affect Queries

An index can reduce I/O and provide order, but a low-selectivity lookup may still require a full table read. Check whether the result is covered, the predicate is indexable, and the optimizer estimates the row count correctly.

## 4. Slow Query Analysis

Slow queries can be slow because of I/O, CPU, locks, network, hot data, or pool exhaustion. Capture wait events and database metrics. Rebuild indexes only after evidence; statistics, predicates, joins, and query shape are often earlier causes.

## 5. Common Interview Patterns

### Top-N

Use `ORDER BY` and stable tie-breaking; for per-group Top-N use window functions or a supported lateral/anti-join pattern.

### Second-Highest Salary

Use `DENSE_RANK()` or `MAX` after excluding the top value. Clarify whether duplicate salaries count and whether a result must exist.

### Consecutive Records

Use row number differences or lag functions. Define whether days, sequence numbers, or working dates determine consecutiveness.

### Running Totals

Use `SUM(...) OVER (PARTITION BY ... ORDER BY ...)` with an explicit frame and tie-breaker.

### Gaps and Islands

Create a sequence difference or lag difference to assign ranges, then aggregate by island ID.

### Duplicate Detection

Group by duplicate-defining columns and count/have multiple rows. Preserve a stable representative row ID if deletion is needed.

| Pattern | Primary SQL concept | Edge case |
|---|---|---|
| Top-N | Window/ranking and sort | Duplicate ties |
| Second-highest | Ranking or exclusion | Multiple employees with same salary |
| Consecutive | LAG/ROW_NUMBER difference | Missing calendar days |
| Running total | Window frame | Same-timestamp ordering |
| Gaps/islands | Difference or range aggregation | Timezone and boundary semantics |
| Duplicates | GROUP BY/HAVING | Business key and NULL |

## 6. Interview Answer Framework

1. Restate assumptions and row grain.
2. Explain data distribution and edge cases.
3. Build the query logically.
4. Use SQL concepts in the cleanest readable form.
5. Validate with a sample table.
6. Discuss performance and alternative indexing.
7. Explain the result under retries, duplicates, and NULL values.

## 7. SQL Cheat Sheet Review

Remember: `WHERE` is before grouping, `HAVING` is after grouping, outer joins preserve unmatched outer rows, and `COUNT(*)` differs from `COUNT(column)`. Window functions preserve input rows and require a clear partition/order/frame.
