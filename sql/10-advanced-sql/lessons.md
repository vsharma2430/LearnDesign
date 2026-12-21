# Advanced SQL

## 1. Subqueries

A subquery is a query nested inside another query. Scalar subqueries produce one value, row subqueries compare one row, and table subqueries act as derived relations.

```sql
SELECT e.*
FROM employees e
WHERE e.salary > (
    SELECT AVG(e2.salary) FROM employees e2
);
```

Use `EXISTS` for membership tests where only the first match matters. Use `IN` only when `NULL` semantics and cardinality are understood.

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

Compare plans and consider joins or CTEs if the engine rewrites poorly.

## 3. Common Table Expressions

A CTE gives a named subquery scope and improves readability. It does not automatically guarantee a physical materialization; engine behavior varies.

```sql
WITH monthly AS (
    SELECT date_trunc('month', created_at) AS month,
           SUM(amount) AS total
    FROM payments
    GROUP BY 1
)
SELECT * FROM monthly WHERE total > 100000;
```

Recursive CTEs traverse hierarchies or generate sequences, but require a recursion term and should have cycle/depth protection where engines permit.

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

## 5. Window Functions

A window function calculates across a frame related to each row without collapsing the result.

```sql
SELECT employee_id, department_id, salary,
       AVG(salary) OVER (PARTITION BY department_id) AS dept_avg
FROM employees;
```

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
| `ROW_NUMBER()` | Arbitrary tie unless fully ordered | 1,2,3,4 |
| `RANK()` | Same rank, gaps | 1,1,3 |
| `DENSE_RANK()` | Same rank, no gaps | 1,1,2 |

For a latest-row problem, fully order ties by a stable key. A stable key may be event ID, sequence, or composite timestamp.

## 7. Views

A view is a stored query definition. A logical view centralizes a query and can limit a client-facing schema. A materialized view stores results and needs refresh rules.

| Feature | View | Materialized view |
|---|---|---|
| Data freshness | Usually query-time | Last refresh |
| Storage | Query definition only | Stored result data |
| Maintenance | Minimal | Refresh and incremental/update cost |
| Use | Abstraction, permissions | Expensive repeated reports |

Views do not guarantee performance. Readability and authorization boundaries must be weighed against query pushdown and schema changes.
