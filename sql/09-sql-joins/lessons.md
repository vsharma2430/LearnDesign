# SQL Joins

## 1. Join Fundamentals

A join combines rows from two relations according to a predicate or key relationship. A result row can represent a match, an unmatched outer-side row, or every pair for a cross join.

```mermaid
flowchart LR
    A[Left table] --> J{Join predicate}
    B[Right table] --> J
    J --> R[Result rows]
```

Before joining, state the granularity of both tables and the expected row cardinality. A join can multiply rows if one side has multiple matches.

## 2. INNER JOIN

An inner join returns only pairs satisfying the predicate.

```sql
SELECT o.id, c.name
FROM orders o
JOIN customers c ON c.id = o.customer_id;
```

Use it when both entities must exist for the result.

## 3. LEFT JOIN

A left join keeps every row from the left side and adds matching right rows. An unmatched right side appears as `NULL`.

```sql
SELECT c.id, o.id
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id;
```

This is useful for customers with or without orders. Predicate placement matters: a condition on the right table in `WHERE` can change the query into a de facto inner join.

## 4. RIGHT and FULL JOIN

`RIGHT JOIN` keeps every right-side row. `FULL JOIN` keeps unmatched rows from both sides. They are useful when expressing the dominant relation explicitly; many dialects and developers convert right joins to left joins for readability.

| Join type | Includes unmatched | Typical use |
|---|---|---|
| INNER | Neither side | Only confirmed matches |
| LEFT | Left rows | Preserve all left entities |
| RIGHT | Right rows | Preserve all right entities |
| FULL | Both sides | Compare or reconcile two sets |
| CROSS | Every pair | Combinations without join keys |

## 5. SELF JOIN

A self join joins a table to itself using aliases. It is used for hierarchy, employee-manager relationships, or row-to-row comparisons.

```sql
SELECT e.name, m.name AS manager_name
FROM employees e
LEFT JOIN employees m ON m.id = e.manager_id;
```

The aliases distinguish the two logical roles.

## 6. CROSS JOIN

A cross join produces the Cartesian product. Use it only when every left/right combination is intentional, such as all dates by product or test cases by environment.

## 7. Unmatched Rows and Duplicate Results

An unmatched outer row is represented with `NULL`, but it is not proof that the source value is `NULL`. Duplicate joins occur when the join key is not unique on one side or the predicate is underspecified.

```mermaid
flowchart TD
    M[Many result rows]? -->|Check| C[Are join keys unique?]
    C -->|No| U[Fix key/cardinality]
    C -->|Yes| P[Inspect extra predicates]
    P --> D[Separate fact tables]
```

| Symptom | Likely cause |
|---|---|
| Every row appears twice | One side has duplicate join keys |
| `SUM` is inflated | Fact-to-fact join multiplies rows |
| Customers missing | Used inner instead of left join |
| Non-matches disappear | Right filter in `WHERE` |
| Unexpected NULL match | Joining on NULL is impossible; data quality differs |
