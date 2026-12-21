# Microservices Patterns: Practice Questions and Answers

## 1. What belongs in an API gateway?

**Answer:** Shared ingress concerns such as routing, authentication enforcement, rate limiting, and protocol translation. Domain workflows should remain in services; otherwise the gateway becomes a centralized business-logic bottleneck.

## 2. BFF versus gateway?

**Answer:** A gateway offers common routing/policy across clients. A BFF tailors aggregation and response shape to a particular client experience. Multiple BFFs can duplicate logic and require separate lifecycle ownership.

## 3. Why is database-per-service useful?

**Answer:** It gives a service ownership of its schema and enables independent evolution. It also removes direct cross-service SQL joins and makes workflows, analytics, and cross-service transactions more difficult.

## 4. Sidecar versus service mesh?

**Answer:** A sidecar is a per-service helper/proxy sharing lifecycle or network context. A service mesh is a broader control/data-plane system that manages identity, policy, routing, and telemetry across services, often implemented through sidecars or node proxies.

## 5. How does a circuit breaker differ from a timeout?

**Answer:** A timeout bounds one call’s wait. A circuit breaker stops repeated calls after a failure pattern, protecting resources and allowing controlled recovery probes. Both need tuning and observability.

## 6. What does the Strangler Fig pattern require?

**Answer:** A stable routing boundary, incremental capability migration, compatibility between old/new paths, data reconciliation, rollback, and a plan to remove the legacy implementation. Dual writes without reconciliation are unsafe.

## 7. How do you manage distributed configuration?

**Answer:** Version, validate, audit, access-control, and safely roll out configuration. Support rollback and avoid exposing secrets in ordinary config stores/logs.

## 8. How would you test service contracts?

**Answer:** Unit tests for local behavior, contract tests for request/response/event compatibility, integration tests for infrastructure interactions, and limited end-to-end tests for critical flows. Include duplicate messages and dependency failure.
