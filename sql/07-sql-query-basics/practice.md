# SQL Query Basics: Practice Questions and Answers

Answer from first principles: state assumptions, row grain, SQL semantics, and edge cases. Use small examples to verify behavior.

## 1) What does SELECT define?

**Answer:**

Returned expressions and their result names.

## 2) Why is WHERE before GROUP BY?

**Answer:**

It filters source rows before grouping and aggregation.

## 3) How does LIMIT interact with ordering?

**Answer:**

It restricts rows after sorting; deterministic tie-breaking is required.

## 4) What does DISTINCT remove?

**Answer:**

Duplicate complete result rows, not duplicate values in an under-specified join.

## 5) What is a SQL alias?

**Answer:**

A temporary name for an expression or table within clause-specific visibility.

## 6) What is SQL execution order?

**Answer:**

Logically FROM/JOIN, WHERE, GROUP BY, HAVING, SELECT, DISTINCT, ORDER BY, LIMIT, with dialect differences.

## 7) Why should SELECT * be avoided in APIs?

**Answer:**

It exposes schema drift and transfers unnecessary columns.

## 8) How does ORDER BY differ from physical row order?

**Answer:**

No result order is guaranteed without ORDER BY.
