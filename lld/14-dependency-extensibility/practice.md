# Dependency Management and Extensibility — Practice

For each question, focus on what the consumer needs, where the concrete
implementation is chosen, and whether an abstraction earns its cost.

## Injection and construction

### 1. `ReceiptService` constructs an SMTP client internally. Refactor it.

**Answer:** Give the service a narrow message-sending capability through its
constructor, and implement that capability with an SMTP adapter. Construct
both in the application's composition root and pass the adapter to the
service. Tests can pass a fake sender. The service should not know SMTP
configuration or protocol details.

### 2. Which dependencies normally belong in a constructor?

**Answer:** Required collaborators the object needs to be valid and perform
its role. Constructor injection makes these requirements visible and avoids
a partially configured instance.

### 3. Give an example of a plausible setter-injected dependency.

**Answer:** A genuinely optional or deliberately reconfigurable observer may
be set during a documented configuration phase. The object must have defined
behavior before and after the setter. If it is required for normal operation,
constructor injection is clearer.

### 4. A single method needs a temporary collaborator. Must it be stored on the object?

**Answer:** No. Passing the collaborator as a method parameter can better
reflect its limited scope and avoid implying that every operation depends on
it. Choose based on whether it is a stable object-level requirement.

### 5. What is the composition root?

**Answer:** The application boundary where concrete objects are created and
wired together, such as a startup module or `main` method. It keeps
implementation selection out of business operations and makes the runtime
object graph traceable.

## IoC, frameworks, and locators

### 6. Explain the difference between DI and IoC.

**Answer:** DI supplies an object's collaborator from outside. IoC is broader:
a framework or coordinator takes over some control, such as lifecycle or
callbacks. DI is one form of IoC, not a synonym for all of it.

### 7. Compare manual wiring with a DI framework for a small CLI.

**Answer:** Manual wiring is direct and has little setup, so it is often
simpler for a small graph. A framework can help when many registrations,
scopes, or lifecycle rules become repetitive, but it adds configuration and
indirection. Choose based on actual graph complexity, not project fashion.

### 8. Why can a service locator hide design problems?

**Answer:** A class can retrieve dependencies from global or ambient state
without declaring what it needs. Construction and tests become less obvious,
and callers cannot see the true dependency graph. Confine legacy lookup to a
boundary and pass explicit collaborators into ordinary application objects.

### 9. Is using an interface for every class good DI?

**Answer:** No. An interface is useful when it describes a capability or
boundary that needs independent implementation, variation, or isolation.
Adding interfaces with no meaningful alternate behavior can add indirection
without improving the design.

## Extensibility and test seams

### 10. Design a payment-provider seam for one current provider and a likely second provider.

**Answer:** Define the payment capability the application needs, such as
authorizing or capturing a payment, and have provider adapters implement it.
A payment service can own common business rules while adapters translate
provider-specific calls. Clarify capability differences rather than forcing
all providers into misleading identical behavior.

### 11. What does “open for extension, closed for modification” mean in practice?

**Answer:** Stable policy should accept a credible new variant through a
defined seam rather than requiring edits throughout unrelated code. It does
not prohibit changing existing code. A speculative plugin system can be more
complex than making a localized change.

### 12. What makes a good test seam?

**Answer:** It isolates an external effect or meaningful collaborator so a
test can exercise behavior without relying on a live network, database, or
clock. It can be an interface, parameter, or adapter boundary. Use the
narrowest seam that supports a real test, and avoid mocking trivial details.

### 13. How do you know whether an abstraction is justified?

**Answer:** There is a demonstrated variation, stable policy/detail boundary,
or valuable test isolation that outweighs the abstraction's indirection.
Compare the simplest direct implementation to the contract and adapter you
propose. Reassess as requirements become clearer.

### 14. What must alternate implementations honor?

**Answer:** The contract's preconditions, postconditions, and failure
semantics. A substitute should not silently weaken caller assumptions.
Shared contract tests or examples can check important behavior.

## Lifecycle and review

### 15. What can go wrong with a shared singleton dependency?

**Answer:** Shared state may be unsafe under concurrent use, resources may
outlive their intended scope, or the instance may be difficult to replace in
tests. Confirm thread-safety, ownership, and lifecycle rather than choosing a
singleton only to avoid construction.

### 16. Why can a large constructor be a warning sign?

**Answer:** It may indicate too many responsibilities or unrelated
collaborators. The fix is not automatically a DI framework; review cohesion
and split responsibilities only where the roles genuinely change separately.

### 17. Where should provider selection live?

**Answer:** In the composition root or configuration boundary, not scattered
through business code. Runtime policy can choose a strategy where needed,
but object creation and concrete adapter registration remain a boundary
concern.

### 18. How can dependencies help unit tests without over-mocking?

**Answer:** Replace meaningful external effects, such as a sender or
repository, with a fake that produces controlled outcomes. Assert the
service's externally visible decision, not an exact sequence of every
internal method call.

### 19. What is the narrowest approach for a one-off service with two collaborators?

**Answer:** Manual construction and constructor injection at the composition
root. Interfaces are warranted only if a real boundary, variation, or test
need supports them.

### 20. State your dependency design checklist.

**Answer:** Make required collaborators explicit, wire them at a clear
boundary, use contracts for real capabilities, keep lifecycle and
thread-safety assumptions visible, and add abstraction only for credible
variation or useful isolation.
