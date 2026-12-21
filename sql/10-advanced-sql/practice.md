# Advanced SQL: Practice Questions and Answers

Answer from first principles: state assumptions, row grain, SQL semantics, and edge cases. Use small examples to verify behavior.

## 1) When is EXISTS better than IN?

**Answer:**

When testing for at least one matching row and NULL or repeated membership is not the model.

## 2) What is a correlated subquery?

**Answer:**

A subquery that references a column from its outer query.

## 3) Do CTEs always materialize?

**Answer:**

No; behavior differs by engine and optimizer.

## 4) What does a window function preserve?

**Answer:**

One output row per input row rather than collapsing a group.

## 5) Compare ROW_NUMBER, RANK, and DENSE_RANK.

**Answer:**

ROW_NUMBER breaks ties, RANK gaps on ties, and DENSE_RANK does not gap.

## 6) What does a CASE return?

**Answer:**

The expression for the first matching condition.

## 7) What is a recursive CTE?

**Answer:**

A CTE that repeatedly expands a seed with a recursive term.

## 8) Compare views and materialized views.

**Answer:**

Views query-time-definine definitions; materialized views store snapshots requiring refresh.
