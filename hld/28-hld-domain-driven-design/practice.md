# Domain-Driven Design: Practice Questions and Answers

## 1. What is a bounded context?

**Answer:** A boundary within which a domain model and language have a consistent meaning. Different contexts may model the same real-world concept differently, such as a customer in billing versus identity.

## 2. Are bounded contexts the same as microservices?

**Answer:** No. Bounded contexts are modeling boundaries; services are deployment units. One context may span modules or be deployed with others, and a service should not be created solely because a diagram has a context box.

## 3. Entity versus value object?

**Answer:** An entity is distinguished by persistent identity despite changing attributes. A value object is defined by its values and is often immutable, such as money amount plus currency.

## 4. Why keep aggregates small?

**Answer:** Aggregates enforce invariants within a transaction boundary. Large aggregates cause contention and make unrelated changes serialize. Invariants across aggregates usually need workflow/event coordination.

## 5. What is an anti-corruption layer?

**Answer:** A translation boundary that maps an external model into the local domain so foreign terminology and assumptions do not leak into internal code.

## 6. What makes a domain event different from a technical event?

**Answer:** A domain event represents a meaningful business fact that occurred, such as `PaymentAuthorized`; a technical event may report internal mechanics such as cache refresh. Domain events need stable business semantics and versioned contracts.

## 7. What is a context map for?

**Answer:** It documents relationships and integration expectations between bounded contexts, including who owns a contract and where translation or collaboration is required.
