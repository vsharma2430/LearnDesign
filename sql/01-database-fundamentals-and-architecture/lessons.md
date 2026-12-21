# Database Fundamentals and Architecture

## Chapter orientation

> **The central question:** What does a database guarantee between the moment an application submits a write and the moment another user reads it?

### A useful way to read this chapter

- Trace one record from application input through query processing to durable storage.
- Compare database families by the access patterns and guarantees they support, not by labels alone.
- For each design choice, name a failure case: process restart, concurrent update, network partition, or analytical load.

### Chapter map

1. **1. Why Databases Exist** — shared durable state, integrity rules, and concurrent access.
2. **2. Types of Databases** — choose a data model that matches the questions the application asks.
3. **3. Relational Databases Versus NoSQL** — compare transactions, query flexibility, and scaling costs.
4. **4. Database Architecture** — follow a request through planning, execution, storage, and recovery.
5. **5. OLTP Versus OLAP** — protect short business transactions from large analytical scans.


## 1. Why Databases Exist

A database is a managed repository for shared state. Its value becomes clear when more than one process must read and change the same facts, survive a restart, or reject invalid data.

### Worked example: reserving the last item

Suppose `inventory` has a unique `sku` and contains `(sku='MUG', available=1)`. Two requests both read `1`; if each later writes `0`, both may report success even though one item existed. A guarded update makes the decision at the database:

```sql
UPDATE inventory
SET available = available - 1
WHERE sku = 'MUG' AND available > 0;
```

Check the affected-row count in the same transaction: one row means the reservation succeeded; zero means it was already unavailable. This is a concrete reason to centralize concurrent state and integrity rules.

An application file can hold the data, but the application must implement locking, recovery, indexing, and access control itself.

**Core design goals**

| Goal | Meaning | Failure prevented |
|---|---|---|
| Durability | Accepted writes survive crash/restart according to commit guarantees | Lost acknowledged updates |
| Consistency | State and constraints remain valid under defined rules | Invalid or contradictory records |
| Concurrency | Many users operate without blocking or overwriting unpredictably | Lost updates and inconsistent views |
| Availability | Service continues under failures within an agreed target | Outages from one component |
| Performance | Read/write latency and throughput meet application needs | Slow responses and overload |

These goals can compete. A synchronous durability guarantee may add latency; a replica may improve read capacity while returning older data. The useful question is not “is this database fast?” but “which guarantee does this operation need, and what cost follows?”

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

Consider an order containing customer, line items, and payment facts. A relational model makes the relationships and constraints explicit; a document model can keep a read-oriented order snapshot together. The choice depends on whether updates must preserve shared facts (for example, a product name used by many orders) or the application mostly reads a self-contained order.

| Question | Relational fit | Document/key-value fit |
|---|---|---|
| Must one operation enforce several related constraints? | Often a natural fit | Product-specific transaction support matters |
| Do queries combine changing relationships in new ways? | Flexible joins and predicates | Usually plan for known access paths |
| Is a record usually read as one aggregate? | Possible, with joins | Often convenient to fetch together |

“NoSQL” does not mean no query language or no consistency. It describes families of models and products with different guarantees; compare the actual product semantics.

## 3. Relational Databases Versus NoSQL

Relational systems are often a good fit when related records must be queried together and referential or transactional integrity is important. Some non-relational systems are a good fit when access paths and partition keys are stable, document shape varies, or distribution requirements dominate. These are tendencies, not guarantees: products within each family differ.

Suppose the application must show a customer's current orders and allow analysts to ask new questions over the same records. The relational design keeps customers and orders separately linked by `customer_id`; the application can join or aggregate them. A key-value design may serve a precomputed customer summary quickly, but then every order write must update or refresh that summary.

```mermaid
flowchart TD
    Q{Need joined, constrained,<br/>multi-record transactions?}
    Q -->|Yes| R[Consider relational]
    Q -->|No| A{Stable key/partition access?}
    A -->|Yes| K[Consider key/value or document]
    A -->|No| G[Consider graph or column-family]
```

## 4. Database Architecture

For a query such as `SELECT name FROM customers WHERE id = 42`, the server validates the statement and names, builds candidate plans, estimates their work, then executes one plan. The exact stages and names vary, but it is useful to distinguish the logical request (“find this customer”) from the physical work (index lookup, table scan, page reads).

The storage engine manages data and indexes, memory buffers, concurrency controls, and recovery metadata. Many engines use a write-ahead or redo log: log records are made durable before corresponding data pages must be written. On restart, recovery uses its log and checkpoint rules to restore a consistent state. Details such as log format and flush timing are engine-specific.

```mermaid
flowchart LR
    A[SQL request] --> P[Parse and validate]
    P --> O[Choose plan]
    O --> E[Execute operators]
    E --> B[Buffer and data pages]
    E --> L[Recovery log]
    B --> F[(Persistent files)]
    L --> F
```

**ACID properties**

- **Atomicity:** all operations in a transaction commit or roll back as a unit.
- **Consistency:** transactions move the database from one valid state to another under enforced constraints and application rules.
- **Isolation:** concurrent transactions behave according to an isolation level.
- **Durability:** after commit success is reported, accepted changes survive the failures covered by the configured guarantee.

ACID is not a single toggle. For a transfer of `$10`, atomicity means the debit and credit cannot be separated by a crash; a check constraint might prevent a negative balance; isolation governs concurrent transfers; durability describes what a successful commit survives. Isolation levels, enforced constraints, and replication settings differ, so state the required guarantee rather than saying only “ACID.”

**CAP theorem basics**

CAP describes a choice during a network partition: for an operation that needs a single, linearizable value, a distributed system cannot both always accept requests and always return the latest agreed value. It may reject or delay some requests, or respond with a value that can be stale or divergent. CAP is not a general ranking of databases, and “CA” does not describe behavior during a partition.

| Guarantee | Practical interpretation | Example trade-off |
|---|---|---|
| Consistency | Reads observe an agreed, up-to-date value | May reject or delay operations |
| Availability | Requests receive a response | Response may reflect stale or divergent state |
| Partition tolerance | Service is designed to continue during broken communication | Expensive coordination or conflict resolution |

## 5. OLTP Versus OLAP

OLTP systems handle short, concurrent business transactions such as “reserve one item.” OLAP systems scan and aggregate many rows, for example “sum monthly sales by region.” A database may support both workloads, but a large report can compete with checkout requests for CPU, memory, or I/O.

| Characteristic | OLTP | OLAP |
|---|---|---|
| Operations | Inserts, updates, point/range reads | Multi-row scans, joins, aggregations |
| Response | Milliseconds/seconds | Seconds/minutes |
| Data shape | Normalized current state | Dimensional or denormalized history |
| Optimization | B-trees, indexes, transaction throughput | Columnar storage, partition pruning, parallelism |
| Consistency | Strong per transaction | Often snapshot/async reporting data |

For example, an OLTP order row may change several times during checkout. An analytical warehouse may receive the committed event later and summarize it with millions of other orders. That report can be useful without being current to the millisecond; the freshness target should be explicit.

```mermaid
flowchart LR
    T[OLTP transactions] -->|capture| DB[(Operational DB)]
    DB -->|CDC or batch| WH[(Analytical warehouse)]
    WH --> R[Reports and dashboards]
```

---

## Chapter check

Use the running example of an order moving from checkout to a sales report:

1. **Trace it:** Which component parses the write, protects its transaction, and records recovery information?
2. **Choose it:** Would you store the order as related rows or a self-contained document? Name the query or update that drives the choice.
3. **Set a contract:** How fresh must the report be, and what should happen if the analytical copy is delayed?

Explain the trade-off in terms of user-visible behavior and operational cost. Use [practice exercises](./practice.md) and [interview scenarios](./mock.md) to test the result.
