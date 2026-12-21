# System Design Interview Preparation: Real-World Mock Q&A

## Scenario: Design a URL shortener

**Interviewer:** Design a service that creates short links and redirects users globally.

**Candidate:** I would clarify custom aliases, expiry, analytics, abuse controls, and read/write scale. The write API validates and rate-limits requests, allocates a unique short code, and stores the mapping with owner/expiry metadata. The redirect path checks a cache, then the mapping store; misses or expired links return a defined not-found result. Hot links can be replicated/cached, with invalidation on disable/delete.

Analytics are asynchronous so redirects remain fast. I would choose a code-generation approach that avoids collisions at expected write scale and consider enumeration/abuse. Partition by code hash if storage grows, and use a CDN/cache only where redirect policy permits. Metrics include redirect latency, miss rate, hot keys, abuse, and analytics lag.

**Interviewer:** How do you guarantee unique codes across regions?

**Candidate:** Options include a centralized allocator, preallocated ranges, or a sufficiently large random space with collision checks. I would select based on write volume and availability needs; uniqueness is enforced in storage, and retry on collision remains safe.

## Scenario: Design a notification service

**Interviewer:** Notifications go to push, email, and SMS with spikes and provider failures.

**Candidate:** Persist a notification request and outbox event, then enqueue by priority/channel. Separate worker pools respect provider quotas. Use idempotency, bounded backoff, dead-letter recovery, and delivery status records. Critical transactional notifications have different latency/retry policies from bulk campaigns. User preferences and templates are versioned/cached; provider success is distinct from device delivery/read. Monitor queue age, provider errors, and end-to-end delivery.

## Scenario: Design a social feed

**Interviewer:** Users follow many accounts, and some creators have millions of followers.

**Candidate:** I would choose hybrid fan-out: push-on-write for ordinary accounts and pull-on-read or bounded fan-out for celebrity accounts. Store feed items in a partitioned timeline store and cache hot pages. Ranking and enrichment can be asynchronous. Deduplicate and paginate by stable cursor. I would clarify freshness, ranking, privacy, and deletion guarantees. Hot fan-out keys, queue lag, and feed freshness determine when to change strategy.
