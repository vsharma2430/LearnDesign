# Distributed Transactions: Real-World Interview Q&A

## Scenario: Design an order flow across inventory and payment services

**Interviewer:** A customer places an order. Inventory and payment are separate services; how do you avoid inconsistent outcomes?

**Candidate:** I would model the order as a durable workflow with states such as pending, inventory reserved, payment authorized, confirmed, or compensation required. The order service commits its local state and an outbox event atomically. An orchestrator requests an inventory reservation, then payment authorization. Each command has an idempotency key and each service records deduplication state.

If payment fails, release inventory; if inventory confirmation fails after authorization, void/refund payment. These are compensating actions, not rollback. Retries are bounded and operations are observable. The customer receives an accepted/pending response where the workflow is asynchronous, and support tools can inspect stuck states.

**Interviewer:** Why not use 2PC across all three databases?

**Candidate:** It requires participants to support a shared protocol and may hold resources while waiting. The services span operational and provider boundaries, and payment providers do not usually participate in our database transaction. A saga matches the long-running business process better, with explicit compensation and eventual completion.

## Scenario: Message published twice

**Interviewer:** The outbox relay crashes after publishing but before marking the record complete.

**Candidate:** It will publish again after restart. Consumers must be idempotent using event IDs and an inbox/deduplication record. The relay can use leases and checkpoints, but exactly-once side effects across independent systems still require transaction boundaries or idempotency.

## Scenario: A workflow is stuck after compensation

**Interviewer:** A customer was refunded, but the order still shows “paid.”

**Candidate:** Each transition should be persisted with event IDs and workflow version. I would inspect payment provider response, outbox delivery, consumer lag, and transition logs. Reconciliation can compare authoritative payment state with order state and trigger a repair command. Alert on age in non-terminal states and provide a safe manual intervention path.
