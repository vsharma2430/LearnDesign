# SQL Filtering and Aggregation

## Chapter orientation

> **The central question:** At what stage should a row be filtered, and how do `NULL`, grouping keys, and aggregate definitions change the answer?

### A useful way to read this chapter

- Write the row grain first: an aggregate returns one row per group, not one row per source row.
- Use a small table containing a `NULL`, a duplicate, and an empty category to test the query.
- Work through filtering before grouping and filtering groups afterward; count the values that each aggregate actually sees.

### Chapter map

1. **1. WHERE and HAVING** — filter source rows before grouping and groups after aggregation.
2. **2. GROUP BY** — define exactly what one output row represents.
3. **3. Aggregate Functions** — account for `NULL` inputs and empty groups.
4. **4. COUNT Versus COUNT(*)** — count rows or non-`NULL` values intentionally.
5. **5. NULL Handling** — use three-valued predicates and explicit fallback rules.
6. **6. Filtering and Aggregation Interview Problems** — state grain, edge cases, and output before coding.


## 1. WHERE and HAVING

`WHERE` filters source rows before grouping. `HAVING` filters grouped rows after aggregate computation.

### Worked example: active headcount

Consider these rows:

| `department_id` | `employee_id` | `salary` | `terminated_at` |
|---:|---:|---:|---|
| 2 | 11 | 60 | `NULL` |
| 2 | 12 | `NULL` | `NULL` |
| 3 | 13 | 80 | 2025-01-01 |

```sql
SELECT department_id, COUNT(*) AS employee_count
FROM employees
WHERE terminated_at IS NULL
GROUP BY department_id
HAVING COUNT(*) >= 2;
```

For these rows, `WHERE terminated_at IS NULL` leaves two department-2 rows; `COUNT(*)` is 2. `HAVING COUNT(*) >= 2` retains department 2. Move an aggregate condition to `WHERE` only if it can be expressed on individual source rows without changing the meaning.

## 2. GROUP BY

`GROUP BY` partitions rows with matching grouping values. With the sample above and no `WHERE` filter, grouping by department produces one group for department 2 and one for department 3. After filtering to `terminated_at IS NULL`, only department 2 remains. The row grain is “one group per department,” not “one employee.”

| Grouping choice | Output grain | Example question |
|---|---|---|
| `department_id` | One row per department | How many employees per department? |
| `department_id, job` | One row per department/job pair | How many analysts in each department? |
| `ROLLUP` (where supported) | Detail plus hierarchical subtotals | Region, then country totals |
| `CUBE` (where supported) | Subtotals for grouping combinations | Region and channel totals |

```mermaid
flowchart LR
    R[Source rows] --> F[WHERE filter]
    F --> G[Group by keys]
    G --> A[Aggregate functions]
    A --> H[HAVING filter]
    H --> O[Order or project]
```

Grouping rows with a `NULL` key places those rows in a `NULL` group in standard aggregate behavior; predicate comparisons still yield unknown rather than `TRUE`. Grouping extensions such as `ROLLUP` and `CUBE` are not available or identical in every dialect.

## 3. Aggregate Functions

Common aggregates include `COUNT`, `SUM`, `AVG`, `MIN`, and `MAX`. Except for `COUNT`, standard aggregate functions ignore `NULL` inputs; an aggregate over no non-`NULL` values generally returns `NULL`, not zero.

| Function | Input | NULL behavior |
|---|---|---|
| `COUNT(*)` | Rows | Counts every row |
| `COUNT(column)` | Column values | Ignores NULL |
| `SUM(column)` | Numeric values | Ignores NULL; all-NULL input returns `NULL` |
| `AVG(column)` | Numeric values | Ignores NULL |
| `MIN/MAX(column)` | Comparable values | Ignores NULL |

For department 2 above, `COUNT(*) = 2`, `COUNT(salary) = 1`, and `AVG(salary) = 60`: the missing salary is not treated as zero. `COALESCE(AVG(salary), 0)` would display zero if every salary in a group were unknown, but that is a reporting decision, not a change to the stored fact.

Use the aggregate that matches the question. `COUNT(DISTINCT email)` counts distinct non-`NULL` email values and may require extra work. Do not mix units: `AVG(price)` is not the same as a weighted average over quantities.

## 4. COUNT Versus COUNT(*)

`COUNT(*)` counts result rows, even when some columns are `NULL`. `COUNT(column)` counts only rows where that column is non-`NULL`.

```sql
SELECT COUNT(*) AS all_rows,
       COUNT(manager_id) AS rows_with_manager
FROM employees;
```

With a left join, `COUNT(*)` counts the preserved left row even when no right-side row matches; `COUNT(right_table.id)` returns zero in that case if `id` is non-null for real rows. This distinction is a reliable way to count matches, provided the chosen right-side key cannot itself be `NULL`.

## 5. NULL Handling

SQL `NULL` represents an unknown or missing value. It is not equal to another `NULL`; a comparison such as `salary = NULL` evaluates to `UNKNOWN`, not `TRUE`. `WHERE` keeps only `TRUE`, so use `IS NULL` or `IS NOT NULL`.

```sql
COALESCE(discount, 0) * amount
```

`COALESCE` supplies a substitute at expression evaluation; it does not change stored `NULL` semantics. A default of zero can be correct for arithmetic but wrong for report labels or eligibility.

`NOT IN` is another common trap: if the subquery can return a `NULL`, the predicate may evaluate to `UNKNOWN` for values that are not found. Use `NOT EXISTS` when expressing “no related row,” and ensure the correlation predicate matches the intended key.

## 6. Filtering and Aggregation Interview Problems

Typical patterns include finding repeated values, departments above a threshold, first/last events, and grouped percentages. Answer by defining granularity: “What is one result row?” then determine source, pre-filter, grouping key, aggregate, post-filter, and order.

| Problem | Typical tools |
|---|---|
| Count per category | `GROUP BY`, `COUNT(*)` |
| Categories above threshold | `HAVING` |
| Percentage of group | Aggregate plus window or separate aggregate |
| Latest row per entity | Row_number or anti-join |
| Missing combinations | Generate keys or left join |

For the department example, the expected “active employee count by department” result is one row `(2, 2)`. If the task instead asks for departments with at least two employees, use `HAVING`; if it asks to exclude terminated employees, use `WHERE`. This makes the stage of each condition testable.

---

## Chapter check

Using the three employee rows above:

1. **Count:** Why are `COUNT(*)` and `COUNT(salary)` different for department 2?
2. **Filter:** Which condition belongs in `WHERE`, and which belongs in `HAVING`, to keep active departments with at least two employees?
3. **Handle unknowns:** What result does `AVG(salary)` produce when every value in a group is `NULL`, and when would substituting zero be misleading?

Predict the grouped rows and aggregate values before executing the query. Use [practice exercises](./practice.md) and [interview scenarios](./mock.md) to test the result.
