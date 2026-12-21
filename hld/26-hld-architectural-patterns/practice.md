# Architectural Patterns: Practice Questions and Answers

## 1. When choose a modular monolith over microservices?

**Answer:** When one team or product can ship together and independent scaling/deployment is not yet a strong need. A modular monolith keeps domain boundaries explicit while preserving simple calls and local transactions. Split only when operational or organizational evidence justifies network boundaries.

## 2. Is CQRS the same as event sourcing?

**Answer:** No. CQRS separates command and query models; it can use a relational database and ordinary transactions. Event sourcing stores events as the source of truth and builds projections from them. They can be used together, but each adds distinct complexity.

## 3. What is the main cost of event-driven architecture?

**Answer:** Eventual consistency, duplicate delivery, schema evolution, replay management, and harder end-to-end debugging. Durable events, idempotent consumers, versioned schemas, and observability are essential.

## 4. Explain hexagonal architecture.

**Answer:** The domain core defines ports for required capabilities; adapters implement those ports for databases, APIs, or messaging. This isolates business logic from frameworks and makes testing easier, but can introduce unnecessary abstractions if the domain is simple.

## 5. When does serverless fit poorly?

**Answer:** For long-running, latency-sensitive work with strict runtime constraints, predictable high utilization where always-on capacity is cheaper, or workloads requiring deep control of the execution environment. Cold starts and provider-specific integrations also matter.

## 6. What do cells provide?

**Answer:** They partition customers/traffic into isolated units so an incident or overload has a bounded blast radius. They require placement, capacity balancing, and careful cross-cell operations.

## 7. What is the purpose of the Twelve-Factor App principles?

**Answer:** Improve portability and reliable deployment through practices such as externalized configuration, disposable processes, attached backing services, and logs as event streams. They are operational guidelines, not a complete architecture or security framework.

## 8. When is a pipe-and-filter design useful?

**Answer:** When data passes through independent transformation stages, as in ETL or media processing. Define message schema, ordering, backpressure, retries, and poison-record handling at each stage.
