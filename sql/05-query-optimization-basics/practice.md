# Query Optimization Basics: Practice Questions and Answers

Answer from first principles: state assumptions, row grain, SQL semantics, and edge cases. Use small examples to verify behavior.

## 1) Why is SQL declarative?

**Answer:**

It describes requested results; the database chooses physical operators and access paths.

## 2) How should execution plans be read?

**Answer:**

Read child-to-parent, compare estimated and actual rows, and locate scans, joins, sorts, spills, and waits.

## 3) Why can a predicate prevent index use?

**Answer:**

Functions, conversions, leading wildcards, or data-type mismatches can make the indexed value unavailable to the scan.

## 4) What is sargability?

**Answer:**

A predicate is usable by an index scan when the engine can narrow index keys directly.

## 5) Compare nested-loop and hash joins.

**Answer:**

Nested loops are efficient for selective probes; hash joins build and probe a relation and may need memory.

## 6) How do you validate an optimization?

**Answer:**

Compare latency, throughput, I/O, lock/wait time, and plans on representative data and cache state.

## 7) What is a sort spill?

**Answer:**

A sort cannot stay in memory and temporarily uses storage, increasing cost.

## 8) When should deep offsets be avoided?

**Answer:**

Cursor/keyset pagination avoids scanning skipped pages and remains stable under inserts/deletes.
