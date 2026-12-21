# LLD Interview Approach — Lesson Notes

## Chapter orientation

> **The central question:** How can you make a design conversation concrete, revisable, and correct under the assumptions that matter?

Treat the interview as collaborative reasoning. Clarify only requirements that affect the model, state remaining assumptions, assign each invariant an owner, and use one end-to-end scenario to test whether the design is coherent.

### Chapter map

1. **A repeatable sequence** — move from scope to concepts, responsibilities, interactions, and tests.
2. **Clarifying requirements** — ask about rules and constraints that change the design.
3. **Modeling entities, values, and policies** — represent identity and behavior without turning every noun into a class.
4. **Responsibilities, ownership, and invariants** — place each rule where it can be enforced.
5. **Diagrams and code-first communication** — select a representation that answers the current question.
6. **Patterns and principles** — apply vocabulary only when it solves a demonstrated pressure.
7. **Scenario validation and follow-ups** — update the smallest affected boundary when assumptions change.
8. **Time, communication, and common failure modes** — keep the discussion focused and evidence-based.


An LLD interview is a collaborative design conversation, not a race to list
patterns or produce a complete codebase. The goal is to turn an ambiguous
problem into a small, coherent model, explain important trade-offs, and show
how the model behaves in realistic scenarios.

## A repeatable sequence

1. **Clarify the problem.** Identify users, core use cases, important rules,
   expected scale only where it affects the design, and out-of-scope work.
2. **State assumptions.** Make unresolved details explicit and ask the
   interviewer about the ones that change the model.
3. **Identify domain concepts.** Distinguish objects with identity and
   lifecycle from values, policies, and external systems.
4. **Assign responsibilities.** Decide who owns each invariant and operation;
   describe how objects collaborate.
5. **Sketch a useful view.** Choose a lightweight class, sequence, or state
   diagram only if it clarifies the question at hand.
6. **Walk through behavior.** Trace a normal scenario and an important
   failure or edge case.
7. **Review design pressure.** Discuss concrete coupling, duplicated rules,
   concurrency, persistence, or likely change points where relevant.
8. **Adapt to follow-ups.** Locate the impact of a changed requirement and
   update the design incrementally.

```mermaid
flowchart LR
    A[Clarify scope] --> B[Model concepts and invariants]
    B --> C[Assign responsibilities]
    C --> D[Sketch structure or flow]
    D --> E[Walk through scenarios]
    E --> F[Identify trade-offs and tests]
    F -. new requirement .-> C
```

The sequence is a guide, not a rigid script. A key ambiguity may require
another clarification later. Keep the conversation interactive and explain
assumptions as they change.

## Clarifying requirements

Ask questions that affect behavior or boundaries. For a parking lot, vehicle
types, assignment policy, and whether payment is in scope may change the
model. Asking about every display label before understanding the core flow
usually does not.

Useful categories include:

- Actors and their main actions.
- State transitions and rules that must always hold.
- Capacity, ordering, or prioritization requirements.
- Failure behavior and whether an operation can be repeated.
- External integrations and what is in or out of scope.
- Constraints that change ownership or synchronization.

Avoid turning clarification into an exhaustive requirements document. If an
answer is unavailable, state a reasonable assumption and proceed, inviting
correction. Do not silently build a design on an unstated rule.

## Modeling entities, values, and policies

Entities generally have identity or a lifecycle: a booking remains the same
booking as its status changes. Value objects describe by their values, such
as a time range or monetary amount, and are often immutable. External systems
such as a payment gateway are collaborators, not domain entities simply
because they appear in the flow.

Use the language of the problem. Avoid creating a class for every noun.
Model a concept as a type when it owns behavior, identity, validation, or
meaningful constraints; otherwise a field or value may be clearer.

## Responsibilities, ownership, and invariants

Place a rule with the object or service that has the information and authority
to enforce it. A seat reservation rule should not be duplicated across the
controller, database adapter, and notification sender. Identify the
invariant first, then choose the boundary that protects it.

Keep orchestration separate from domain decisions when that makes each
responsibility clearer. A coordinator may sequence reservation and payment;
the reservation model can protect seat availability; a payment adapter can
handle provider-specific communication. Avoid both a God object and
over-fragmentation into classes that only forward calls.

For concurrent or distributed behavior, say what must be atomic and where
that guarantee comes from. A diagram is not a substitute for specifying the
invariant or transaction boundary.

## Diagrams and code-first communication

| Representation | Useful for | Keep in mind |
| --- | --- | --- |
| Class diagram | Types, ownership, multiplicity, and dependencies | Show only relationships that support the discussion |
| Sequence diagram | Order of calls for one important scenario | Include a failure branch if it changes the design |
| State diagram | Allowed transitions and lifecycle rules | Name events and guards, not just status labels |
| Pseudocode / signatures | Concrete operation behavior and contracts | Keep the core flow readable; avoid premature implementation detail |

Use a small diagram first when responsibilities or relationships are unsettled.
Use interfaces, pseudocode, or code first when behavior is concrete and the
interviewer expects implementation. They are complementary approaches. Explain
what a diagram omits, especially persistence, concurrency, and error semantics.

## Patterns and principles

Apply principles when they address a demonstrated problem: a responsibility
changes for separate reasons, an implementation detail varies, or a caller
needs a stable contract. A pattern is a vocabulary for a useful structure,
not an objective. State the problem it solves and the cost it introduces.

When alternatives exist, compare them briefly: direct implementation versus
an interface, synchronous call versus a queue, or a single policy versus
multiple strategies. Choose one based on the stated requirements and mention
what evidence would justify revisiting it. Avoid adding speculative extension
points for hypothetical future requirements.

## Scenario validation and tests

Walk one normal request through the model from actor to result. Then choose a
failure or edge case that tests an invariant: duplicate reservation,
unavailable dependency, invalid move, or a retry after uncertain completion.
Ask whether each object knows what it needs and whether the system can report
the outcome honestly.

Derive tests from behavior:

- A representative successful operation.
- A boundary rule or invariant violation.
- A dependency failure and the caller-visible outcome.
- A repeated request when duplicate effects are possible.
- A concurrency case only if shared mutable state is in scope.

Tests need not enumerate every method. They should show the contract survives
important cases and provide evidence for the design's claims.

## Handling follow-ups

When the interviewer adds a requirement, restate its effect and find the
smallest part of the design it changes. Explain whether it affects a domain
rule, an adapter, a lifecycle, or a cross-cutting invariant. Update the
diagram or pseudocode rather than restarting from scratch.

If the change invalidates an earlier assumption, say so plainly. A good
design can evolve; defending every initial decision at all costs is less
useful than showing a reasoned adjustment.

## Time and communication

Allocate time intentionally: clarify and scope, model the core, demonstrate
one flow, then discuss important trade-offs and extensions. The exact
proportions depend on the interview, but reserve time for validation instead
of spending the entire session naming classes.

Explain decisions in terms of requirements: “I use a bounded queue because
work must not grow without limit; when full, we reject with a retryable
response.” This is stronger than “I use a queue because it is scalable.”
State uncertainty, invite correction, and listen for constraints that change
the design.

## Common failure modes

- Coding before discovering the rules that shape the model.
- Inventing every conceivable feature and losing the core use case.
- Treating nouns as automatic classes or patterns as mandatory.
- Using vague ownership so that multiple layers enforce conflicting rules.
- Ignoring failure paths, repeated requests, or lifecycle transitions.
- Drawing a large diagram without explaining a key interaction.
- Claiming scalability or thread safety without identifying the bottleneck
  or protected invariant.
- Resisting a follow-up instead of locating its impact.

## Practical closing checklist

- Did I clarify the rules that change object behavior?
- Are assumptions explicit and easy to revise?
- Is each invariant owned by a clear component?
- Can I trace one success and one meaningful failure end to end?
- Are the abstractions justified by a real variation or test seam?
- Did I describe key trade-offs and what would change my choice?
- Can I incorporate a new requirement with a focused update?


## Worked example: scope a parking-lot design

Begin by asking which vehicle types and spot types matter, how a spot is selected, whether reservations or payments are in scope, and whether simultaneous entry requests must be handled. State any unanswered assumptions rather than designing every possible feature. Under a basic assumption, `ParkingLot` or an allocation policy selects a compatible free spot, `ParkingSpot` changes availability, and `Ticket` records the active assignment.

Walk a normal entry through the objects, then trace “no compatible spot” and two concurrent requests for the same spot. The invariant is one active ticket per occupied spot. A direct allocation method is enough for one fixed rule; a replaceable policy is justified when the prompt requires multiple allocation strategies. If a follow-up adds reservations, update the smallest affected state transition and explain what remains unchanged.

---

## Chapter check

Use the parking-lot prompt to rehearse a concise design discussion:

1. Which clarifying question could change the assignment model or its concurrency boundary?
2. Can you trace a successful reservation and an unavailable-spot response end to end?
3. What would change if allocation policy became configurable, and what would remain invariant?

If you can explain assumptions, object ownership, one success, one failure, and a reasoned alternative, use [practice exercises](./practice.md) and [interview scenarios](./mock.md) to rehearse the approach.
