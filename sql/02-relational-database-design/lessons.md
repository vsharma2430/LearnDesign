# Relational Database Design

## Chapter orientation

> **The central question:** How can tables represent facts without making ordinary inserts, updates, and joins ambiguous?

### A useful way to read this chapter

- Start with the sentence “one row represents …” for every table.
- Trace one fact through its key, foreign key, constraints, and expected joins.
- Check what happens when the fact is inserted, changed, or deleted—and whether it must be changed in more than one place.

### Chapter map

1. **1. Relational Model** — define row grain, keys, and relationship cardinality.
2. **2. Normalization** — put each fact where its dependencies can be enforced once.
3. **3. Denormalization** — trade synchronization work for a measured read benefit.
4. **4. Schema Design Workflow** — turn requirements into constraints and migration steps.


## 1. Relational Model

A relation is a set of tuples; SQL tables approximate this model but can contain duplicate rows unless constraints prevent them. Begin by naming a table's grain: for `order_line`, one row might mean one product on one order. If an order has two products, it has two lines—not one row with a list of products.

An identifier is not necessarily a business identifier. A surrogate key is generated for technical identity; a natural key is meaningful outside the database. Surrogate keys improve stability, while natural keys may need uniqueness and can change less safely.

| Key type | Purpose | Example | Caveat |
|---|---|---|---|
| Primary | Unique identity for a row | `account_id` | One primary key per table; candidate keys may also exist |
| Candidate | Unique, minimal key that could identify a row | Email, SKU if constrained | Real-world values can be mutable; `NULL` handling means a value may not qualify as a key |
| Foreign | References another table's key | `orders.account_id` | Add `ON` behavior intentionally |
| Composite | Identity or uniqueness across columns | `(order_id, line_no)` | All required columns participate in joins and indexes |

Keys enforce different rules. A primary key identifies a row and is not nullable. A foreign key says that a referenced parent exists, but it does not automatically make the relationship mandatory unless the foreign-key column is also `NOT NULL`. A unique constraint can express an alternate candidate key, such as a product SKU.

```mermaid
erDiagram
    CUSTOMER ||--o{ ORDER : places
    ORDER ||--|{ ORDER_LINE : contains
    PRODUCT ||--o{ ORDER_LINE : appears_in
    CUSTOMER {
        bigint id PK
        varchar email UK
    }
    ORDER {
        bigint id PK
        bigint customer_id FK
    }
    ORDER_LINE {
        bigint order_id PK, FK
        int line_no PK
        bigint product_id FK
        int quantity
    }
```

**Relationships**

- One-to-one: split optional attributes or enforce uniqueness on a foreign key.
- One-to-many: store the foreign key on the many-side.
- Many-to-many: introduce a junction table containing both foreign keys and relationship attributes.

Entity-relationship diagrams clarify cardinality and optionality before implementation. For example, one customer may place zero or many orders; each order belongs to one customer. Record whether that parent link is mandatory and whether identifiers are stable. Do not infer the relationship from a sample that happens to contain only one child row.

## 2. Normalization

Normalization removes update anomalies by separating facts that have independent lifecycles. It is driven by functional dependencies, not only the appearance of repeated text.

### Worked example: one product fact

Suppose the unnormalized rows are:

| `order_id` | `product_id` | `product_name` | `quantity` |
|---:|---:|---|---:|
| 501 | 8 | Mug | 2 |
| 502 | 8 | Mug | 1 |

If the product is renamed, two rows must be updated. If one is missed, the same product ID has conflicting names. Store the product fact once in `product(product_id, product_name)` and reference it from each order line.

| Normal form | Rule | Example problem |
|---|---|---|
| 1NF | Atomic values and no repeating groups | Comma-separated tags in one column |
| 2NF | 1NF plus every non-key attribute depends on the whole composite key | Product name depends only on `product_id`, not `(order_id, product_id)` |
| 3NF | 2NF plus no non-key attribute depends on another non-key attribute | Store customer region name and region manager in the customer row |
| BCNF | Every determinant is a candidate key | A table with overlapping composite uniqueness constraints |

For key `(order_id, product_id)`, `quantity` depends on the whole key; `product_name` depends only on `product_id`. Splitting product details from the line removes a partial dependency (a 2NF issue). Similarly, if `postal_code → city`, storing both repeatedly may create a transitive dependency; whether to split it into a location table depends on the data rules and update lifecycle.

Normalization does not mean “one table per noun.” A useful decomposition preserves the original facts and lets queries reconstruct them by key. Check that a join on the declared keys returns one expected row per original fact.

## 3. Denormalization

Denormalization copies or pre-aggregates facts to reduce joins or repeated computation. It creates synchronization rules and update cost. Valid reasons include a measured read bottleneck, a stable reporting snapshot, or a bounded cached aggregate.

| Approach | Strength | Cost |
|---|---|---|
| Normalized model | One source of truth, fewer update anomalies | More joins and complex reads |
| Denormalized materialized copy | Faster predictable reads | Synchronization and stale-data risk |
| Pre-aggregated summary | Fast dashboards | Rebuild/window and correction logic |

Denormalize only after measuring. State freshness and reconciliation behavior; do not silently duplicate mutable facts.

For example, store `customer_order_count` only if a measured endpoint cannot meet its latency target by counting order rows. Then define whether updates happen in the same transaction, asynchronously, or by periodic rebuild. Each choice changes what a read can temporarily report.

## 4. Schema Design Workflow

1. Define the row grain and relationship cardinality; write one representative row.
2. Choose stable identifiers and say what happens when a referenced row is deleted.
3. Identify candidate keys and uniqueness rules (including whether a value may be `NULL`).
4. Normalize around functional dependencies, then test a join back to the original facts.
5. Add constraints for valid states, such as positive quantity and unique SKU.
6. Index measured filters, joins, and ordering—not every column by default.
7. Migrate with a safe sequence: add compatible structure, backfill, validate, then switch reads/writes.

```mermaid
flowchart LR
    R[Requirements] --> E[Entities and relationships]
    E --> K[Keys and constraints]
    K --> N[Normalization]
    N --> Q[Query and performance review]
    Q --> M[Migrations and rollout]
```

For `order_line`, a row-grain statement and a composite key `(order_id, line_no)` make the rules concrete: the same line number cannot appear twice within an order, but the same product can appear in another order. A positive-quantity check captures a separate business invariant.

---

## Chapter check

Use the two order lines above as a test:

1. **State the grain:** What does one `order_line` row mean, and which columns identify it?
2. **Find the anomaly:** What goes wrong if `product_name` is stored on every line and a product is renamed?
3. **Justify a copy:** If you cache an order count on the customer, how is it kept current and reconciled?

Explain how keys and constraints make the intended facts testable. Use [practice exercises](./practice.md) and [interview scenarios](./mock.md) to test the result.
