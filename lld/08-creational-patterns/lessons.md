# Creational Design Patterns — Lesson Notes

## Chapter orientation

> **The central question:** What makes object creation difficult here: product choice, compatible families, many construction steps, copying, or resource limits?

Creation is a design responsibility when construction rules or lifetimes carry policy. Compare the pattern with a direct constructor or conditional, and make selection, validation, sharing, and cleanup ownership explicit.

### Chapter map

1. **Singleton** — constrain identity only when shared lifetime is part of the requirement.
2. **Thread-safe Singleton** — guarantee one-time initialization and safe publication under concurrent access.
3. **Factory Method** — vary product creation while keeping the creator workflow stable.
4. **Abstract Factory** — create products that must belong to a compatible family.
5. **Builder** — assemble complex values while enforcing required fields and cross-field rules.
6. **Prototype** — copy configured examples only after defining copy depth and ownership.
7. **Object Pool** — reuse costly bounded resources with explicit acquire/release rules.
8. **Choosing a creation approach** — select the simplest mechanism for the actual pressure.


Creational patterns address how objects are selected, assembled, shared, or copied. They are useful when construction itself contains meaningful policy or complexity. They are not a reason to hide a simple constructor behind extra types: choose the least complicated creation mechanism that keeps decisions clear and dependencies visible.

## Singleton

A Singleton restricts a type to one instance and exposes a way to access it. It is sometimes appropriate for a genuinely process-wide service whose lifetime and shared identity are part of the design. Examples might include immutable configuration loaded once or a process-level metrics registry, depending on the application's lifecycle.

The central trade-off is global access versus explicit ownership. A global instance hides a dependency from constructors, makes tests order-sensitive if it holds mutable state, and can couple code to a concrete implementation. Prefer creating the object at a composition root and injecting it into consumers. If one shared instance is needed, dependency injection can provide that lifetime without making the class globally accessible.

Decide explicitly whether initialization is eager or lazy, who owns shutdown, and whether state is mutable. A Singleton is not automatically thread-safe just because only one instance is intended.

## Thread-safe Singleton

If a Singleton must initialize lazily under concurrent access, the initialization mechanism must guarantee both one-time construction and safe publication of the completed instance. Prefer the language's standard facilities: static initialization, `lazy` primitives, or a synchronized once-only mechanism. Their guarantees differ by language and runtime, so use the documented facility rather than porting an idiom by name.

Hand-written double-checked locking is easy to get wrong when memory visibility and ordering are not handled correctly. Also distinguish initialization safety from safe use: a safely constructed Singleton may still contain mutable data that concurrent callers race to modify.

Test simultaneous first access if initialization is lazy, and test the service's own concurrency contract separately. If the language or framework already guarantees eager initialization, that is often simpler.

For example, if the first request lazily creates a shared metrics registry, two simultaneous first callers must receive the same fully initialized registry. A standard once-only initialization facility is safer than hand-rolled locking; the registry still needs its own contract for concurrent updates.

## Factory Method

Factory Method delegates product creation to a method so the creator's workflow can use a product contract without naming every concrete product. A subclass may override the creation method, or an application can use a well-defined registry or injected factory where runtime selection is needed.

For example, an import workflow can depend on a `Parser` contract while a format-specific creator supplies a CSV or JSON parser. The workflow retains common steps; the creation decision varies at the boundary. Do not introduce a factory solely to wrap `new` when the caller already knows the concrete type and no policy is being isolated.

Be precise about where selection occurs. A Factory Method is often about varying a creator's product; a registry maps an explicit key to a creator; a direct conditional may be clearest for a small, closed set of choices.

## Abstract Factory

Abstract Factory creates a family of related products through a shared interface, without exposing their concrete classes. It is useful when products must be compatible as a set. A themed UI may need a button, menu, and dialog that all follow the same platform or theme.

The client requests products from one factory and can remain independent of concrete families. This helps keep combinations consistent, but every new product kind may require changes to the factory interface and its implementations. If products do not need to vary together, separate constructors or simpler factories may be more flexible.

Keep family selection in a composition boundary, such as application startup or a feature configuration point. Avoid letting each component independently choose a theme, which could create a mismatched family.

```mermaid
classDiagram
    class WidgetFactory {
        <<interface>>
        +createButton()
        +createMenu()
    }
    class LightFactory
    class DarkFactory
    class Button {
        <<interface>>
    }
    class Menu {
        <<interface>>
    }
    WidgetFactory <|.. LightFactory
    WidgetFactory <|.. DarkFactory
    Button <|.. LightButton
    Button <|.. DarkButton
    Menu <|.. LightMenu
    Menu <|.. DarkMenu
    WidgetFactory ..> Button : creates
    WidgetFactory ..> Menu : creates
```

## Builder

Builder separates the step-by-step construction of a complex value from its final representation. It is especially helpful when there are many optional settings, meaningful construction stages, or validation rules that would otherwise make constructors hard to call correctly.

A builder should make required information and invalid combinations apparent. One approach is to require essential values at builder creation and offer fluent methods only for optional values. Validate cross-field invariants before returning the finished immutable object; do not rely on every caller to remember a separate validation call.

Builders can become verbose when used for simple objects. Prefer named constructor arguments or a small parameter object when those already communicate intent. Consider whether a builder is mutable and reusable; accidental reuse can leak values from one object construction into the next.

A request builder is useful when a request requires a method and destination but allows optional headers, a body, and a timeout. It can reject a missing destination or an invalid body/method combination at `build`, so callers never receive a half-valid request. For two fixed fields, an ordinary constructor is usually clearer.

## Prototype

Prototype creates a new object by copying a configured exemplar. It can be useful when initialization is expensive or when many objects begin from a user-customizable template.

Define copy semantics before using it. A shallow copy duplicates the top-level object but may retain references to nested mutable objects. A deep copy duplicates the relevant object graph, but may be expensive or inappropriate for resources such as open files, sockets, or database handles. Decide which state is copied, reset, shared intentionally, or excluded.

Prefer an explicit `copy` operation with documented ownership behavior over language-level cloning whose semantics are unclear. Tests should verify that mutable state which must be independent is not shared, and that intentionally shared immutable data remains safe.

A report template is a practical prototype when users configure a starting layout and then create many independent reports from it. Copy the layout and its mutable section list, but share immutable style values; otherwise editing one report can unexpectedly change every report created from the template.

## Object Pool

An Object Pool retains a bounded set of reusable objects and lends them to callers. It is appropriate only when object creation or an external resource has a measured cost or a strict capacity limit. Connection pools are common because connections are expensive and the downstream service has finite capacity.

Pooling introduces lifecycle rules: how to acquire, return, validate, time out, and close resources; what happens at exhaustion; and how to prevent one borrower's state from leaking to the next. Define whether a caller must release explicitly, how cancellation works, and how shutdown handles in-use resources.

Do not pool cheap, stateless objects just to avoid allocation. A pool can add contention and make failures harder to reason about. Measure the actual bottleneck and enforce reset/cleanup invariants before adopting one.

## Choosing a creation approach

Start with the creation problem: is the product type varying, is a compatible family required, is construction complex, is copying intentional, or is reuse required by a measured resource constraint? Keep the decision at the narrowest boundary that has the necessary information.

```mermaid
flowchart TD
    A[What is difficult about creation?] --> B{One simple known type?}
    B -- Yes --> C[Use a constructor]
    B -- No --> D{Several related products must match?}
    D -- Yes --> E[Consider Abstract Factory]
    D -- No --> F{One product choice varies?}
    F -- Yes --> G[Factory Method, registry, or clear conditional]
    F -- No --> H{Many construction steps or options?}
    H -- Yes --> I[Consider Builder]
    H -- No --> J{Copying an exemplar is meaningful?}
    J -- Yes --> K[Define Prototype copy semantics]
    J -- No --> L{Reuse is justified by resource cost or limits?}
    L -- Yes --> M[Consider Object Pool]
    L -- No --> N[Keep creation direct]
```

The diagram narrows the options; it does not replace checking lifecycle, ownership, testability, and the simpler alternative.


## Worked example: construct an import job

An import job needs a parser, a validator, and options such as a delimiter and whether headers are present. If there is one format and a few stable settings, a constructor with a small options value is clearer than a builder. As format selection becomes configurable, a factory can choose the parser. If each format requires a matching parser and validator, an Abstract Factory can keep those products compatible. A builder earns its place only when many optional settings or cross-field validation make construction error-prone.

The job should begin valid: its parser and required source must be present, and unsupported combinations should fail during creation rather than halfway through import. A template can be copied with Prototype only if copy semantics are explicit; a connection should come from a bounded pool only when its creation cost or capacity warrants one. Each pattern solves a different creation pressure, so do not stack them by default.

---

## Chapter check

Use an import request to compare creation choices:

1. When is a parser conditional enough, and what variation would justify a factory?
2. What property must remain true across an Abstract Factory product family?
3. What state must a Prototype copy isolate, and what resource would you avoid cloning?

If you can name the creation policy and its lifecycle invariant, then explain why a constructor or simpler alternative is insufficient, use [practice exercises](./practice.md) and [interview scenarios](./mock.md) to test the result.
