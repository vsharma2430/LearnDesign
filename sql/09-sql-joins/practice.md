# SQL Joins: Practice Questions and Answers

Answer from first principles: state assumptions, row grain, SQL semantics, and edge cases. Use small examples to verify behavior.

## 1) What rows does an inner join return?

**Answer:**

Only pairs satisfying the join predicate.

## 2) What rows does a left join preserve?

**Answer:**

Every left row, with NULL right fields if no match exists.

## 3) When can a WHERE predicate turn a left join into an inner join?

**Answer:**

A predicate requiring a non-NULL value from the right side excludes unmatched left rows.

## 4) What is a full outer join?

**Answer:**

It preserves unmatched rows from both sides.

## 5) What is a self join?

**Answer:**

A table joined to itself through separate aliases.

## 6) Why can joins duplicate rows?

**Answer:**

A join key is not unique on one side or multiple matches satisfy the predicate.

## 7) What is a cross join used for?

**Answer:**

Producing every intentional combination of two row sets.

## 8) How should join correctness be validated?

**Answer:**

Compare expected row grain, key uniqueness, unmatched counts, and totals before/after.
