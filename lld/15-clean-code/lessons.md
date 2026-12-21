# Clean Code for LLD — Lesson Notes

## Chapter orientation

> **The central question:** Can a reader understand the intent, ownership, and failure behavior without reconstructing the whole program?

Evaluate code by the effort required to understand and safely change it, not by line count or stylistic slogans. Trace names, side effects, responsibilities, and invariants through one real operation, then refactor only where the boundary becomes clearer.

### Chapter map

1. **Naming** — describe domain meaning and actual behavior.
2. **Function design** — keep purpose, inputs, outputs, and side effects legible.
3. **Class responsibilities and cohesion** — group behavior by a coherent contract and reason to change.
4. **God objects and responsibility placement** — move decisions to owners rather than splitting by line count.
5. **Readability and control flow** — keep the ordinary path visible and failures explicit.
6. **Comments and documentation** — explain rationale and constraints, not syntax.
7. **Error behavior and testing** — make outcomes observable through contracts and invariants.
8. **Refactoring with intent** — preserve behavior while improving internal structure.


Clean code is code whose intent, responsibilities, and behavior can be
understood and changed without unnecessary effort. It is not a particular
formatting style or a contest to minimize lines. In low-level design, clarity
helps reviewers verify object boundaries, invariants, and failure behavior.

## Naming

Names should describe domain meaning and observable behavior. A useful name
lets a reader predict what a type represents or what an operation does without
opening every implementation detail.

- Prefer domain terms such as `Reservation`, `AvailableSeat`, or
  `PaymentAttempt` when those concepts exist in the problem.
- Name methods with an action and meaningful target, such as
  `reserveSeat` or `calculateFare`, rather than `process` or `doWork`.
- Avoid vague containers such as `data`, `info`, and `manager` when a more
  precise role is available.
- Use abbreviations only when they are established in the domain or codebase.
- Keep terminology consistent: do not call the same concept an order in one
  class and a booking in another without a reason.

A name should not promise more than the method guarantees. For example,
`saveAndNotify` should not silently omit notification under ordinary success.
When behavior is conditional, make the condition visible in the contract or
the name.

## Function design

A function is easier to reason about when it has a clear purpose, a small
number of meaningful inputs, and explicit outputs and side effects. Keep
validation, domain decisions, persistence, and external notifications distinct
when they change for different reasons or have different failure behavior.

```text
placeBooking(request)
  -> validate request
  -> choose and reserve a seat
  -> persist booking
  -> publish confirmation according to delivery policy
```

This outline is not a mandate to create a helper for every line. Extract a
helper when it names a meaningful concept, removes duplicated policy, or
makes a branch easier to understand. Avoid a chain of tiny helpers whose
names merely repeat the caller's steps and force readers to jump around.

Keep the normal path easy to follow. Use guard clauses when they clarify
preconditions and failure cases, but do not scatter returns so widely that
the operation's successful sequence becomes hard to see. Make side effects
visible: a method that sends a message or writes data should not look like a
pure calculation.

Functions with many unrelated parameters or branches may indicate a missing
value object, a responsibility split, or a domain rule that needs a name.
Do not treat arbitrary maximum line counts as a design law; judge the
function by cohesion and readability.

## Class responsibilities and cohesion

A class should have a coherent role and a contract that callers can
understand. Class size is not determined by a fixed line count. Split a class
when its behavior changes for unrelated reasons, when it owns unrelated
resources, or when its public contract has become difficult to explain.

The Single Responsibility Principle is best read as a reason to group
behavior that changes together and separate behavior that changes for
different reasons. It does not mean every method requires its own class.
Keep domain behavior near the data and invariant it protects when that makes
the model clearer.

## God objects and responsibility placement

A God object knows or controls too much: it may validate every request,
choose policies, manipulate persistence, call external systems, and manage
unrelated workflows. Such an object becomes a change bottleneck and is
difficult to test because many collaborators and behaviors are entangled.

Refactor by identifying the distinct decisions and ownership boundaries.
Move a cohesive policy to the object or collaborator best positioned to own
it, and preserve the invariant at that boundary. Do not split simply to
reduce the original class's line count. If extraction introduces excessive
delegation with no clearer ownership, it has not improved the design.

## Readability and control flow

Make ordinary behavior prominent and exceptional behavior explicit. Prefer
straightforward conditionals and data flow over clever tricks that save a
few lines but obscure the contract. Consistent formatting and predictable
structure reduce the mental effort needed to review code.

Avoid hidden state that changes behavior without appearing in the operation's
inputs or dependencies. Keep mutation and side effects close to the code
that owns them. When a method has meaningful preconditions, state them in its
contract or validate them at the appropriate boundary.

## Comments and documentation

Comments are most useful for rationale, constraints, or surprising decisions
that cannot be inferred from code. They should explain why a choice exists,
not translate a line into English.

| Comment type | Example purpose | Guidance |
| --- | --- | --- |
| Rationale | Why a retry is intentionally not used for a side effect | Keep concise and link the decision to a real constraint |
| Invariant | A non-obvious ordering or ownership rule | State what must remain true and where it is enforced |
| API documentation | Preconditions, outcomes, or lifecycle | Keep aligned with behavior and caller needs |
| Restatement | “Add one to count” above `count++` | Remove; the code already says this |
| Stale note | Describes old behavior after a refactor | Correct or delete when behavior changes |

Comments should not compensate for misleading names or needlessly complicated
code. If a method requires a long explanation just to understand its normal
flow, improve the structure first.

## Error behavior

Errors are part of the design, not an afterthought. Make it clear whether a
method returns a failure result, throws, retries, or leaves a side effect
uncertain. Preserve useful context and avoid swallowing errors. Do not expose
internal details or sensitive information in caller-facing messages.

Make failure paths readable beside the normal path. A caller should know
whether it may correct input, retry, or must reconcile a possibly completed
operation. Consistent error vocabulary improves the readability of
collaborating classes.

## Testing and testability

Tests should verify meaningful behavior and invariants through observable
contracts. A booking test might assert that a seat cannot be assigned twice,
that a failed persistence attempt does not report a confirmed booking, and
that a notification failure follows the defined delivery policy.

Inject external effects or use a narrow seam when isolation materially
improves tests: a sender, clock, or repository boundary. Do not make every
implementation detail mockable. Excessive mocking can lock tests to call
order instead of behavior and make refactoring expensive.

Prefer tests that state inputs, action, and outcome clearly. Include success,
important boundary cases, and meaningful failures. Unit tests complement
integration tests; a fake can verify application decisions, while an
integration test may verify that an adapter actually works with its boundary.

## Refactoring with intent

Before refactoring, state the behavior that must remain unchanged. Make small
changes, preserve public contracts unless intentionally changing them, and
run focused tests. A refactor improves internal structure without changing
observable behavior; adding a new behavior should be described and tested
separately where practical.

## Practical review checklist

- Do names convey domain meaning and actual behavior?
- Is each function's purpose and side-effect boundary clear?
- Are responsibilities cohesive, with invariants kept near their owner?
- Is complexity present for a demonstrated reason?
- Does the happy path read naturally, with failures made explicit?
- Do comments explain rationale rather than restate code?
- Do tests verify behavior and invariants rather than private structure?
- Are external effects isolated only where a useful test or boundary requires it?


## Worked example: make booking behavior readable

A `placeBooking` operation should make its successful path visible: validate the request, reserve a seat, persist the booking, then report the outcome according to the notification policy. Names such as `reserveSeat` and `BookingConfirmed` communicate intent better than `process` and `done`. The seat allocator owns the no-double-booking invariant; the workflow coordinates steps but does not duplicate that rule.

A helper is useful when it names a domain decision or isolates a failure boundary. Extracting every line into a tiny method creates navigation without clearer ownership. A test should assert that a failed reservation creates no confirmed booking and that persistence failure is not presented as success. The cleanest design is the one where a reader can see these guarantees from the contract and focused tests, not one with the fewest lines.

---

## Chapter check

Use the booking workflow to review readability:

1. Which names reveal the domain action, and which hide it behind generic wording?
2. Where is the no-double-booking invariant enforced and tested?
3. Which extraction clarifies ownership, and which would only add another forwarding step?

If a teammate can trace the successful path and one failure without relying on private implementation details, use [practice exercises](./practice.md) and [interview scenarios](./mock.md) to test the result.
