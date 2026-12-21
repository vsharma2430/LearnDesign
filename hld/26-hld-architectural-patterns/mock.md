# Architectural Patterns: Real-World Interview Q&A

## Scenario: A growing SaaS product is becoming difficult to deploy

**Interviewer:** The application is a monolith owned by several teams. Deployments are risky and one feature has unusual scale. Do you migrate everything to microservices?

**Candidate:** Not immediately. I would map domain boundaries, deployment bottlenecks, team ownership, and the one workload with distinct scaling needs. First strengthen module boundaries and test seams in a modular monolith. If the high-scale feature is cohesive and has a clear data contract, extract only that capability behind an API/event boundary. This limits migration risk while testing whether independent deployment produces value.

The migration needs observability, backward-compatible contracts, ownership of data, and rollback. Shared database access by old and new implementations is temporary and should have a removal plan. I would compare deployment lead time, incident blast radius, scaling cost, and operational load before expanding the split.

## Scenario: Design an image transformation pipeline

**Interviewer:** Users upload originals, and the product generates multiple sizes and formats.

**Candidate:** This is a good pipe-and-filter/event-driven workflow: validate upload, inspect metadata, generate variants, persist objects, then publish completion. Each stage is idempotent using source version plus transformation parameters. A durable queue absorbs bursts; retries and dead-letter handling isolate malformed files. The pipeline can use serverless functions for short, bursty transforms, but large videos or CPU-heavy work may need worker pools with explicit resource control.

I would preserve originals, version derived output, and track progress in a workflow record. Measure queue age, transform cost, failure rate, and storage growth.

## Scenario: Reduce fault blast radius for enterprise tenants

**Interviewer:** A failure in a shared service affects every tenant.

**Candidate:** Consider cell-based architecture: assign tenants to bounded cells containing application and data capacity, with shared global control-plane services kept out of the hot path. Cell placement and migration need automation. A cell failure affects a subset rather than all tenants, but global operations and cross-cell queries become more complex. I would compare that benefit to a simpler modular/replicated deployment and adopt cells if observed blast radius and tenant scale justify them.
