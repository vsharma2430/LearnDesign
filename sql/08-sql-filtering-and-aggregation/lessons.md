# SQL Filtering and Aggregation

## 1. WHERE and HAVING

`WHERE` filters source rows before grouping. `HAVING` filters grouped rows after aggregate computation.

```sql
SELECT department_id, COUNT(*) AS employee_count
FROM employees
WHERE terminated_at IS NULL
GROUP BY department_id
HAVING COUNT(*) >= 10;
```

Filter with `WHERE` whenever the filter does not depend on an aggregate. It reduces the rows and work before grouping.

## 2. GROUP BY

`GROUP BY` partitions rows with matching grouping values. Every non-aggregate expression in `SELECT` should be a grouping key or a functionally dependent column, as enforced by many dialects.

| `GROUP BY` form | Meaning | Example |
|---|---|---|
| Single column | One group per value | Department |
| Multiple columns | One group per tuple | Department and job |
| ROLLUP | Hierarchical subtotals | Region, country, all |
| CUBE | All grouping combinations | Region and channel |

```mermaid
flowchart LR
    R[Source rows] --> F[WHERE filter]
    F --> G[Group by keys]
    G --> A[Aggregate functions]
    A --> H[HAVING filter]
    H --> O[Order or project]
```

Grouping columns containing `NULL` produce a group for `NULL`, while comparisons do not use normal equality.

## 3. Aggregate Functions

Common aggregates include `COUNT`, `SUM`, `AVG`, `MIN`, `MAX`, and engine-specific statistical functions. Their value depends on whether `NULL` values are ignored.

| Function | Input | NULL behavior |
|---|---|---|
| `COUNT(*)` | Rows | Counts every row |
| `COUNT(column)` | Column values | Ignores NULL |
| `SUM(column)` | Numeric values | Ignores NULL; all-NULL result varies |
| `AVG(column)` | Numeric values | Ignores NULL |
| `MIN/MAX(column)` | Comparable values | Ignores NULL |

Use the aggregate exactly matching intent. `COUNT(DISTINCT email)` counts non-NULL unique values and may require extra work.

## 4. COUNT Versus COUNT(*)

`COUNT(*)` counts result rows, including rows with NULL columns. `COUNT(column)` counts non-NULL values in that column.

```sql
SELECT COUNT(*) AS all_rows,
       COUNT(manager_id) AS rows_with_manager
FROM employees;
```

Do not use `COUNT(column) = 0` as a universal “no matching related rows” test; joins and outer join semantics affect it.

## 5. NULL Handling

SQL `NULL` represents unknown or missing. It is not equal to another `NULL`, and common aggregates ignore it. Use `IS NULL`/`IS NOT NULL`, and make the product semantics explicit.

```sql
COALESCE(discount, 0) * amount
```

`COALESCE` supplies a substitute at expression evaluation; it does not change stored `NULL` semantics. A default of zero can be correct for arithmetic but wrong for report labels or eligibility.

## 6. Filtering and Aggregation Interview Problems

Typical patterns include finding repeated values, departments above a threshold, first/last events, and grouped percentages. Answer by defining granularity: “What is one result row?” then determine source, filter, grouping key, aggregate, post-group filter, and order.

| Problem | Typical tools |
|---|---|
| Count per category | `GROUP BY`, `COUNT(*)` |
| Categories above threshold | `HAVING` |
| Percentage of group | Aggregate plus window or separate aggregate |
| Latest row per entity | Row_number or anti-join |
| Missing combinations | Generate keys or left join |
