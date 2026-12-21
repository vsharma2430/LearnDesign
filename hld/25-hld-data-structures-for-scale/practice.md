# Data Structures for Scale: Practice Questions and Answers

## 1. How does geohash proximity search work, and what is its boundary trap?

**Answer:** Encode coordinates into a cell string; shared prefixes identify nearby coarse cells. Nearby points can lie on opposite cell edges, so query adjacent cells and calculate exact distance to filter candidates.

## 2. Quadtree or R-tree for spatial queries?

**Answer:** Quadtrees recursively subdivide a bounded 2D space and adapt to point density. R-trees index bounding rectangles and suit range/intersection queries over spatial objects. Benchmark update/query patterns and skew.

## 3. What does a skip list provide?

**Answer:** An ordered data structure with expected logarithmic search and update using randomized forward-pointer levels. It may be simpler for concurrent ordered sets but does not guarantee balanced-tree worst-case bounds.

## 4. What is a Merkle tree used for?

**Answer:** Compare hashes of subtrees to efficiently locate divergent data ranges, useful for replica anti-entropy and integrity checks. It is not a general-purpose query index.

## 5. What does HyperLogLog estimate?

**Answer:** Approximate distinct cardinality with compact, mergeable state. It cannot enumerate members and has statistical error, so it is inappropriate when exact counts are required.

## 6. How does Count-Min Sketch behave on collisions?

**Answer:** Hash collisions can increase an item’s estimated count, so standard estimates overcount rather than undercount. Use it for approximate heavy-hitter detection and confirm important decisions against exact data.

## 7. What should you define before deploying an approximate structure?

**Answer:** Error bounds, update and merge semantics, aging/reset strategy, memory limits, and whether an approximate answer can affect billing, ranking, or enforcement.
