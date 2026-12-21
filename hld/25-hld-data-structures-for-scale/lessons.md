# Data Structures for Scale

Large-scale data structures trade exact answers, update cost, memory, and query speed. Select them from a clear query contract: exact or approximate, update frequency, mergeability, and acceptable error.

## 1. Spatial indexing: geohash, quadtrees, and R-trees

Geohash encodes latitude/longitude into a hierarchical string: longer prefixes represent smaller cells. Prefixes support coarse spatial grouping, but nearby points can fall on opposite cell boundaries; search neighboring cells and apply exact distance filtering. Precision determines cell size and should match the query radius.

Quadtrees recursively split a 2D region into four quadrants when a node exceeds a threshold. They adapt to density but may become deep in hotspots and require rebalancing or max-depth controls. R-trees index bounding rectangles and are effective for range/intersection queries over spatial objects, though update and split behavior can impact performance.

## 2. Ordered and integrity structures

Skip lists use layered forward pointers to provide expected logarithmic search/insert while being simpler to maintain than a balanced tree in some concurrent settings. Randomization gives expected, not strict worst-case, bounds. Merkle trees hash leaves and combine hashes up the tree; comparing subtree hashes identifies divergent ranges efficiently for anti-entropy and integrity checks.

## 3. Streaming sketches

HyperLogLog estimates distinct counts using compact registers and supports mergeable aggregation, with probabilistic relative error. It cannot list the unique members. Count-Min Sketch estimates item frequencies using multiple hash tables; collisions can overestimate counts but not underestimate them under standard assumptions. It is useful for heavy hitters, not exact billing or enforcement without a second verification path.

```mermaid
flowchart TD
    Q[Question] --> E{Exact membership/order needed?}
    E -->|spatial range| S[Geohash / Quadtree / R-tree]
    E -->|ordered updates| K[Skip list or tree]
    E -->|replica divergence| M[Merkle tree]
    E -->|approximate distinct count| H[HyperLogLog]
    E -->|approximate frequency| C[Count-Min Sketch]
```

| Structure | Answers well | Exactness / cost |
|---|---|---|
| Geohash | Coarse geo bucketing | Boundary false negatives unless neighboring cells checked |
| Quadtree | Adaptive 2D region subdivision | Density/depth affect shape and traversal |
| R-tree | Bounding-box intersection/range | Balancing and update cost |
| Skip list | Ordered lookup and updates | Expected logarithmic time; randomized structure |
| Merkle tree | Detect differing data ranges | Hash maintenance; not an index for arbitrary queries |
| HyperLogLog | Approximate cardinality | Compact, mergeable, no element enumeration |
| Count-Min Sketch | Approximate frequency | Overestimates from collisions |

For any approximate structure, document error bounds, merge behavior, reset/aging strategy, and whether decisions require exact confirmation. See [practice.md](./practice.md) and [mock.md](./mock.md).
