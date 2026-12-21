# Advanced SQL

## Chapter orientation

> **The central question:** Which SQL construct expresses the required row-by-row, per-group, or hierarchical result without hiding its edge cases?

### A useful way to read this chapter

- Choose a construct from the desired result shape: one value, a filtered relation, or one output per input row.
- Use a small example with duplicates and ties to distinguish `EXISTS`, joins, ranking, and window frames.
- Check whether a CTE or view changes only readability or also execution/storage in the selected engine.

### Chapter map

1. **1. Subqueries** — return a scalar or relation to filter/compute another result.
2. **2. Correlated Subqueries** — express a per-row existence or comparison test.
3. **3. Common Table Expressions** — name query steps and traverse recursive relationships.
4. **4. CASE Statements** — categorize values with ordered conditions.
5. **5. Window Functions** — calculate across related rows without collapsing them.
6. **6. Ranking Functions** — define how ties affect row positions.
7. **7. Views** — distinguish a stored query definition from stored result data.


## 1. Subqueries

A subquery is a query nested inside another query. Scalar subqueries produce one value, row subqueries compare one row, and table subqueries act as derived relations.

### Worked example: salaries above the average

For a tiny `employees` table with salaries `50`, `70`, and `90`, the average is `70`:

```sql
SELECT e.*
FROM employees e
WHERE e.salary > (
    SELECT AVG(e2.salary) FROM employees e2
);
```

If salaries are `50`, `70`, and `90`, the subquery average is `70`, so the outer query returns only the employee earning `90`. A scalar subquery must return at most one row in contexts requiring a scalar; multiple rows may be an error.

Use `EXISTS` when asking whether at least one related row exists; use `IN` for a set-membership test when the set and `NULL` semantics are understood. A join returns matching rows and can multiply the outer row when several matches exist.

| Need | Common expression | Result shape |
|---|---|---|
| Compare to one computed value | Scalar subquery | One value |
| Keep rows with a match | `EXISTS` | Boolean test; outer rows are not multiplied |
| Return columns from matching rows | Join | One output row per matching pair |

## 2. Correlated Subqueries

A correlated subquery references a column from the outer query. It can express “for each outer row, find ...,” but may execute repeatedly.

```sql
SELECT c.*
FROM customers c
WHERE EXISTS (
    SELECT 1 FROM orders o
    WHERE o.customer_id = c.id
);
```

This returns customers with at least one order, once per customer even if they have many orders. A join to `orders` would repeat a customer for each order unless the query groups or deduplicates. Optimizers often decorrelate `EXISTS`, but compare plans and indexes rather than assuming a literal nested execution.

## 3. Common Table Expressions

A CTE gives a named subquery scope and improves readability. It does not automatically guarantee a physical materialization; engine behavior varies.

For example, `monthly` is a named intermediate relation that the outer query filters. A portable grouping form uses a year/month key or date range; date-bucketing syntax differs across dialects:

```sql
WITH monthly AS (
    SELECT EXTRACT(YEAR FROM created_at) AS sales_year,
           EXTRACT(MONTH FROM created_at) AS sales_month,
           SUM(amount) AS total
    FROM payments
    GROUP BY EXTRACT(YEAR FROM created_at),
             EXTRACT(MONTH FROM created_at)
)
SELECT sales_year, sales_month, total
FROM monthly
WHERE total > 100000;
```

`EXTRACT` is standard SQL syntax, though support and return types can vary. A CTE is a naming/scope feature, not a promise that data is materialized; optimizer behavior varies. Recursive CTE syntax also varies. When traversing a hierarchy, use a stopping condition and protect against cycles/depth growth where supported.

## 4. CASE Statements

`CASE` provides conditional expressions. A simple `CASE` compares one expression; a searched `CASE` evaluates ordered conditions.

```sql
SELECT amount,
       CASE
         WHEN amount >= 1000 THEN 'high'
         WHEN amount >= 100 THEN 'medium'
         ELSE 'low'
       END AS bucket
FROM payments;
```

Only the first matching branch is returned. `CASE` can calculate conditional aggregates, but keep data-changing branches in application/domain code.

With amounts `40`, `100`, and `1200`, the example labels are `low`, `medium`, and `high`. The order of conditions matters: check the highest threshold first as shown, or a broad condition can capture values before the intended branch.

## 5. Window Functions

A window function calculates across a frame related to each row without collapsing the result.

```sql
SELECT employee_id, department_id, salary,
       AVG(salary) OVER (PARTITION BY department_id) AS dept_avg
FROM employees;
```

For department 2 salaries `60` and `80`, each row receives department average `70`; both source rows remain. To calculate a running total, supply an explicit frame and a deterministic order:

```sql
SUM(amount) OVER (
    PARTITION BY account_id
    ORDER BY created_at, payment_id
    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
)
```

An explicit `ROWS` frame means the current physical row and all earlier ordered rows, avoiding ambiguity about peer rows that share an ordering value. `RANGE` and default-frame behavior can vary and may treat ties together; use the frame that matches the business definition.

| Clause | Purpose |
|---|---|
| `PARTITION BY` | Split rows into independent windows |
| `ORDER BY` | Define sequence inside the window |
| Frame | Define rows included by a range/row condition |

```mermaid
flowchart LR
    R[Rows] --> P[PARTITION]
    P --> O[ORDER inside partition]
    O --> F[Window frame]
    F --> W[Aggregate/rank/value function]
    W --> O2[One output row per input row]
```

## 6. Ranking Functions

| Function | Duplicate behavior | Example rank values |
|---|---|---|
| `ROW_NUMBER()` | Distinct positions; tie order is unspecified without a tie-breaker | 1,2,3,4 |
| `RANK()` | Same rank, gaps | 1,1,3 |
| `DENSE_RANK()` | Same rank, no gaps | 1,1,2 |

For a latest-row problem, fully order ties by a stable key. A stable key may be event ID, sequence, or composite timestamp.

If two employees tie for first salary, `RANK()` assigns both 1 and the next row 3; `DENSE_RANK()` assigns the next row 2. For exactly one reproducible “latest event,” use `ROW_NUMBER()` with a unique secondary key and select row number 1. For all tied latest events, use a rank that preserves ties.

## 7. Views

A view is a stored query definition. A logical view centralizes a query and can limit a client-facing schema. A materialized view stores results and needs refresh rules.

| Feature | View | Materialized view |
|---|---|---|
| Data freshness | Usually query-time | Last refresh |
| Storage | Query definition only | Stored result data |
| Maintenance | Minimal | Refresh and incremental/update cost |
| Use | Abstraction, permissions | Expensive repeated reports |

Views do not guarantee performance. Readability and authorization boundaries must be weighed against query pushdown and schema changes. A materialized view is only as current as its refresh policy; a report must tolerate that delay if it reads from one.

---

## Chapter check

Using salaries `50`, `70`, and `90`, two department-2 salaries `60` and `80`, and two tied top events:

1. **Choose a shape:** Why does `EXISTS` return a customer once even when several orders match, while a join can return several rows?
2. **Preserve rows:** How does a window average differ from `GROUP BY`, and what explicit frame defines a running total?
3. **Resolve ties:** When should the result include both rank-1 rows, and when should a unique tie-breaker choose one?

Explain the result shape and verify its boundary behavior before comparing plans. Use [practice exercises](./practice.md) and [interview scenarios](./mock.md) to test the result.
