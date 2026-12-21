# Search Systems: Real-World Interview Q&A

## Scenario: Build search for a multi-million-item marketplace

**Interviewer:** Buyers need keyword search, typo tolerance, autocomplete, filters, and sorted results. How do you design it?

**Candidate:** The catalog database remains authoritative. Changes flow through an outbox or change stream into an indexing pipeline that builds documents containing searchable text, filterable attributes, and ranking signals. The search API applies authorization and tenant/region filters, executes lexical retrieval and facets, then returns paginated results with a stable sort key.

I would start with exact matching and a tuned analyzer, add BM25-style relevance and synonyms based on evaluation, then apply fuzzy matching when exact results are poor. Autocomplete can use a separate prefix/suggestion index. Facets are limited to useful fields to control cardinality. Search results may be stale, so the interface can show current price/availability from a fresher source or revalidate before checkout.

Metrics include indexing lag, zero-result rate, p95/p99 query latency, shard skew, facet cost, and relevance judged on a query set. Reindexing should be versioned and switch aliases atomically after validation.

## Scenario: Analyzer rollout unexpectedly drops results

**Interviewer:** A new stemming configuration reduces the number of results for important queries.

**Candidate:** I would compare tokenization at index and query time and check whether analyzer changes were applied consistently. Build a new index version, run a fixed query evaluation set and shadow traffic, inspect zero-result and relevance changes, and only then switch the alias. Keep the prior index available for rollback. Do not repair by blindly expanding synonyms without checking false positives.

## Scenario: Search indexing falls behind

**Interviewer:** The database is healthy, but new listings take 20 minutes to appear.

**Candidate:** I would inspect outbox age, consumer lag, retry rate, poison documents, and indexing throughput. A few repeated failures can block a partition; isolate bad records with retry limits and a dead-letter workflow. Scale workers only if the search cluster can absorb writes. Prioritize user-visible updates and make freshness visible where appropriate, while retaining replay from the source of truth.
