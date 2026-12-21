# Behavioral Patterns — Lesson Notes

## Chapter orientation

> **The central question:** Who initiates, selects, routes, records, or coordinates a behavior—and how does that interaction end?

Behavioral patterns make decision ownership and message flow explicit. Trace one request, identify who owns state or policy, and compare the pattern with a direct call or a simpler conditional before adding collaborators.

### Chapter map

1. **Strategy** — delegate one varying algorithm through a stable contract.
2. **Observer** — notify subscribers while defining delivery and subscription lifetime.
3. **Command** — represent an operation when it must be queued, recorded, or retried.
4. **Chain of Responsibility** — pass a request through ordered handlers with explicit termination.
5. **State** — make valid state-dependent behavior and transitions visible.
6. **Template Method** — preserve an algorithm outline while exposing controlled hooks.
7. **Iterator** — traverse a collection without exposing its representation.
8. **Mediator** — coordinate a cohesive set of collaborating participants.
9. **Visitor** — add operations over a relatively stable set of element types.
10. **Memento** — restore a consistent snapshot without exposing internal representation.
11. **Comparing behavioral approaches** — choose the role whose responsibility matches the problem.


Behavioral patterns make responsibilities and communication between objects explicit. They help when an algorithm varies, a request needs to be represented or routed, state changes behavior, or multiple collaborators need coordination. The main design questions are who initiates an operation, who owns its decision, how it terminates, and what happens when a participant fails.

## Strategy

Strategy encapsulates interchangeable algorithms behind a common contract. The client or composition boundary chooses a strategy, while the context delegates the varying work to it. This keeps policy selection separate from algorithm implementation and makes each algorithm independently testable.

Examples include shipping-price calculation or a ranking policy selected for a request. Use Strategy when alternatives are real and likely to change independently. A single fixed algorithm usually needs no strategy object. Keep selection rules explicit and avoid a strategy interface so generic that implementations require many flags.

## Observer

Observer lets a subject notify interested subscribers when a change or event occurs, reducing direct references between the publisher and consumers. It appears in event systems, UI updates, and domain notifications.

Define whether notifications are synchronous or asynchronous, whether order matters, what payload is delivered, and how subscriber failures are handled. Subscriptions need an explicit lifetime: unsubscribe on disposal, use scoped subscriptions, or avoid retaining listeners indefinitely. Observer is not automatically a durable message queue; if delivery must survive process failure, use a persistent messaging mechanism.

For example, after a stock price changes, a `PriceFeed` can notify chart and alert subscribers with the new value. Decide whether a slow chart blocks the feed, whether one failing listener prevents later listeners from running, and how a closed chart unsubscribes; those are part of the delivery contract.

## Command

Command represents an operation as a value or object, separating the requester from the executor. A command can carry arguments and may support queueing, logging, scheduling, retries, or undo. It is useful when requests need to be delayed or recorded rather than immediately invoked.

Keep execution semantics and state explicit. Undo is not always possible: the command needs enough information to reverse its effect, and external side effects may not be reversible. Retries need idempotency or deduplication. Avoid one command class per trivial call if direct method invocation is clearer.

A `SendEmailCommand` can carry the recipient and message so a worker can execute it later. If delivery is retried, give the operation a stable identity or make it idempotent; storing a command object alone does not guarantee safe duplicate execution.

## Chain of Responsibility

Chain of Responsibility passes a request through ordered handlers. A handler can process it, reject it, or pass it onward. Middleware, validation pipelines, and event filters often use this structure.

Define handler ordering, whether one or many handlers may act, how a handler signals "not handled," and what happens when the chain ends. Failure should not be confused with declining responsibility. Cycles or accidental omission can cause requests to be mishandled, so construction and terminal behavior should be testable.

An HTTP request can pass through tracing, authentication, and validation handlers before reaching an endpoint. Authentication may short-circuit with an unauthorized result, while a request that does not match a handler may continue. Keep rejection distinct from an internal handler failure and define what the chain returns when no handler accepts the request.

## State

State represents state-dependent behavior in explicit state objects or a state machine. Instead of scattering conditionals over a status field, transitions and available operations can be made visible and constrained.

First list states, events, valid transitions, and side effects. Then choose a simple enum plus transition function or state objects depending on complexity. State objects help when behavior differs substantially or grows independently; they can create needless class proliferation for a few trivial conditions. Ensure invalid transitions are rejected and state updates remain consistent with side effects.

```mermaid
stateDiagram-v2
    [*] --> Stopped
    Stopped --> Playing: play
    Playing --> Paused: pause
    Paused --> Playing: resume
    Playing --> Stopped: stop
    Paused --> Stopped: stop
```

## Template Method

Template Method defines the outline of an algorithm in a base class and lets subclasses customize selected steps through hooks. It can prevent subclasses from changing required ordering while allowing controlled variation.

Use it when the algorithm's stable sequence and extension points are clear. Subclass hooks can make control flow hard to follow, and inheritance couples implementations to the base class. Prefer composition or Strategy when the varying behavior should be selected independently or multiple dimensions vary. Document hook contracts and avoid calling overridable methods from constructors.

A data-import base workflow might define the stable order—open input, parse records, validate, then report results—while CSV and JSON subclasses provide format-specific parsing. If formats need independent composition or users choose them at runtime, a `Parser` Strategy is often simpler than subclass hooks.

## Iterator

Iterator provides a traversal interface without exposing a collection's internal representation. It lets clients consume items in a consistent way while the collection controls traversal order and representation.

Decide whether iteration is lazy, whether multiple iterators can coexist, and what happens if the collection changes during iteration. Options include fail-fast iteration, snapshot iteration, or explicitly supported concurrent mutation. Iterators should have clear end-of-sequence behavior and avoid surprising resource retention for large or external data sources.

A playlist iterator can expose the next `Track` without revealing whether tracks are stored in an array or linked structure. If a playlist changes during traversal, choose whether iteration sees a snapshot, fails fast, or supports mutation; silently mixing old and new contents makes the contract hard to reason about.

## Mediator

Mediator centralizes coordination among collaborating objects so they do not all reference each other directly. A chat room can route participant messages without every participant managing links to all others.

The mediator should coordinate interactions, not become the owner of every participant's domain logic. A large mediator can turn into a God object and make behavior difficult to locate. Keep collaboration rules cohesive, and consider events or narrower coordinators when different interactions have distinct lifecycles.

## Visitor

Visitor adds operations over a set of element types by moving the operation into a visitor and dispatching to the matching element-specific method. It is useful when the element hierarchy is relatively stable but new operations are added often, such as evaluating or serializing a stable expression tree.

Visitor makes adding a new element type costly because each visitor may need a corresponding method. It can also complicate encapsulation by exposing element details. Prefer direct polymorphic methods when operations belong naturally to each element or types change frequently. Choose based on which axis—operations or element types—is expected to vary.

## Memento

Memento captures an object's state so it can later be restored without exposing the object's internals to the snapshot owner. It is useful for undo, checkpoints, and restoring an editor state.

Snapshots can consume substantial memory, so consider deltas, bounded history, and immutable or copy-on-write data. Capture a consistent state, including related invariants, and decide how snapshots behave across schema/version changes. Do not retain external resources or mutable references accidentally. For undoable operations, a Command that records inverse information may be smaller than whole-state snapshots.

## Comparing behavioral approaches

Patterns can overlap in real systems. Strategy selects an algorithm; State changes available behavior in response to transitions; Command represents an operation; Chain routes a request; Observer broadcasts a change; Mediator coordinates known collaborators. Choose the one that matches the responsibility and lifecycle, not merely the class structure.

```mermaid
sequenceDiagram
    participant Client
    participant Context
    participant Strategy
    participant Observer
    Client->>Context: request(input)
    Context->>Strategy: execute(input)
    Strategy-->>Context: result
    Context->>Observer: notify(change)
    Observer-->>Context: acknowledgement or failure policy
    Context-->>Client: result
```

This sequence is illustrative: not every Strategy needs observers, and notifications may be asynchronous. The important design work is defining ownership, ordering, and error semantics.


## Worked example: undo in a document editor

When a user types text, the editor can represent the edit as a `Command` containing the target range and inserted text. The command knows how to apply the edit and, if the operation is reversible, how to undo it. A `Memento` instead captures enough editor state to restore a prior snapshot; snapshots are simpler to reason about but can consume more memory. A bounded history may combine commands with occasional snapshots.

The document owns valid text state; the command history owns ordering and retention. Notifications to a preview can use Observer, but the edit should remain committed even if a preview listener fails unless the product explicitly couples them. Test undo after consecutive edits and ensure replay does not apply the same external side effect twice. Choose the representation based on state size, reversibility, and the cost of reconstructing a consistent document.

---

## Chapter check

Use a document editor as a scenario for behavioral choices:

1. When would undo need a Command, a Memento, or both?
2. What contract governs observer failure and subscription cleanup?
3. Which axis is expected to change more: operations on elements or the element types themselves?

If you can trace the request, name the owner of its policy or lifecycle, and explain its termination and failure behavior, use [practice exercises](./practice.md) and [interview scenarios](./mock.md) to test the result.
