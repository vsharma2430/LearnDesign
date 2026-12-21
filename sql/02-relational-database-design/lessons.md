# Relational Database Design

## 1. Relational Model

A relation is a set of tuples; in SQL this is represented as a table. A row describes one entity or relationship instance, while a column describes an attribute. Values in a column should follow a type and constraint policy.

An identifier is not necessarily a business identifier. A surrogate key is generated for technical identity; a natural key is meaningful outside the database. Surrogate keys improve stability, while natural keys may need uniqueness and can change less safely.

| Key type | Purpose | Example | Caveat |
|---|---|---|---|
| Primary | Unique identity for a row | `account_id` | One primary key per table; candidate keys may also exist |
| Candidate | Could uniquely identify a row | Email, SKU | May be nullable or mutable in real systems |
| Foreign | References another table's key | `orders.account_id` | Add `ON` behavior intentionally |
| Composite | Identity or uniqueness across columns | `(order_id, line_no)` | All required columns participate in joins and indexes |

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
```

**Relationships**

- One-to-one: split optional attributes or enforce uniqueness on a foreign key.
- One-to-many: store the foreign key on the many-side.
- Many-to-many: introduce a junction table containing both foreign keys and relationship attributes.

Entity-relationship diagrams clarify cardinality and optionality before implementation. Record whether a relationship is mandatory or optional and whether identifiers are stable.

## 2. Normalization

Normalization removes update anomalies by separating facts that have independent lifecycles. It is driven by functional dependencies, not only the appearance of repeated text.

| Normal form | Rule | Example problem |
|---|---|---|
| 1NF | Atomic values and no repeating groups | Comma-separated tags in one column |
| 2NF | 1NF plus every non-key attribute depends on the whole composite key | Product name depends only on `product_id`, not `(order_id, product_id)` |
| 3NF | 2NF plus no non-key attribute depends on another non-key attribute | Store customer region name and region manager in the customer row |
| BCNF | Every determinant is a candidate key | A table with overlapping composite uniqueness constraints |

For a composite key `(order_id, product_id)`, quantity depends on the whole key. Product description depends only on `product_id`, so it belongs in a product table. This is a second-normal-form correction.

For 3NF, a customer postcode may determine a city, but storing both and a postcode in the customer table may create a transitive dependency; store location attributes in a location table if updates and referential integrity justify it.

## 3. Denormalization

Denormalization copies or pre-aggregates facts to reduce joins or repeated computation. It creates synchronization rules and update cost. Valid reasons include a measured read bottleneck, a stable reporting snapshot, or a bounded cached aggregate.

| Approach | Strength | Cost |
|---|---|---|
| Normalized model | One source of truth, fewer update anomalies | More joins and complex reads |
| Denormalized materialized copy | Faster predictable reads | Synchronization and stale-data risk |
| Pre-aggregated summary | Fast dashboards | Rebuild/window and correction logic |

Denormalize only after measuring. State freshness and reconciliation behavior; do not silently duplicate mutable facts.

## 4. Schema Design Workflow

1. Define entities and relationship cardinality.
2. Choose stable identifiers and foreign-key policies.
3. Identify candidate keys and uniqueness rules.
4. Normalize around functional dependencies.
5. Add constraints that match valid states.
6. Index the measured query patterns.
7. Design migrations and backward compatibility.

```mermaid
flowchart LR
    R[Requirements] --> E[Entities and relationships]
    E --> K[Keys and constraints]
    K --> N[Normalization]
    N --> Q[Query and performance review]
    Q --> M[Migrations and rollout]
