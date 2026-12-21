# Low-Level Design Learning Path

This directory turns the outline in [`../topics/lld.md`](../topics/lld.md) into a self-paced course. Each numbered module has an overview, lesson notes, and practice prompts. Work through modules in order, or use the roadmap to jump to a topic.

## Three-pass study method

For each lesson, read in three passes:

1. **Find responsibilities:** identify entities, owners, invariants, and public operations.
2. **Study the seams:** compare interfaces and patterns, then ask what changes they isolate.
3. **Walk behavior:** trace a normal call, a boundary case, and a failure or requirement change.

Complete the practice questions before viewing the solutions. Afterward, sketch the design from memory and explain why every class and interface exists.

## Modules

1. [LLD Introduction](01-lld-introduction/README.md)
2. [OOP Fundamentals](02-oop-fundamentals/README.md)
3. [Class Relationships](03-class-relationships/README.md)
4. [Design Principles](04-design-principles/README.md)
5. [SOLID Principles](05-solid-principles/README.md)
6. [UML Diagrams](06-uml-diagrams/README.md)
7. [Design Patterns Introduction](07-patterns-introduction/README.md)
8. [Creational Patterns](08-creational-patterns/README.md)
9. [Structural Patterns](09-structural-patterns/README.md)
10. [Behavioral Patterns](10-behavioral-patterns/README.md)
11. [Architectural and Practical Patterns](11-architecture-practical-patterns/README.md)
12. [Concurrency and Thread Safety](12-concurrency-thread-safety/README.md)
13. [Error Handling and Reliability](13-error-handling-reliability/README.md)
14. [Dependency Management and Extensibility](14-dependency-extensibility/README.md)
15. [Clean Code for LLD](15-clean-code/README.md)
16. [LLD Interview Approach](16-interview-approach/README.md)

## Suggested study loop

1. Read the module overview and lesson notes.
2. Answer the practice prompts without looking up solutions.
3. Sketch the model or write a small implementation.
4. Revisit the design: identify trade-offs, edge cases, and tests.

The examples emphasize reasoning and adaptable design rather than language-specific syntax.
