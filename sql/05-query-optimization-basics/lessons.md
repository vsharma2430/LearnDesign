# Query Optimization Basics

## 1. How a Database Executes a Query

SQL is declarative: it describes results, not the exact operation sequence. The database parses, validates, resolves names, creates an operator plan, estimates cost, and executes that plan.

```mermaid
flowchart LR
    SQL[SQL text] --> P[Parse and validate]
    P --> R[Rewrite]
    R --> O[Cost-based plan options]
    O --> E[Execution engine]
    E --> D[(Tables and indexes)]
    E --> C[Result set]
```

The logical intention and physical plan differ. Rewrites may remove subqueries or predicates, and join order/strategy is usually chosen by cost estimates.

## 2. Reading Execution Plans

An execution plan is a tree of operators. Read it from leaves to root and inspect estimated versus actual rows, cost, time, loops, and I/O. Warning signs include a large mismatch in estimates, repeated nested-loop inner work, accidental full scans, sort spills, and hash spills.

| Plan feature | Likely question |
|---|---|
| Sequential/full scan | Is the filter selective? Is an index usable? |
| Index scan vs lookup | Does the index cover the query or require many row fetches? |
| Nested loop | Are inner rows selective and repeatedly reused? |
| Hash join | Is memory sufficient? Is the join key accurate? |
| Sort | Can an index preserve order or can the result be bounded? |
| Spill | Did memory estimates understate the work? |

Do not optimize from “cost” alone. Test latency, throughput, and plan shape on representative data.

## 3. How Indexes Affect Queries

Indexes help when predicates select a small fraction of rows or when they preserve required order. An index on `(status, created_at)` can help `status = 'open' ORDER BY created_at`; an index on only `status` may still require sorting.

The optimizer may ignore an index for low selectivity, non-sargable predicates, implicit casts, incompatible collation, or parameter patterns. A leading wildcard is also hard to search by a normal B-tree.

## 4. Identify Expensive Operations

Start by reproducing the complaint. Capture latency, throughput, lock/wait time, I/O, and rows processed. Separate CPU, network, disk, lock, and application work.

```mermaid
flowchart TD
    S[Slow query] --> M[Measure baseline]
    M --> P[Inspect plan]
    P --> W{Wait or CPU/I/O?}
    W -->|Wait| L[Locks, queue, network]
    W -->|CPU| J[Joins, expressions, sorts]
    W -->|I/O| I[Index, scan, caching]
    L --> C[Change and remeasure]
    J --> C
    I --> C
```

Common expensive patterns include repeated queries, cross joins, oversized result sets, non-selective joins, sorting every row, and selecting unused wide columns.

## 5. Relate Query Shape to Access Paths

Rewrite for clarity and valid semantics first. Then align predicates with indexes. Avoid applying functions to indexed columns unless an equivalent expression index exists.

| Pattern | Better shape | Reason |
|---|---|---|
| `YEAR(created_at) = 2025` | `created_at >= ... AND created_at < ...` | Range may use an index |
| Large `IN` list | Join/temporary set if appropriate | Binds, plan limits, and cardinality differ |
| `OFFSET` deep paging | Cursor by stable key | Avoids scanning skipped rows |
| `COUNT(*)` for existence | `EXISTS` | Stops after the first match |

## 6. Validate Changes

Measure before and after with the same workload. Check data growth, cache effects, plan reuse, lock behavior, and peak concurrency. An optimization that improves one query but causes unacceptable writes or memory may be wrong overall.

Use transactions for experiments only when safe, and include rollback or staging plans for index changes.
