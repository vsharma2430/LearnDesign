# Search Systems

Search is a retrieval and ranking problem, not merely a database query. Define whether users need exact lookup, full-text relevance, typo tolerance, autocomplete, or faceted exploration; these needs often require different indexes and latency budgets.

## 1. Text analysis and inverted indexes

An analyzer converts text into terms: tokenize, normalize case, optionally remove stop words, stem or lemmatize, and preserve useful positions/offsets. Index-time and query-time analysis must be compatible. Stemming can conflate related words but may damage names or domain terms; stop-word removal can erase meaningful phrases. Language, synonyms, punctuation, and product vocabulary should inform the analyzer.

An inverted index maps each term to documents and often stores frequency and positional data. Search engines build segments and merge them in the background. Indexing is usually asynchronous from the authoritative write path, so search results may be temporarily stale. Use an outbox/change stream and replayable indexing jobs; avoid treating a search index as the only durable copy of transactional data.

## 2. Relevance and fuzzy matching

TF-IDF scores terms using term frequency and inverse document frequency. BM25 is a widely used probabilistic ranking function that also accounts for document length saturation. Scores are not universal probabilities; tune with representative queries, relevance judgments, click signals (carefully), and offline evaluation. Combine textual relevance with business signals only with explicit safeguards against gaming and unfair ranking.

Fuzzy search tolerates edit distance or uses phonetic/synonym expansion. It increases query cost and can return surprising matches, so apply it selectively—often only when exact search yields too few results. Autocomplete can use prefix indexes, edge n-grams, or a dedicated suggestion structure; rank suggestions by quality and popularity, and protect the endpoint from high-cardinality query abuse.

## 3. Facets and search architecture

Facets aggregate matching documents by fields such as brand or category. They require field types and cardinality suited to aggregation; high-cardinality facets can consume substantial memory. The result count, filter semantics, and whether counts are approximate should be clear to clients.

```mermaid
flowchart LR
    W[Database changes] --> O[Outbox / change stream]
    O --> I[Indexing workers]
    I --> X[(Search index)]
    U[User query] --> API[Search API]
    API --> X
    API --> P[Ranking / policy]
    P --> U
```

| Technique | Strength | Trade-off |
|---|---|---|
| Exact term match | Predictable and fast | Misses typos and inflections |
| Stemming/synonyms | Better language recall | Can merge meanings or reduce precision |
| Fuzzy edit distance | Typo tolerance | More work and noisy matches |
| Prefix autocomplete | Fast incremental suggestions | Requires separate tuning and abuse controls |
| Faceted aggregation | Supports guided filtering | Cost rises with cardinality and result breadth |

Monitor indexing lag, query latency percentiles, zero-result rate, click-through with bias awareness, and shard imbalance. Evaluate analyzer changes through side-by-side relevance tests before rollout. See [practice.md](./practice.md) and [mock.md](./mock.md).
