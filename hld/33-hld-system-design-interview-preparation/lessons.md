# System Design Interview Preparation

A system design interview evaluates how you reason through an underspecified problem, not whether you recall a canonical diagram. Make assumptions visible, prioritize the core user journey, and adapt depth to the interviewer’s signals.

## 1. A repeatable interview structure

1. Clarify users, functional scope, exclusions, and success criteria.
2. Set non-functional goals: scale, latency, availability, consistency, privacy, and cost.
3. Estimate order-of-magnitude traffic, storage, bandwidth, and peak-to-average ratio.
4. Define APIs and core data model, then sketch the high-level components.
5. Walk read/write paths and identify the first likely bottlenecks.
6. Deep-dive one or two critical areas, including failure and recovery.
7. Compare alternatives and state assumptions that would change the design.

Requirement clarification should produce decisions, not a long questionnaire. If an unknown is not critical, state a reasonable assumption and proceed. Capacity estimation should show units and rough calculations; precision is less important than revealing which resource dominates.

## 2. Bottlenecks and trade-off justification

Trace a request end-to-end. Estimate QPS, data growth, fan-out, cacheability, and database working set. Ask whether the system is CPU-, memory-, I/O-, network-, lock-, or dependency-bound. Averages conceal burst and tail behavior; consider peak traffic and p95/p99 latency.

Justify choices with workload fit: access patterns for storage, consistency for invariants, async queues for slow work, and partition keys for load distribution. Identify failure behavior and operational burden. Common mistakes include premature microservices, ignoring authorization/data lifecycle, treating retries as harmless, omitting idempotency, and drawing components without explaining data flow.

| Interview phase | Evidence of good reasoning | Common failure |
|---|---|---|
| Clarify | Scope and measurable constraints | Designing before knowing requirements |
| Estimate | Units, peak assumptions, dominant costs | False precision or no estimates |
| Architecture | Clear ownership and data flow | Buzzword-heavy box diagram |
| Deep dive | Bottlenecks and failure handling | Happy-path-only design |
| Trade-offs | Alternatives and revisit conditions | Claiming one approach is universally best |

## 3. Communication and case-study practice

Narrate decisions as “Given X, I choose Y because Z; the cost is C.” Invite correction when assumptions materially affect the design. Keep a diagram legible and label synchronous versus asynchronous paths. End by summarizing the critical guarantees, risks, and next scaling step.

```mermaid
flowchart LR
    R[Requirements] --> E[Estimate]
    E --> A[Architecture]
    A --> D[Deep dive]
    D --> F[Failures and trade-offs]
    F --> S[Summarize guarantees]
```

Practice end-to-end cases such as URL shortening, feeds, chat, rate limiting, order processing, and analytics. For each, change one constraint—write rate, global consistency, retention, or cost—and explain what changes. See [practice.md](./practice.md) for drills and [mock.md](./mock.md) for interviewer-led cases.
