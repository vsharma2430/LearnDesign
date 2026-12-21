# Content Delivery and Media: Real-World Interview Q&A

## Scenario: Design a private video delivery platform

**Interviewer:** Creators upload videos; authorized subscribers stream globally on mobile and web. What is your design?

**Candidate:** Uploads go to object storage through short-lived scoped upload credentials, with metadata recorded in an application service. An asynchronous pipeline validates the file, extracts metadata, transcodes an adaptive bitrate ladder, and publishes manifests and segments to origin storage. A CDN serves immutable, versioned segments. The application authorizes playback and issues a signed cookie or scoped token for the manifest/segment path.

I would clarify concurrency, target devices, regions, video duration, startup/rebuffer goals, and content protection requirements. The pipeline is idempotent and reports processing state. Failed transcodes can retry or move to a dead-letter workflow. Original files are retained according to policy; derived renditions can be regenerated. Metrics include upload success, transcode delay, startup time, rebuffering, CDN hit ratio, and egress cost.

**Interviewer:** How can access be revoked before a signed token expires?

**Candidate:** Short expiry limits exposure. For faster revocation, use edge authorization against a policy/version, rotate the signing key with careful blast-radius planning, or issue per-session tokens. Each option adds edge lookups, key-distribution work, or reauthorization complexity.

## Scenario: A new image format breaks older clients

**Interviewer:** You want to use a more efficient format, but some devices cannot decode it.

**Candidate:** Negotiate supported formats from request headers or client capability, include the selected format in the cache key, and provide a compatible fallback. Use `Vary` correctly if the CDN keys on headers, or normalize capability into a controlled query/path. Roll out gradually and monitor decode failures and byte reduction by client cohort.

## Scenario: A popular live event overloads the origin

**Interviewer:** Thousands of viewers request the same new segments simultaneously.

**Candidate:** Pre-position manifests and predictable segments where possible, use CDN shielding/origin coalescing, and ensure segments are immutable so cache reuse is safe. Scale the origin for cold misses and protect it with concurrency limits. A multi-CDN strategy may improve resilience but complicates token validity and telemetry. I would watch segment error rate, origin miss traffic, and regional cache hit ratio.
