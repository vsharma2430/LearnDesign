# Dependency Management and Extensibility — Lesson Notes

## Chapter orientation

> **The central question:** Which collaborators are real requirements of an object, and where should their concrete implementations be selected?

Make dependencies visible at the boundary where they are needed. Separate the consumer’s capability contract from construction and lifecycle policy, then compare explicit wiring with framework indirection and hidden global lookup.

### Chapter map

1. **Dependencies and coupling** — distinguish a necessary collaborator from an avoidable detail.
2. **Dependency Injection and Inversion of Control** — separate supplying a dependency from delegating control.
3. **Injection styles** — choose constructor, setter, method, or locator based on lifetime and necessity.
4. **Manual wiring and DI frameworks** — compare visibility with lifecycle automation.
5. **Contracts and dependency direction** — make the consumer depend on a focused capability.
6. **Test seams and alternatives** — isolate meaningful behavior without mocking every detail.
7. **Designing for credible change** — add extension points for demonstrated variation.
8. **Hidden dependencies and service locators** — expose dependencies rather than fetching ambient state.
9. **Lifecycle and scopes** — align object lifetime with state, resource ownership, and concurrency.
10. **Practical design checklist** — verify wiring, contracts, and lifetimes together.


Good dependency design makes collaboration explicit, keeps policy testable,
and leaves object construction in a clear place. Extensibility is not a goal
to add abstractions for every imaginable future; it is the ability to change
a credible variation without destabilizing unrelated behavior.

## Dependencies and coupling

A dependency is any collaborator or external capability a component relies on:
another domain service, a clock, a database, a network client, or a file
system. A component is coupled to details when its behavior depends directly
on a concrete implementation or on hidden global state.

Dependencies are not inherently bad. A service cannot persist without a
storage capability. The design question is whether the dependency is visible,
appropriately narrow, and replaceable where variation or isolation matters.
Keep business policy separate from details such as transport or persistence
when that separation addresses real change or testing needs.

## Dependency Injection and Inversion of Control

Dependency Injection (DI) supplies a collaborator from outside the object
that uses it. The consumer describes or receives what it needs; another
composition point creates the concrete pieces and connects them.

Inversion of Control (IoC) is broader: a component delegates control, such as
object lifecycle, callbacks, or request dispatch, to a framework or higher
level coordinator. DI is one form of IoC, not a synonym for all IoC. A
framework calling an application callback is IoC even if no dependency is
injected through a constructor.

```mermaid
flowchart LR
    W[Composition root] -->|creates and wires| S[ReceiptService]
    W -->|provides| M[MessageSender]
    S -->|uses contract| M
    M -. implemented by .-> SMTP[SMTP sender]
```

The composition root is the application boundary where concrete
implementations are selected: often a `main` method, startup module, or
framework configuration. It keeps construction decisions out of domain
operations and makes the runtime graph understandable.

## Injection styles

| Style | Best fit | Benefits | Costs / cautions |
| --- | --- | --- | --- |
| Constructor injection | Required, stable collaborators | Dependencies are visible; object can be valid after construction; easy to supply in tests | Constructor can grow if the object has too many responsibilities |
| Setter injection | Truly optional or intentionally reconfigurable collaborator | Allows optional setup or controlled replacement | Object may be incomplete before configuration; mutation complicates reasoning |
| Method / parameter injection | Needed only for one operation | Keeps a one-use collaborator local to that operation | Repeated parameters can clutter an API if the need is actually object-wide |
| Service locator | Legacy integration or constrained framework boundary | Central lookup can simplify framework integration | Hides dependencies and makes tests and reasoning harder |

Prefer constructor injection for required dependencies. It makes the object's
requirements explicit and helps prevent an invalid half-configured instance.
Use setter injection only when optionality or reconfiguration is part of the
design, with a clear lifecycle and behavior before and after the setter is
called. If a method alone needs a collaborator, passing it to that method may
be more accurate than storing it on the whole object.

Do not inject every value just to make code look configurable. Simple values
that belong to the object can be constructor parameters or value objects.
Avoid constructors with a large unrelated list of services: that often signals
the class is doing too much or the dependency boundaries need clarification.

## Manual wiring and DI frameworks

Manual DI means explicitly constructing objects and passing collaborators at
the composition root. A DI framework can automate registration, lifecycle,
scope, and resolution. Neither choice makes design good by itself.

| Approach | Advantages | Trade-offs | Reasonable fit |
| --- | --- | --- | --- |
| Manual wiring | Direct, visible graph; minimal machinery; easy to debug | Repetitive setup as the graph grows; lifecycle must be managed deliberately | Small applications, command-line tools, focused modules |
| DI framework | Centralized registration; can manage established lifecycles and scopes | More configuration, indirection, framework concepts, and failure modes | Larger applications with many shared registrations or framework integration |

Choose the simplest approach that keeps the object graph understandable.
Frameworks are useful when they remove meaningful repetitive lifecycle work;
they are not required merely because a project has interfaces. Keep wiring
at the boundary rather than resolving dependencies deep inside domain code.

## Contracts and dependency direction

An abstraction is useful when it expresses a capability the consumer needs,
not merely because a concrete class exists. For example, a receipt service
may need to send a message; it need not know SMTP settings or protocol
details. Define the smallest contract that supports meaningful work and
testing, but avoid one-method interfaces that have no real alternative or
boundary.

```mermaid
flowchart LR
    Policy[Business policy] --> Contract[Capability contract]
    Adapter[Infrastructure adapter] -. implements .-> Contract
    Adapter --> External[External system]
```

The business policy should depend on the capability it uses; the adapter
handles the external system. This keeps policy tests from needing a live
network connection. The boundary does not mean every database table needs an
interface or every function needs a mock.

## Test seams and alternatives

Explicit dependencies make it possible to test behavior with a small fake or
stub. A fake can model an outcome such as a transient sender failure without
calling the real external service. Keep tests focused on observable behavior
and important invariants, not on asserting every internal call.

Test seams can also be non-interface mechanisms: a stable method parameter,
a replaceable clock, or a small adapter boundary. Use the narrowest seam that
supports a real test or variation. Do not distort production design solely
to mock trivial implementation details.

When adding an alternative implementation, clarify what behavior the
contract promises. A replacement must honor the same preconditions,
postconditions, and failure semantics. Tests against the contract or shared
examples can expose incompatible implementations.

## Designing for credible change

Open for extension, closed for modification is a useful goal for stable
policy: new variants should fit a defined seam without requiring repeated
edits to unrelated code. It is not a ban on modifying existing code. A
premature plugin architecture often costs more than an ordinary, localized
change.

Use this sequence:

1. Identify a requirement or credible variation, not a vague possibility.
2. Locate the policy and details that change for that variation.
3. Define a contract around the behavior callers actually need.
4. Keep object creation and implementation selection at the boundary.
5. Add an alternate implementation and test the expected behavior.
6. Reassess whether the abstraction is still simpler than the variation it
   supports.

For one payment provider, a direct adapter may be enough. If a second provider
is a realistic requirement, a provider contract can isolate provider-specific
request formats while a payment service owns common business rules. Do not
pretend providers have identical capabilities; model differences that affect
the caller, or keep provider-specific behavior inside the adapter.

## Hidden dependencies and service locators

A global registry or service locator lets a class fetch collaborators from
ambient state. The constructor then appears to require nothing even though
runtime behavior depends on hidden services. This makes construction order,
tests, and dependency tracing harder.

Prefer making dependencies explicit at the boundary. If a framework requires
lookup, confine it to an adapter or composition layer and pass the resulting
collaborator into ordinary application objects. Avoid using static global
state as a shortcut for wiring.

## Lifecycle and scopes

DI frameworks may manage lifetimes such as application-wide, request-scoped,
or per-operation instances. Exact terminology differs between frameworks.
Choose lifetimes based on state and resource ownership: a shared instance
must be safe for concurrent use if requests use it concurrently; a
request-scoped resource should not escape beyond its owning request.

Dispose or close resources at the correct owner boundary. Do not rely on a
container to make a non-thread-safe service safe, or assume a singleton
should be global merely because it is cheap to construct. Keep lifecycle
rules explicit and consistent with the framework's actual semantics.

## Practical design checklist

- Can a reader see what collaborators an object requires?
- Are required dependencies guaranteed at construction?
- Is wiring centralized in a composition root?
- Does each contract describe a real capability and likely variation?
- Is an abstraction simpler than direct code for the current requirement?
- Are external details kept behind a focused boundary where useful?
- Are lifecycle and concurrent-use assumptions clear?
- Can tests exercise behavior without relying on hidden global state?
- Is a DI framework removing real complexity, or adding indirection?


## Worked example: wire a receipt service

A `ReceiptService` needs the capability to send a message, not SMTP configuration or a vendor SDK. Give it a required `MessageSender` at construction; application startup creates the concrete sender and supplies it. A test can provide a small fake that records the message or reports a failure. The composition root owns the implementation choice, while the service owns the decision about when a receipt should be sent.

Constructor injection keeps the service valid as soon as it exists. Passing a sender to one method is more accurate if only that operation needs it; a setter is justified only if optionality or replacement is part of the lifecycle. Manual wiring is usually clearest for a small object graph, while a DI framework can help manage many registrations and scopes. In either case, a shared sender must satisfy its concurrency and lifecycle contract.

---

## Chapter check

Use a receipt service and message sender to review the design:

1. Which dependency is required at construction, and which is needed for only one operation?
2. Where is the concrete sender selected, and what should the service contract promise?
3. When would a manual composition root be clearer than a DI framework?

If you can trace construction, use, testing, and disposal without hidden global state, use [practice exercises](./practice.md) and [interview scenarios](./mock.md) to test the result.
