# SQL Joins

## Chapter orientation

> **The central question:** What does one output row represent after matching two tables, and what happens to rows that do not match?

### A useful way to read this chapter

- State the row grain and uniqueness of both inputs before writing `ON`.
- Test one matching row, one left-only row, one right-only row, and duplicate keys.
- Track the effect of predicates: a right-side condition in `WHERE` may discard the `NULL`-extended rows from a left join.

### Chapter map

1. **1. Join Fundamentals** — predict cardinality from the key relationships.
2. **2. INNER JOIN** — keep only matched pairs.
3. **3. LEFT JOIN** — preserve every left row, even without a match.
4. **4. RIGHT and FULL JOIN** — preserve right-side or both-side unmatched rows.
5. **5. SELF JOIN** — give one table two distinct roles.
6. **6. CROSS JOIN** — deliberately produce every pair.
7. **7. Unmatched Rows and Duplicate Results** — detect `NULL`-extended rows and fan-out.


## 1. Join Fundamentals

A join combines rows from two relations according to a predicate or key relationship. A result row can represent a match, an unmatched outer-side row, or every pair for a cross join.

### Worked example: customers and orders

Use a tiny dataset:

**customers**

| `id` | `name` |
|---:|---|
| 1 | Ada |
| 2 | Bo |
| 3 | Cy |

**orders**

| `id` | `customer_id` | `amount` |
|---:|---:|---:|
| 101 | 1 | 10 |
| 102 | 1 | 5 |
| 103 | 4 | 9 |
| 104 | `NULL` | 7 |

Customer 1 has two orders, customer 2 and 3 have none, and order 103 has a customer key with no matching customer. Order 104 has an unknown customer. These cases reveal different join behavior.

```mermaid
flowchart LR
    A[Left table] --> J{Join predicate}
    B[Right table] --> J
    J --> R[Result rows]
```

Before joining, state the granularity of both tables and the expected row cardinality. A join on a unique customer ID matches at most one customer per order, but one customer can still produce several joined rows—one for each order.

## 2. INNER JOIN

An inner join returns only pairs satisfying the predicate.

```sql
SELECT c.name, o.id, o.amount
FROM orders o
JOIN customers c ON c.id = o.customer_id;
```

Use it when both entities must exist for the result.

On the sample tables, an inner join on `customers.id = orders.customer_id` returns `(Ada, 101, 10)` and `(Ada, 102, 5)`. It returns neither the customers without orders nor orders 103/104.

## 3. LEFT JOIN

A left join keeps every row from the left side and adds matching right rows. An unmatched right side appears as `NULL`.

```sql
SELECT c.id, o.id
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id;
```

This is useful for customers with or without orders. Predicate placement matters: a condition on the right table in `WHERE` can change the query into a de facto inner join.

The query below returns all three customers; Ada appears twice, while Bo and Cy have `NULL` order columns:

```sql
SELECT c.id, c.name, o.id AS order_id
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id;
```

To keep all customers but attach only orders of at least 8, put the right-side condition in `ON`. Moving it to `WHERE` removes Bo and Cy because `o.amount >= 8` is not true for their `NULL`-extended rows.

| Predicate placement | Sample effect |
|---|---|
| `ON o.customer_id = c.id AND o.amount >= 8` | All three customers remain; Ada has order 101 |
| `WHERE o.amount >= 8` after the join | Only Ada/order 101 remains |

For an anti-join (“customers with no orders”), filter a non-nullable right-side key with `IS NULL`, or use `NOT EXISTS`. Do not test a nullable business column that could be null on a real match.

## 4. RIGHT and FULL JOIN

`RIGHT JOIN` keeps every right-side row. `FULL JOIN` keeps unmatched rows from both sides. They are useful when expressing the dominant relation explicitly; many dialects and developers convert right joins to left joins for readability.

| Join type | Includes unmatched | Typical use |
|---|---|---|
| INNER | Neither side | Only confirmed matches |
| LEFT | Left rows | Preserve all left entities |
| RIGHT | Right rows | Preserve all right entities |
| FULL | Both sides | Compare or reconcile two sets |
| CROSS | Every pair | Combinations without join keys |

In the sample, a full join includes Ada's two orders, Bo and Cy with no order, and the unmatched order 103. Order 104 remains unmatched because `NULL = NULL` is not true. `RIGHT` and `FULL` support varies by engine; swapping table order can express many right-join cases as left joins.

## 5. SELF JOIN

A self join joins a table to itself using aliases. It is used for hierarchy, employee-manager relationships, or row-to-row comparisons.

```sql
SELECT e.name, m.name AS manager_name
FROM employees e
LEFT JOIN employees m ON m.id = e.manager_id;
```

The aliases distinguish the two logical roles.

If `employees(id, name, manager_id)` contains `(7, Lee, 9)` and `(9, Morgan, NULL)`, a left self-join returns `(Lee, Morgan)` and `(Morgan, NULL)`. The left join preserves the top-level employee whose manager is unknown.

## 6. CROSS JOIN

A cross join produces the Cartesian product. Use it only when every left/right combination is intentional, such as all dates by product or test cases by environment.

Three products crossed with seven dates produce `3 × 7 = 21` rows. Check both input sizes before running an unconstrained cross join; even moderate inputs can grow rapidly.

## 7. Unmatched Rows and Duplicate Results

An unmatched outer row is represented with `NULL`, but it is not proof that the source value is `NULL`. Duplicate joins occur when the join key is not unique on one side or the predicate is underspecified.

```mermaid
flowchart TD
    M{More rows than expected?} -->|Check| C[Are join keys unique?]
    C -->|No| U[Fix key/cardinality]
    C -->|Yes| P[Inspect extra predicates]
    P --> D[Separate fact tables]
```

For a one-to-many join, the result row grain changes from “one customer” to “one customer/order.” If the report needs one row per customer, aggregate orders before joining or group deliberately. Joining two fact tables at detail level can multiply both measures; e.g., two orders and three support tickets for one customer produce six pairs.

| Symptom | Likely cause |
|---|---|
| Every row appears twice | One side has duplicate join keys |
| `SUM` is inflated | Fact-to-fact join multiplies rows |
| Customers missing | Used inner instead of left join |
| Non-matches disappear | Right filter in `WHERE` |
| Unexpected NULL match | A nullable join key did not match; inspect key quality and intended semantics |

---

## Chapter check

Using the sample customers and orders:

1. **Count:** How many rows should the inner join return, and why does Ada appear twice?
2. **Preserve:** Which predicate placement keeps Bo and Cy when only sufficiently large matching orders are wanted?
3. **Diagnose:** Why does joining customer-level totals to order details risk multiplying a measure?

Predict the rows before executing the join, then use [practice exercises](./practice.md) and [interview scenarios](./mock.md) to test the result.
