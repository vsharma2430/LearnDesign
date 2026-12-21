# Domain-Driven Design

Domain-Driven Design (DDD) aligns software models and team boundaries with the business domain. It is most valuable when rules are complex and language ambiguity causes defects; it is usually excessive for straightforward data-entry applications.

## 1. Domain language and bounded contexts

Build a shared, precise language with domain experts. A term such as “account” may mean different things in billing and identity; forcing one universal model creates accidental coupling. A bounded context defines where a model and its language are valid. Context maps document relationships such as customer-supplier, conformist, or anti-corruption layer, and help teams plan integration contracts.

Microservice boundaries can align with bounded contexts, but the concepts are not identical: a context is a modeling boundary, while a service is a deployment decision. A modular monolith can preserve contexts without network calls.

## 2. Entities, value objects, and aggregates

Entities have identity that persists through changes; value objects are immutable and defined by their values (for example, a currency amount with currency). Aggregates group objects that must preserve invariants together. An aggregate root controls changes and is the transactional entry point. Keep aggregates small: invariants across aggregates usually require eventual coordination, not one giant transaction.

Repositories provide a domain-oriented way to load and persist aggregates, while application services orchestrate use cases. Domain services encapsulate business operations that do not naturally belong to one entity/value object. Avoid turning every database table into an aggregate; choose boundaries from invariants and update patterns.

## 3. Domain events and anti-corruption layers

Domain events record meaningful facts that have occurred, named in past tense. They can notify other contexts, but event contracts need ownership, versioning, idempotent consumers, and privacy review. An anti-corruption layer translates a foreign model into the local domain so external terminology and constraints do not leak through the codebase.

```mermaid
flowchart LR
    subgraph Billing Context
        B[Billing model]
    end
    subgraph Identity Context
        I[Identity model]
    end
    B -->|external contract| ACL[Translation / anti-corruption layer]
    ACL --> I
```

| Concept | Meaning | Example decision |
|---|---|---|
| Entity | Identity across state changes | Order identified by order ID |
| Value object | Value equality, often immutable | Money = amount + currency |
| Aggregate | Boundary for invariant enforcement | Order root controls line-item changes |
| Bounded context | Scope of a consistent model/language | Billing account differs from login account |
| Domain event | Business fact that has occurred | `OrderPaid` |
| Anti-corruption layer | Translation at context boundary | Map partner status into internal fulfillment state |

Use events for meaningful business changes, not every internal setter. Define whether a rule is local to an aggregate or requires a workflow across contexts. See [practice.md](./practice.md) and [mock.md](./mock.md).
