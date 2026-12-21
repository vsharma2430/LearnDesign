# SQL Query Basics

## 1. SELECT

`SELECT` defines which expressions appear in a result. Expressions can include columns, literals, arithmetic, functions, aliases, and case transformations.

```sql
SELECT employee_id,
       first_name || ' ' || last_name AS employee_name,
       salary * 12 AS annual_salary
FROM employees;
```

Prefer explicit columns in production code. `SELECT *` hides schema changes and can retrieve unnecessary wide data.

## 2. WHERE

`WHERE` filters rows before grouping and projection. It uses predicates that evaluate to true, false, or unknown for SQL `NULL` values.

```sql
WHERE department_id = 20
  AND salary >= 50000
  AND terminated_at IS NULL;
```

Predicates should be sargable—using a column directly—when index use is intended. `WHERE LOWER(email) = ...` may prevent a normal index unless an expression index exists.

## 3. ORDER BY

`ORDER BY` sorts the final projected result. It can order by selected aliases or expressions and may use ascending or descending directions per column.

```sql
SELECT * FROM employees
ORDER BY department_id ASC, salary DESC;
```

Sorting is a separate operation and may be memory-intensive. If a query has no `ORDER BY`, do not assume SQL returns rows in primary-key, insertion, or index order.

## 4. LIMIT

`LIMIT` restricts the number of returned rows. It is useful for top-N results but should be combined with deterministic sorting.

```sql
SELECT id, salary
FROM employees
ORDER BY salary DESC, id ASC
LIMIT 10;
```

## 5. DISTINCT

`DISTINCT` removes duplicate result rows after projection. It can cause a sort/hash operation and does not remove duplicates by key if projected values differ.

```sql
SELECT DISTINCT department_id FROM employees;
```

If a join creates duplicates, first check whether the join and data cardinality are correct rather than suppressing duplicates automatically.

## 6. Aliases

An alias gives an expression or table a useful name. Table aliases are especially important in joins and correlated subqueries.

```sql
SELECT e.id AS employee_id
FROM employees AS e;
```

Alias visibility follows SQL dialect and clause rules. A `SELECT` alias is not reliably visible inside `WHERE` or `FROM` in every engine.

## 7. SQL Execution Order

Written SQL and execution order differ. A typical logical order is:

```mermaid
flowchart LR
    F[FROM and JOIN] --> W[WHERE]
    W --> G[GROUP BY]
    G --> H[HAVING]
    H --> S[SELECT]
    S --> O[ORDER BY]
    O --> L[LIMIT]
```

This explains why `WHERE` cannot reference most `SELECT` aliases and why `HAVING` filters grouped results. `DISTINCT` is logically applied after projection, while engine rewrites and physical order may differ.

| Clause | Purpose | Typical timing |
|---|---|---|
| FROM/JOIN | Establish row sources | First |
| WHERE | Filter source rows | Before grouping |
| GROUP BY | Define groups | Before aggregates |
| HAVING | Filter groups | After aggregation |
| SELECT | Project expressions | After grouping |
| ORDER BY | Sort final rows | Near end |
| LIMIT | Restrict final count | Last |
