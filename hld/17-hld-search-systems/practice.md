# Search Systems: Practice Questions and Answers

## 1. Why can stemming hurt relevance?

**Answer:** It can reduce related words to the same root when their meanings differ or when the token is a proper name/product term. Analyze domain vocabulary and language-specific behavior, and evaluate against representative queries rather than enabling stemming blindly.

## 2. TF-IDF versus BM25?

**Answer:** Both use term frequency and inverse document frequency. BM25 adds saturation and document-length normalization that often yields more robust ranking. Neither produces a universal relevance probability; tune and evaluate with judged examples.

## 3. How can autocomplete be implemented?

**Answer:** Prefix indexes, edge n-grams, or a dedicated suggestion structure can support incremental matches. Rank by relevance/popularity, cap query work, handle normalization, and protect against high-cardinality or abusive queries.

## 4. When use fuzzy search?

**Answer:** When typos are common and exact matches are insufficient. Apply it conditionally or with a constrained edit distance because fuzzy expansions can be expensive and noisy.

## 5. Why can facets become expensive?

**Answer:** They aggregate matching documents across field values; high cardinality and broad result sets increase memory and computation. Limit facet fields, use appropriate indexed fields, and decide if counts can be approximate.

## 6. Why should a search index be rebuildable?

**Answer:** Indexes can be corrupted, mappings change, or ranking/analyzer logic evolves. The authoritative source plus replayable change log allows reindexing. Monitor lag so rebuilding does not silently serve stale results.
