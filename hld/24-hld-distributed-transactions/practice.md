# Distributed Transactions: Practice Questions and Answers

## 1. How does 2PC work?

**Answer:** A coordinator asks participants to prepare, then durably records and broadcasts commit or abort. Prepared participants retain resources while waiting. Coordinator failure can block participants until the outcome is recovered.

## 2. Why does 3PC not solve all network partitions?

**Answer:** Its progress/safety properties rely on timing and failure assumptions. In a fully asynchronous network, delayed messages can be indistinguishable from failures, so adding a phase does not remove partition ambiguity.

## 3. What is a saga?

**Answer:** A sequence of local transactions with compensating actions if a later step fails. It provides workflow recovery, not atomic rollback; a compensation may be another business event such as refunding a payment.

## 4. Orchestration versus choreography?

**Answer:** Orchestration uses a central workflow coordinator with explicit state and decisions, improving visibility but creating a component to operate. Choreography lets services react to events, reducing central control but making end-to-end state harder to inspect.

## 5. How does an outbox help?

**Answer:** It writes business state and an event-to-publish in the same local transaction. A relay publishes later, avoiding the dual-write failure where the database commits but broker publish fails (or vice versa).

## 6. Are ACID and BASE mutually exclusive?

**Answer:** No. A service can use ACID transactions within its database and eventual consistency across service boundaries. BASE describes availability/convergence tendencies, not a mandatory database choice.
