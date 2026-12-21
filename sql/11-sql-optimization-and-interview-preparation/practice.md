# SQL Optimization and Interview Preparation: Practice Questions and Answers

Answer from first principles: state assumptions, row grain, SQL semantics, and edge cases. Use small examples to verify behavior.

## 1) How do you optimize SQL systematically?

**Answer:**

Baseline, capture plan/resource behavior, identify the bottleneck, change one coherent factor, and remeasure.

## 2) What is a second-highest salary solution?

**Answer:**

Use ranking or exclusion; explicitly decide how duplicate salaries affect rank.

## 3) How do you solve consecutive-record problems?

**Answer:**

Use LAG or row-number differences to identify sequence groups.

## 4) How do running totals work?

**Answer:**

A cumulative window sums in partition and explicit order/frame.

## 5) What are gaps and islands?

**Answer:**

Patterns that group continuous ranges and identify missing ranges.

## 6) How do duplicate detection queries work?

**Answer:**

GROUP BY by business key and HAVING COUNT(*) > 1.

## 7) What should an SQL interview answer include?

**Answer:**

Assumptions, row grain, edge cases, query, validation, and performance.

## 8) How do stable Top-N ties work?

**Answer:**

Add a deterministic tie-break key to the ranking and ordering.
