# SQL Optimization and Interview Preparation

## Chapter orientation

> **The central question:** How do you turn an underspecified SQL problem into a correct, measurable query—and explain its trade-offs?

### A useful way to read this chapter

- Before writing SQL, name the output grain, duplicates, `NULL` rules, ties, and missing-result behavior.
- Build the simplest correct query against a tiny dataset and write down its expected rows.
- Optimize from actual plan evidence; explain costs and alternatives instead of reciting rules.

### Chapter map

1. **1. SQL Optimization Techniques** — select a technique for a measured access pattern.
2. **2. Reading Execution Plans** — follow estimated and actual work from inputs to result.
3. **3. How Indexes Affect Queries** — weigh selectivity and ordering against maintenance.
4. **4. Slow Query Analysis** — separate plan cost from waits, contention, and capacity.
5. **5. Common Interview Patterns** — define top-N, ranking, running-total, and duplicate semantics.
6. **6. Interview Answer Framework** — make assumptions and validation visible.
7. **7. SQL Cheat Sheet Review** — recall clause order, join, aggregate, and window behavior.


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

For example, if a query returns 20 rows from 10 million by `account_id` and date, an index beginning with `(account_id, created_at)` may reduce examined rows. If the query returns nearly every row, a scan can be appropriate. The result count, distribution, and required order matter more than the slogan.

## 2. Reading Execution Plans

Capture actual and estimated rows, join strategy, sort, scan, spill, and I/O. Compare the plan after parameter, statistics, or data-distribution changes. Read from leaf inputs upward: a bad cardinality estimate near a leaf can lead to a poor join order higher in the tree.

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

For example, if the plan estimates 5 output rows but actually produces 80,000, check statistics, skew, and parameter-sensitive plans before replacing the query. If it returns 5 rows after 80,000 table lookups, compare the cost with a scan or a covering access path.

## 3. How Indexes Affect Queries

An index can reduce I/O and provide order, but a low-selectivity lookup may still require a full table read. Check whether the result is covered, the predicate is indexable, and the optimizer estimates the row count correctly.

| Index can help when… | It may not help when… |
|---|---|
| A predicate is selective and starts at a usable key prefix | Most rows qualify |
| It supplies the requested order and avoids a large sort | The sort order differs from index order |
| Needed columns are covered | Fetching table rows costs more than scanning |
| Estimates reflect real data distribution | A parameter or skew makes the estimate wrong |

## 4. Slow Query Analysis

Slow queries can be slow because of I/O, CPU, locks, network, hot data, or pool exhaustion. Capture wait events and database metrics. Rebuild indexes only after evidence; statistics, predicates, joins, and query shape are often earlier causes.

| Evidence | Likely direction |
|---|---|
| High CPU with many rows/expressions | Reduce unnecessary rows or expensive computation |
| High read I/O and scan volume | Check access path, selectivity, and cache footprint |
| Long lock waits | Find blockers and shorten/reshape transactions |
| High connection wait with modest database work | Inspect pool limits and request concurrency |
| Fast database execution but slow request | Check network, serialization, and application work |

## 5. Common Interview Patterns

### Top-N

Use `ORDER BY` and stable tie-breaking. For values `100`, `100`, `90`, `ORDER BY score DESC, id ASC LIMIT 2` returns exactly two reproducible rows; without `id`, the order of tied rows is not guaranteed. For per-group Top-N, a window function with `PARTITION BY group_id` is widely useful; syntax for `QUALIFY`, lateral joins, or limiting per group varies.

### Second-Highest Salary

#### Worked example: distinct salary versus row position

Use `DENSE_RANK()` or `MAX` after excluding the top value. If salaries are `100`, `100`, `90`, `90`, `70`, the second distinct salary is `90`, but a row-number interpretation of “second employee” could return a `100` tie. Clarify whether duplicates count and whether an empty result should return no row or `NULL`.

### Consecutive Records

Use row number differences or lag functions. Define whether days, sequence numbers, or working dates determine consecutiveness. For event days `Mon, Tue, Thu`, the consecutive runs are `Mon–Tue` and `Thu`; a missing calendar day must break the run even if two rows are adjacent in sort order.

### Running Totals

Use `SUM(...) OVER (PARTITION BY ... ORDER BY ...)` with an explicit frame and tie-breaker. For values 5 and 7 ordered by timestamp then ID, a `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` frame yields running totals 5 and 12.

### Gaps and Islands

Create a sequence difference or lag difference to assign ranges, then aggregate by island ID.

### Duplicate Detection

Group by duplicate-defining columns and use `HAVING COUNT(*) > 1`. If rows `(id=1, email='a@x')`, `(id=2, email='a@x')`, and `(id=3, email=NULL)` exist, the repeated email group has count 2. Decide separately whether multiple missing emails represent duplicates: `NULL` is grouped together by `GROUP BY`, but it is not equal to another `NULL` in a join predicate. Preserve a stable representative row ID if deletion is needed.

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

For example, `LIMIT`/`FETCH FIRST` syntax varies by engine, and a top-N query must define both the number of rows and how ties are handled. State these as assumptions instead of silently choosing a dialect or tie policy.

## 7. SQL Cheat Sheet Review

Remember: `WHERE` is before grouping, `HAVING` is after grouping, outer joins preserve unmatched outer rows, and `COUNT(*)` differs from `COUNT(column)`. Window functions preserve input rows and require a clear partition/order/frame.

---

## Chapter check

Use salaries `100, 100, 90, 90, 70` and the plan-estimate example above:

1. **Clarify:** What answer does “second-highest salary” mean if ties count versus if distinct values count?
2. **Specify:** What `ORDER BY` and window frame make Top-N and running totals deterministic?
3. **Optimize:** What estimated-versus-actual row counts or waits would change your proposed index or rewrite?

Give the assumptions, expected rows, and performance trade-off before presenting a final query. Use [practice exercises](./practice.md) and [interview scenarios](./mock.md) to test the result.
