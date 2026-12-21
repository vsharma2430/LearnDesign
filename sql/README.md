# SQL and Database Learning Path

This directory turns the outline in [`../topics/sql.md`](../topics/sql.md) into a sequence of focused modules. Each module contains a `lessons.md` file listing its database and SQL subtopics.

## Modules

1. [Database Fundamentals and Architecture](01-database-fundamentals-and-architecture/lessons.md)
2. [Relational Database Design](02-relational-database-design/lessons.md)
3. [Transactions and Concurrency](03-transactions-and-concurrency/lessons.md)
4. [Indexing](04-indexing/lessons.md)
5. [Query Optimization Basics](05-query-optimization-basics/lessons.md)
6. [Database Scaling](06-database-scaling/lessons.md)
7. [SQL Query Basics](07-sql-query-basics/lessons.md)
8. [SQL Filtering and Aggregation](08-sql-filtering-and-aggregation/lessons.md)
9. [SQL Joins](09-sql-joins/lessons.md)
10. [Advanced SQL](10-advanced-sql/lessons.md)
11. [SQL Optimization and Interview Preparation](11-sql-optimization-and-interview-preparation/lessons.md)

## Three-pass study method

For each lesson, read in three passes:

1. **Build the model:** identify rows, keys, relationships, and transaction boundaries.
2. **Trace the behavior:** follow filtering, joins, aggregation, locking, or index use through the database.
3. **Verify and measure:** test edge rows, inspect an execution plan, and explain the cost.

Complete the practice questions before viewing reference answers. Afterward, write the query and explain both the result and the database work.

## Suggested study loop

1. Learn relational modeling and transaction behavior before tuning queries.
2. Practice writing queries on small example datasets and inspect edge cases.
3. Use execution plans to connect SQL constructs to indexes and database work.
4. Revisit interview patterns and explain correctness as well as performance.

