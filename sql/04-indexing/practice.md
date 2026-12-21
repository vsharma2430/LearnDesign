# Indexing: Practice Questions and Answers

Answer from first principles: state assumptions, row grain, SQL semantics, and edge cases. Use small examples to verify behavior.

## 1) Why are indexes used?

**Answer:**

They accelerate predicate lookup and ordered access while enforcing or supporting uniqueness.

## 2) Compare clustered and non-clustered indexes.

**Answer:**

A clustered structure determines table row order in engines that support it; secondary indexes store keys and references.

## 3) Why does composite column order matter?

**Answer:**

A B-tree can use a key prefix, so leading-column predicates determine whether later columns are useful.

## 4) What makes an index covering?

**Answer:**

The index contains every column needed by the query, avoiding table fetches.

## 5) Compare B-tree and hash indexes.

**Answer:**

B-trees support equality and ranges; hash structures primarily support equality.

## 6) Why can too many indexes be harmful?

**Answer:**

They consume storage/cache and increase insert, update, and delete work.

## 7) What is index selectivity?

**Answer:**

The fraction of rows that a predicate or index key is expected to match.

## 8) When might an index be ignored?

**Answer:**

When the predicate is non-sargable, selectivity is poor, casts prevent matching, or statistics are stale.
