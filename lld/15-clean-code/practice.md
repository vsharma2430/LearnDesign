# Clean Code for LLD — Practice

Each answer focuses on intent, responsibilities, observable behavior, and
the invariants a design should preserve.

## Naming and behavior

### 1. Rewrite the name `process()` for a booking method.

**Answer:** Choose a name based on its actual behavior, such as
`reserveSeat`, `confirmBooking`, or `cancelBooking`. If it validates, persists,
and sends a notification, `process` hides important side effects; separate
the behavior or use a name and contract that accurately communicate it.

### 2. Replace vague names `data`, `doStuff`, and `Manager`.

**Answer:** In a library domain, `data` might become `CheckoutRequest`,
`doStuff` might become `calculateLateFee`, and `Manager` might become
`LoanPolicy` or `CatalogRepository`, depending on its real role. Naming
depends on meaning, not on a universal synonym list.

### 3. What is wrong with a method named `saveAndNotify` that only saves?

**Answer:** Its name promises a notification that does not happen. Either
make the behavior match the name or rename it so the contract is honest.

### 4. Should every branch be extracted into a helper?

**Answer:** No. Extract when the helper names a meaningful concept, removes
duplicated policy, or makes flow easier to follow. Tiny helpers that only
repeat the caller's sequence can make readers jump around without improving
clarity.

## Responsibilities and flow

### 5. Refactor a method that validates, persists, and sends a notification.

**Answer:** First determine ownership and failure semantics. A coordinator
may validate request shape, invoke the booking operation, persist through a
repository, then trigger notification according to the defined delivery
policy. Domain validation and the booking invariant should remain with the
appropriate domain owner. Avoid one method that mixes policy and external
effects without stating what happens on partial failure.

### 6. What makes a class a God object?

**Answer:** It knows or controls many unrelated policies, resources, and
workflows, becoming a change bottleneck and hard to test. Find responsibilities
that change for different reasons, move cohesive behavior to its natural
owner, and protect the invariant at that boundary. Do not split only to
reduce line count.

### 7. Does Single Responsibility mean one method per class?

**Answer:** No. It means grouping behavior that changes together and separating
behavior with different reasons to change. A class can have several
cohesive operations; a class per method often adds needless indirection.

### 8. When should data and behavior live together?

**Answer:** Keep behavior near the data and invariant it protects when that
makes ownership clear. Orchestration across multiple collaborators can live
in a service. The goal is to avoid duplicated rules and ambiguous ownership,
not to enforce one universal placement.

### 9. A function has many parameters and branches. What do you inspect?

**Answer:** Whether the parameters form a meaningful value object, whether
branches represent separate policies, and whether the function owns too many
responsibilities. Refactor based on cohesion and readability rather than an
arbitrary line or parameter limit.

## Comments and errors

### 10. A comment says “increment counter by one” above `count++`. Keep it?

**Answer:** No; it restates the code. Remove it. A useful comment might explain
why a counter is intentionally updated only after durable persistence, if
that constraint is not evident from the code.

### 11. When should a comment be updated or removed?

**Answer:** Whenever behavior changes so the comment risks becoming stale.
Comments should explain rationale, constraints, invariants, or API contracts,
not preserve an obsolete description.

### 12. How should a method communicate errors?

**Answer:** Make clear whether failure is a result, exception, retry, or
uncertain side effect. Preserve useful context, avoid swallowing errors, and
keep external messages free of sensitive internals.

## Testing and review

### 13. Outline unit tests for booking.

**Answer:** Test successful reservation and the invariant that one seat
cannot be assigned twice. Test an unavailable seat and a meaningful
dependency failure, such as persistence failure, verifying the caller is
not told the booking is confirmed. If notification delivery is part of the
contract, test its defined failure policy.

### 14. How do you keep tests from becoming coupled to implementation?

**Answer:** Assert observable outcomes and invariants rather than private
method calls or exact internal ordering unless ordering is contractual. Use
fakes at meaningful external boundaries, not mocks for every trivial
collaborator.

### 15. What is the difference between refactoring and adding behavior?

**Answer:** Refactoring changes internal structure while preserving
observable behavior. Adding a new behavior changes the contract and should
be described and tested as such. State what must remain true before a
refactor and run focused tests as changes proceed.

### 16. Why not mock every dependency?

**Answer:** Excessive mocking can encode implementation details, make tests
brittle, and obscure real behavior. Isolate external effects or collaborators
whose outcomes need controlled testing; use integration tests where actual
adapter behavior matters.

### 17. Is a short implementation automatically clean?

**Answer:** No. Clever compressed code can hide control flow and side
effects. Optimize for clear intent and maintainable behavior, not minimum
lines.

### 18. How should the normal path and errors appear in code?

**Answer:** Make the successful sequence easy to follow and put meaningful
precondition or failure handling where readers can understand it. Use guard
clauses when they clarify; avoid scattering branches so widely that the
main operation disappears.

### 19. What is a useful code-review question for a new class?

**Answer:** What responsibility does it own, which invariant does it protect,
and why should this behavior change separately from its collaborators?
If those answers are unclear, inspect whether the class is too broad or
unnecessarily narrow.

### 20. State your clean-code checklist.

**Answer:** Use domain names, cohesive functions and classes, explicit side
effects and errors, rationale-focused comments, meaningful test seams, and
tests of behavior and invariants. Improve structure without adding
abstraction for its own sake.
