# Distributed Transactions

## Chapter orientation

> **The design question:** When a business operation spans independent databases, what does partial progress mean and how is it recovered?

A local transaction can roll back its own work; a cross-service workflow usually cannot erase every effect that already happened. Model the workflow as durable steps with retries, explicit state, and compensations that restore business intent where possible.

### Chapter map

1. **Two-phase and three-phase commit** — Compare atomic coordination with blocking and timing assumptions.
2. **Sagas and compensating actions** — Recover a multi-step workflow through forward progress or compensation.
3. **ACID and BASE** — Apply transactional guarantees locally and convergence across services.

A transaction spanning services crosses independent data stores and failure domains. No design eliminates partial failure; the goal is to define what is durable, how participants recover, and how business invariants are preserved.

## 1. Two-phase and three-phase commit

Two-phase commit (2PC) has a coordinator ask participants to prepare, then commit or abort. Prepared participants promise they can commit and retain resources until the decision arrives. If the coordinator fails at the wrong time, participants may block while awaiting a durable decision. 2PC is appropriate where participants support the protocol and blocking/latency are acceptable.

Three-phase commit (3PC) adds a pre-commit phase to reduce blocking under certain timing and failure assumptions. It is not a general cure for partitions: asynchronous networks can violate the assumptions that make its states safe. Production systems more commonly use consensus-backed transaction coordinators or avoid cross-service atomic commit.

## 2. Sagas and compensating actions

A saga decomposes a business transaction into local committed steps. If a later step fails, compensating actions attempt to semantically undo earlier effects (refund payment, release reservation). Compensation is not necessarily a literal rollback: emails cannot be unsent, and a refund is a new transaction.

Orchestration centralizes workflow state and decisions; choreography uses events and decentralized reactions. Orchestration is easier to inspect for long workflows, while choreography reduces central coordination but can obscure end-to-end flow. Both require idempotent handlers, durable state, retries, timeouts, dead-letter/recovery procedures, and visibility into stuck workflows.

```mermaid
sequenceDiagram
    participant O as Order workflow
    participant I as Inventory
    participant P as Payment
    O->>I: Reserve items
    I-->>O: Reservation confirmed
    O->>P: Authorize payment
    alt Payment succeeds
        P-->>O: Authorized
        O->>I: Confirm reservation
    else Payment fails
        P-->>O: Failure
        O->>I: Release reservation (compensate)
    end
```

## 3. ACID and BASE

ACID describes transactional properties; BASE (Basically Available, Soft state, Eventual consistency) is a broad description of systems that favor availability and convergence rather than immediate global consistency. They are not mutually exclusive database brands: a system can use ACID transactions inside a service and eventual consistency between services.

| Pattern | Atomicity boundary | Failure behavior | Best fit / trade-off |
|---|---|---|---|
| Local ACID transaction | One database/resource | All-or-nothing within boundary | Strong local invariants |
| 2PC | Multiple enlisted participants | May block awaiting decision | Cross-resource atomicity with coordination cost |
| 3PC | Multiple participants | Better progress under specific assumptions | Timing assumptions limit partition safety |
| Saga | Sequence of local commits | Retry/compensate partial progress | Long business workflows; compensation is imperfect |

Use an outbox to atomically record local state and an event-to-publish, preventing a database/message-broker dual-write gap. Define terminal, retryable, and manual-intervention states. See [practice.md](./practice.md) and [mock.md](./mock.md).

## Worked example: An order reserves stock before payment is declined

The inventory service commits a reservation, then the payment service declines authorization. A saga can issue a release-reservation command and record the compensation outcome. This is not a rollback of the original transaction; it is a new domain action that can fail and must be retried or escalated.

| Approach | Atomicity story | Plain-language cost |
|---|---|---|
| Two-phase commit | Participants prepare and await one decision. | Can hold resources while coordination is unavailable. |
| Saga | Each local step commits; later steps retry or compensate. | Intermediate states are visible and compensation is imperfect. |

---

## Chapter check

Before moving on, answer these questions without relying on the wording of the lesson:

1. Why is a refund a compensation rather than a rollback of a payment?
2. What failure can leave a 2PC participant waiting?
3. What state and monitoring help operators find a stuck saga?

For each workflow step, say what has committed, what can be retried, and what compensates it. Use [practice exercises](./practice.md) and [interview scenarios](./mock.md) to walk a failure.
