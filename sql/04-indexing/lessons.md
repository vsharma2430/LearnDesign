# Indexing

## 1. Why Indexes Are Used

An index is a redundant search structure that maps key values to row locations or row identifiers. It reduces random or full-scan work, enforces uniqueness, and supports sorting/grouping in some plans.

An index does not make every query faster. It consumes memory and storage, adds write cost, and may be ignored if estimates or predicates do not fit.

```mermaid
flowchart LR
    Q[Predicate on email] --> P[Planner]
    P -->|selective| I[(Email index)]
    I --> R[Heap/table rows]
    P -->|not selective| T[Table scan]
```

## 2. Clustered and Non-Clustered Indexes

A clustered index determines the physical row order for a table in products that support clustering. There is usually at most one. A non-clustered/secondary index stores keys and a reference to the row or clustered key.

| Index type | Strength | Cost/constraint |
|---|---|---|
| Clustered | Range scans and primary-key lookups are organized | Broad key increases secondary-index and rewrite cost |
| Non-clustered | Fast lookup for a specific predicate | May require table lookup |
| Unique | Enforces uniqueness | Costs write checks and space |
| Covering | Index contains every needed column | Larger index and write amplification |

Choose a clustered key that is stable, narrow, and useful for range or key access. Avoid frequently changing or enormous keys.

## 3. Composite and Covering Indexes

Column order in a composite index is significant. With `(country, city, status)`, a predicate on country and city can use both; a predicate on status alone cannot use the leading-country prefix. Equality predicates usually precede range predicates in an index design for more reusable key positions.

A covering index contains all columns needed to satisfy a query. It can avoid table lookups, but copied payload columns increase storage and maintenance.

| Query pattern | Index example | Why it works |
|---|---|---|
| Login by email | `(email)` | Selective point lookup |
| Orders for account/date | `(account_id, created_at)` | Equality first, range after |
| Active pending tasks | `(status, priority, created_at)` | Composite filter plus sort |
| Count/lookup read | Include/count columns | Avoid secondary table fetch |

## 4. B-Tree and Hash Structures

B-trees support equality and ordered range operations. Hash indexes support equality lookup but not range and ordering in a portable way. Different engines implement indexing features differently.

| Structure | Supports | Typical limitation |
|---|---|---|
| B-tree | Equality, ranges, sorting/prefixes | Larger structure and balanced maintenance |
| Hash | Direct equality | Poor range/ordering support |
| Bitmap | Low-cardinality scan/filter in some systems | Lock/maintenance and concurrency differences |
| Full-text/vector/spatial | Specialized matching | Specialized query syntax and tuning |

The execution plan and engine documentation show whether a structure is usable.

## 5. Write, Read, and Storage Trade-Offs

Every insert or update may maintain several indexes. Indexes improve read latency but increase lock/write volume, WAL size, cache pressure, and storage.

- Remove duplicates and unused indexes.
- Keep keys narrow.
- Align index order with actual predicates.
- Add covering columns only when measurements justify them.
- Use partial/index predicates where supported.
- Rebuild or reorganize only when fragmentation evidence shows benefit.

Validate with representative data and the execution plan. Cardinality estimates and parameter values can change the chosen plan.
