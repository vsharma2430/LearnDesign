# SQL Filtering and Aggregation: Practice Questions and Answers

Answer from first principles: state assumptions, row grain, SQL semantics, and edge cases. Use small examples to verify behavior.

## 1) When should HAVING be used?

**Answer:**

When filtering depends on an aggregate or grouped value.

## 2) What does COUNT(*) count?

**Answer:**

Every result row.

## 3) What does COUNT(column) count?

**Answer:**

Non-NULL values in that column.

## 4) How does SQL treat NULL in aggregates?

**Answer:**

Most aggregates ignore NULL values; SUM/AVG behavior should be defined for all-NULL inputs.

## 5) Why use WHERE instead of HAVING for source filters?

**Answer:**

WHERE reduces rows before grouping and is more efficient and clear.

## 6) What can inflate a grouped SUM?

**Answer:**

Joining fact tables or one-to-many dimensions before aggregation.

## 7) How do ROLLUP and CUBE differ?

**Answer:**

ROLLUP creates hierarchical subtotals; CUBE creates every grouping combination.

## 8) How can you test aggregate correctness?

**Answer:**

Check total row grain, NULL behavior, join multiplicity, and manual totals on a small fixture.
