# Structural Patterns — Lesson Notes

## Chapter orientation

> **The central question:** Which relationship should change: an interface, an implementation dimension, a tree, an added responsibility, or access to a subsystem?

Structural patterns organize collaborations and object graphs. Similar wrappers can have different contracts, so identify what the client should see, what the wrapper owns, and which variation the structure is meant to isolate.

### Chapter map

1. **Adapter** — translate an incompatible interface and its semantics.
2. **Bridge** — let abstraction and implementation vary independently.
3. **Composite** — treat leaves and nested groups through a common component contract.
4. **Decorator** — add behavior while preserving the wrapped contract.
5. **Facade** — provide one focused entry point to a subsystem.
6. **Flyweight** — share stable intrinsic data while keeping per-use state separate.
7. **Proxy** — control access while preserving the subject contract.
8. **Distinguishing the patterns** — choose by intent, not by wrapper shape.


Structural patterns describe how objects and interfaces are composed. They help when a client needs a different interface, when independent dimensions of change should not multiply subclasses, or when behavior can be assembled by wrapping objects. Start with the relationship and change pressure; similar class diagrams do not imply the same intent.

## Adapter

Adapter translates one interface into another that a client already expects. It is a useful boundary around a legacy module, vendor SDK, or external service whose types and errors should not spread through the application.

The adapter should translate both data and semantics: input/output shapes, units, error categories, and lifecycle expectations. It should not merely rename methods if callers still need to understand the external system's quirks. Keep the application's contract stable and let the adapter absorb vendor-specific changes. Do not confuse Adapter (interface compatibility) with Decorator (same interface, added behavior).

For example, a billing SDK may accept an integer number of cents and return provider-specific status codes, while the application uses a `Money` value and a small payment outcome type. A `BillingAdapter` converts both directions and maps errors; without it, provider assumptions leak into every caller.

## Bridge

Bridge separates an abstraction from its implementation so both dimensions can vary independently. For example, a shape API may support several shapes and several rendering backends. If each shape-backend combination becomes a subclass, the combinations grow multiplicatively; a bridge lets a shape delegate to a renderer.

Use it when the two dimensions are independently meaningful and expected to evolve. The added indirection is not worthwhile for a tiny, fixed set of combinations. Decide which side owns policy and keep the abstraction contract focused; a Bridge is not just any object holding another object.

## Composite

Composite represents individual objects and groups through a common component contract, allowing clients to treat a tree uniformly. A filesystem-like model can have leaf files and directory nodes that contain children; operations such as display or traversal can work recursively.

Choose the component API carefully. A method such as `addChild` is meaningful for a group but not for a leaf. Options include separate leaf/composite interfaces, an explicit capability, or an API that reports an invalid operation; avoid silently ignoring unsupported calls. Define ordering, cycle prevention, ownership, and behavior on empty groups.

## Decorator

Decorator wraps an object with another object that implements the same contract, adding a responsibility without changing the wrapped object's class. Wrappers can be composed for logging, caching, compression, authorization, or retry behavior.

Order matters: caching before or after authorization, for example, can change correctness and security. Define exception propagation, resource ownership, and whether wrappers are transparent with respect to observable behavior. Too many nested decorators can make runtime behavior hard to inspect, so keep composition visible and test meaningful combinations. A Decorator keeps the interface; a Proxy primarily controls access to a subject.

```mermaid
classDiagram
    class DataSource {
        <<interface>>
        +read()
    }
    class FileSource
    class LoggingDecorator
    class CachingDecorator
    DataSource <|.. FileSource
    DataSource <|.. LoggingDecorator
    DataSource <|.. CachingDecorator
    LoggingDecorator o--> DataSource : wraps
    CachingDecorator o--> DataSource : wraps
```

A `CachingDocumentSource` can wrap a `RemoteDocumentSource` and implement the same `read(documentId)` contract. The caller still asks for the document, while the wrapper owns cache lookup and invalidation. If access checks are required, authorize before returning a cached value; cache placement is part of the correctness contract.

## Facade

Facade gives clients a focused entry point to a subsystem with several collaborators or setup steps. It can reduce the knowledge a client needs and give the application a stable use-case-oriented API.

A facade should coordinate a meaningful operation, not become a new God object or absorb domain rules unrelated to the subsystem. It does not necessarily forbid direct subsystem access; if it is intended as a strict boundary, enforce that through module visibility and dependency rules rather than assuming clients will comply.

A `BookingFacade.confirm(request)` might coordinate seat availability, payment authorization, booking persistence, and confirmation delivery behind one use-case call. It simplifies the screen or controller, but should delegate domain rules rather than becoming the new owner of every subsystem detail.

## Flyweight

Flyweight shares intrinsic state—data that is stable and common across many logical objects—while keeping extrinsic state, which varies per use, outside the shared object. A text editor may share glyph shape/font data while each character position and selection belongs to a document occurrence.

The key correctness issue is mutability and identity. Shared intrinsic state should generally be immutable or safely managed; mutable per-use data must not accidentally be stored in a shared flyweight. A factory/cache can intern equivalent intrinsic data, but its memory retention and concurrency behavior need consideration. Use it when repeated objects create a meaningful memory or representation cost.

## Proxy

Proxy implements the same subject contract as a real object while controlling access to it. Common reasons include lazy loading, remote calls, access checks, and resource lifecycle management.

The proxy should preserve the subject's observable contract as far as practical: expected results, errors, timing assumptions where relevant, and ownership. Remote proxies have latency and failure modes that local interfaces may hide; make those differences explicit in the contract. Authorization proxies should fail closed and must not make cache behavior bypass access checks. Use a Proxy for access control around a subject; use an Adapter when the interface itself must change.

A `LazyImage` proxy can implement the same image-view contract as the loaded image, fetching bytes only when `render` is first called. It saves work for images never opened, but its first call has network latency and can fail; callers must not mistake the proxy for a local, infallible object.

## Distinguishing the patterns

Several patterns contain a wrapper or delegation relationship, but their purpose differs:

| Pattern | Primary intent | Client-facing interface |
|---|---|---|
| Adapter | Make an incompatible interface usable | Usually changes to the target interface |
| Decorator | Add responsibilities compositionally | Preserves the component interface |
| Proxy | Control access to a subject | Preserves the subject interface |
| Facade | Simplify interaction with a subsystem | Provides a new, focused interface |
| Bridge | Let abstraction and implementation vary independently | Separates two dimensions |

```mermaid
flowchart LR
    C[Client] --> A[Adapter: translate interface]
    A --> E[External API]
    C2[Client] --> D[Decorator: add behavior]
    D --> S[Component]
    C3[Client] --> P[Proxy: control access]
    P --> S2[Subject]
    C4[Client] --> F[Facade: coordinate subsystem]
    F --> X[Subsystem collaborators]
```

Choose based on the change the relationship is meant to isolate. A wrapper alone does not determine the pattern.


## Worked example: preview a remote document

A preview screen wants a `DocumentSource` that returns document bytes. A vendor SDK may expose different method names, data shapes, and error types; an Adapter translates those into the application's contract. A Proxy can delay the remote fetch until the preview is opened and enforce access checks. A Decorator can add timing or caching while still honoring the same source contract. A Facade may coordinate permission lookup, source access, and preview metadata for the screen.

Do not combine wrappers merely because they all delegate. The adapter changes interface semantics, the proxy controls access, the decorator adds behavior, and the facade gives a new entry point. Preserve the authorization invariant even when cached data is used, and make remote failure visible rather than pretending a local read succeeded. If there is only one direct source and no access or caching concern, the wrappers add cost without benefit.

---

## Chapter check

Use the document-preview example to compare structural roles:

1. Which boundary changes an external API into the contract the application expects?
2. How does a Proxy differ from a Decorator when both wrap the same subject?
3. What state must not be shared by Flyweight instances, and why?

If you can name the client-facing contract and the responsibility each wrapper owns, use [practice exercises](./practice.md) and [interview scenarios](./mock.md) to test the result.
