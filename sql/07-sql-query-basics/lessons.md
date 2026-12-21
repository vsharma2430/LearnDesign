# SQL Query Basics

## Chapter orientation

> **The central question:** Given a table and a requested result, which clauses select the right rows, columns, and order?

### A useful way to read this chapter

- Read each clause as a transformation of a set of rows: choose sources, filter, project, order, and bound.
- Use a tiny sample with ties and duplicates to predict output before running the query.
- Add an explicit order whenever the client depends on which rows appear first.

### Chapter map

1. **1. SELECT** — project columns and expressions without changing source rows.
2. **2. WHERE** — retain rows whose predicates evaluate to true.
3. **3. ORDER BY** — define a stable, explicit result order.
4. **4. LIMIT** — cap a result only after defining which rows come first.
5. **5. DISTINCT** — remove duplicate projected rows, not duplicates by an unstated key.
6. **6. Aliases** — name expressions and distinguish table roles.
7. **7. SQL Execution Order** — understand why clause order in the text differs from logical evaluation.


## 1. SELECT

`SELECT` defines which expressions appear in a result. Expressions can include columns, literals, arithmetic, functions, aliases, and case transformations.

### Worked example: select and calculate

Start with this `employees` sample:

| `id` | `name` | `department_id` | `salary` |
|---:|---|---:|---:|
| 11 | Ana | 2 | 60 |
| 12 | Ben | 2 | 60 |
| 13 | Cora | 3 | 80 |

This query returns one row per employee and calculates annual pay:

```sql
SELECT id, name, salary * 12 AS annual_salary
FROM employees;
```

Expected rows, in unspecified order: `(11, Ana, 720)`, `(12, Ben, 720)`, `(13, Cora, 960)`.

Prefer explicit columns in production code. `SELECT *` hides schema changes and can retrieve unnecessary wide data.

## 2. WHERE

`WHERE` filters source rows. A row is retained only when its predicate is `TRUE`; `FALSE` and `UNKNOWN` (often involving `NULL`) are both filtered out.

```sql
WHERE department_id = 20
  AND salary >= 50000
  AND terminated_at IS NULL;
```

For the sample table, `WHERE salary >= 60` keeps all three employees; `WHERE department_id = 2` keeps Ana and Ben. Use `IS NULL`, not `= NULL`, when testing missing values.

Predicates should be sargable—using a column directly—when index use is intended. `WHERE LOWER(email) = ...` may not use a normal index unless the engine has a matching expression index.

## 3. ORDER BY

`ORDER BY` sorts the final projected result. It can order by selected aliases or expressions and may use ascending or descending directions per column.

```sql
SELECT id, name, salary
FROM employees
ORDER BY department_id ASC, salary DESC, id ASC;
```

For the sample rows, the expected order is Ana, Ben, Cora. The final `id` tie-breaker makes the order deterministic when department and salary tie. Sorting can use memory or spill to storage. Without `ORDER BY`, do not assume primary-key, insertion, or index order.

## 4. LIMIT

`LIMIT` restricts returned rows in dialects that use that syntax. It is useful for top-N results but should be combined with deterministic sorting; `LIMIT`/`FETCH FIRST` syntax varies among engines.

```sql
SELECT id, salary
FROM employees
ORDER BY salary DESC, id ASC
LIMIT 2;
```

On the sample rows, this returns `(13, 80)` and `(11, 60)`. `LIMIT` is common syntax; other engines may use `FETCH FIRST` or another form.

## 5. DISTINCT

`DISTINCT` removes duplicate projected rows. For the sample, selecting `DISTINCT salary` returns `60` and `80`; selecting `DISTINCT id, salary` still returns all three rows. It can require sorting or hashing and does not remove duplicates by some other key unless only that key is projected.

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

Alias visibility follows SQL clause and dialect rules. A `SELECT` alias is not reliably visible inside `WHERE`; use the underlying expression or a derived table/CTE when needed. A table alias is available to qualify columns in that query scope.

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

Logical order explains why this query is not equivalent to filtering on the calculated alias in `WHERE`:

```sql
SELECT salary * 12 AS annual_salary
FROM employees
WHERE salary * 12 >= 800;
```

`WHERE` runs conceptually before the projection creates `annual_salary`. An engine may physically rewrite operations, but the result must follow SQL's logical clause rules.

---

## Chapter check

Using the three sample employees:

1. **Filter:** Which employees satisfy `salary >= 60`, and why would a predicate on a `NULL` value need special handling?
2. **Order and limit:** Which stable tie-breaker should be added before returning the top two salaries?
3. **Deduplicate:** Why does `DISTINCT salary` return fewer rows than `DISTINCT id, salary`?

Predict the rows before executing the query, then use [practice exercises](./practice.md) and [interview scenarios](./mock.md) to test the result.
