# Microservices Patterns: Real-World Interview Q&A

## Scenario: Decompose a legacy booking platform

**Interviewer:** The booking application has tightly coupled code and a shared database. How would you migrate it to services?

**Candidate:** Start by identifying business capabilities and transaction boundaries—search, booking, payment, notification may be candidates, but only after mapping invariants. Introduce a stable gateway/routing boundary and extract one capability using the Strangler Fig pattern. Give the new service ownership of its data and publish versioned events through an outbox.

Avoid allowing both old and new services to update the same tables indefinitely. During transition, use a well-defined source of truth, backfill, compare reads, and define cutover/rollback. Add tracing, service-level SLOs, contract tests, and operational ownership before multiplying services. A modular monolith may remain the better target if independent deployment is not required.

## Scenario: Cascading failures across services

**Interviewer:** A recommendation service slows down and causes checkout requests to time out.

**Candidate:** Recommendations are likely optional to checkout, so isolate them with a bulkhead and short deadline; use cached or omitted recommendations under degradation. A circuit breaker can stop repeated failing calls. Checkout must not wait on a noncritical dependency. Add per-dependency latency/error metrics and trace the critical path. Ensure the fallback is explicit and not used for inventory/payment decisions.

## Scenario: Choose between service mesh and library-based clients

**Interviewer:** The team wants a mesh for retries, encryption, and telemetry.

**Candidate:** I would inventory the actual problems and platform capability. A mesh can standardize service identity, mTLS, routing, and metrics, but introduces control-plane operations and can make failure behavior less visible. A library may be simpler for a small fleet but duplicates policy and can drift across languages. Pilot a limited service group, test outage and upgrade behavior, and compare operational burden before broad adoption.
