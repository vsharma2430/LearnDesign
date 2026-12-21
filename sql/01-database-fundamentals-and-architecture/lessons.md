# Database Fundamentals and Architecture

## 1. Why Databases Exist

A database is a managed repository for shared, durable, structured state. It is needed when applications must retain data beyond process lifetime, support concurrent users, enforce integrity, and recover after failures.

An application file can store state, but it usually lacks controlled concurrent writes, transactions, indexing, authorization, backup recovery, and standardized querying. A database server centralizes these concerns behind a stable contract.

**Core design goals**

| Goal | Meaning | Failure prevented |
|---|---|---|
| Durability | Accepted writes survive crash/restart according to commit guarantees | Lost acknowledged updates |
| Consistency | State and constraints remain valid under defined rules | Invalid or contradictory records |
| Concurrency | Many users operate without blocking or overwriting unpredictably | Lost updates and inconsistent views |
| Availability | Service continues under failures within an agreed target | Outages from one component |
| Performance | Read/write latency and throughput meet application needs | Slow responses and overload |

```mermaid
flowchart LR
    A[Application] -->|SQL / API| B[Database service]
    B --> C[Query processor]
    C --> D[Storage engine]
    D --> E[Memory + files + log]
```

## 2. Types of Databases

Database families differ by data model and query language. Relational databases organize records into tables with typed columns and relationships. Document stores store JSON-like documents, key-value stores optimize lookup by key, column-family stores organize wide tables, and graph stores expose relationships as first-class edges.

| Database family | Typical strength | Typical use | Trade-off |
|---|---|---|---|
| Relational SQL | Joins, constraints, transactions, flexible queries | Finance, inventory, identity, general business systems | Schema and scaling require planning |
| Document | Flexible nested records | Catalogs, profiles, content | Cross-document transactions and joins vary by product |
| Key-value | Very low-latency point lookup | Sessions, caches, configuration | Limited ad hoc querying and relationships |
| Column-family | High-volume analytical or wide-row workloads | Telemetry, event data | Less convenient for joins and normalized transactions |
| Graph | Traversal over connected entities | Fraud networks, recommendations, access graphs | Traversals may be expensive on the wrong model; graph APIs differ |

No SQL-family label is a universal solution. “NoSQL” means the model is not only a traditional relational model; it does not mean no consistency or no query interface.

## 3. Relational Databases Versus NoSQL

Relational systems are strongest when related records must be queried together and referential or transactional integrity is important. NoSQL systems are strongest when an access pattern and partition key are stable, flexible document shape matters, or write scale/out-of-region distribution dominates.

Choose based on access patterns, consistency requirements, query evolution, operational complexity, and team skill—not by fashion or maximum benchmark number.

```mermaid
flowchart TD
    Q{Need joined, constrained,<br/>multi-record transactions?}
    Q -->|Yes| R[Consider relational]
    Q -->|No| A{Stable key/partition access?}
    A -->|Yes| K[Consider key/value or document]
    A -->|No| G[Consider graph or column-family]
```

## 4. Database Architecture

Client requests pass through a parser and validator, a planner, and an execution engine. The parser validates syntax and identifiers. The planner estimates plans and chooses an access path. The execution engine reads or writes pages, invokes operators, and applies transaction rules.

The storage engine manages buffer pages, table/index files, WAL or redo logs, locks, MVCC snapshots, checkpoints, and recovery. Writes are typically logged before data pages are considered durable. On crash recovery, the database replays committed log records and restores consistent state.

**ACID properties**

- **Atomicity:** all operations in a transaction commit or roll back as a unit.
- **Consistency:** transactions move the database from one valid state to another under enforced constraints and application rules.
- **Isolation:** concurrent transactions behave according to an isolation level.
- **Durability:** after commit success is reported, accepted changes survive a qualified crash.

ACID is not a single toggle. Isolation levels differ, constraints differ, and replication/configuration can change the actual durability boundary. State the precise guarantee needed.

**CAP theorem basics**

During a network partition, a distributed system generally cannot simultaneously provide strict availability and linearizable consistency for the same operation. It must restrict operations or remain available with weaker consistency. “CA” is not a complete partition-tolerance strategy; every real distributed deployment must handle partitions.

| Guarantee | Practical interpretation | Example trade-off |
|---|---|---|
| Consistency | Reads observe an agreed, up-to-date value | May reject or delay operations |
| Availability | Requests receive a response | Response may reflect stale or divergent state |
| Partition tolerance | Service is designed to continue during broken communication | Expensive coordination or conflict resolution |

## 5. OLTP Versus OLAP

OLTP systems run short, high-concurrency business transactions and favor indexed point/range lookups. OLAP systems scan and aggregate large data sets for reporting and analysis. The same database may support both, but separating workloads often protects OLTP latency.

| Characteristic | OLTP | OLAP |
|---|---|---|
| Operations | Inserts, updates, point/range reads | Multi-row scans, joins, aggregations |
| Response | Milliseconds/seconds | Seconds/minutes |
| Data shape | Normalized current state | Dimensional or denormalized history |
| Optimization | B-trees, indexes, transaction throughput | Columnar storage, partition pruning, parallelism |
| Consistency | Strong per transaction | Often snapshot/async reporting data |

```mermaid
flowchart LR
    T[OLTP transactions] -->|capture| DB[(Operational DB)]
    DB -->|CDC or batch| WH[(Analytical warehouse)]
    WH --> R[Reports and dashboards]
