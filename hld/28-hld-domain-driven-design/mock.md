# Domain-Driven Design: Real-World Interview Q&A

## Scenario: Model an e-commerce order domain

**Interviewer:** How would you model orders, payment, inventory, and fulfillment?

**Candidate:** I would first clarify language with the product domain. “Order” may have a checkout lifecycle, while payment and fulfillment have their own state machines. An Order aggregate can enforce local invariants such as valid line items and permitted status changes. Money is a value object; order ID and customer ID are entity identities. Inventory reservation and payment authorization cross bounded contexts and should not be modeled as fields that one aggregate can atomically mutate.

The order context emits meaningful events such as `OrderPlaced`. Payment and inventory translate that contract into their own models; an anti-corruption layer protects the order context from provider-specific states. A saga coordinates the workflow and compensates on failure. I would avoid one giant aggregate and define idempotency, event versioning, and observability.

## Scenario: Partner API uses a confusing status model

**Interviewer:** A shipping provider returns statuses that do not match your internal fulfillment states.

**Candidate:** Put a translation adapter at the context boundary. Map partner statuses and edge cases to our domain language and preserve the original code for diagnostics. Do not let provider-specific values spread across business logic. Version and test the mapping, and define behavior for unknown future statuses.

## Scenario: Is event sourcing needed?

**Interviewer:** The business wants a history of all customer account changes.

**Candidate:** An audit log or append-only change history may satisfy the requirement without event sourcing the entire domain. Event sourcing is justified when the event stream is the source of truth and replay/projections provide meaningful value. It brings event schema evolution, projection rebuilding, retention, privacy deletion, and operational complexity. I would separate compliance audit requirements from the persistence architecture decision.
