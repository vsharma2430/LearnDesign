# System Design Interview Preparation

## Chapter orientation

> **The design question:** How can you make a defensible design under time pressure when requirements are incomplete and the interviewer can change constraints?

Treat the interview as a collaborative investigation. Move from user goals to measurable constraints, then to data flow and the first bottleneck. A useful answer exposes assumptions and changes depth when the evidence or interviewer’s priorities change.

### Chapter map

1. **A repeatable interview structure** — Clarify scope, estimate scale, and sketch a coherent baseline.
2. **Bottlenecks and trade-off justification** — Trace critical paths and explain alternatives with evidence.
3. **Communication and case-study practice** — Narrate decisions and adapt the design when assumptions change.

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

## Worked example: A URL-shortener prompt becomes a capacity question

Start by asking whether links expire, whether redirects must be globally low-latency, and how much abuse protection is required. Estimate reads versus writes before choosing a storage and cache strategy. If the interviewer raises redirect volume, revisit the read path; if links need strong uniqueness, revisit ID generation and write coordination.

| Interview move | Useful output | Avoid |
|---|---|---|
| Clarify and estimate | Explicit assumptions and dominant workload. | A long questionnaire or false precision. |
| Deep dive and compare | One critical path, one failure, and a revisit trigger. | A diagram full of components without data flow. |

---

## Chapter check

Before moving on, answer these questions without relying on the wording of the lesson:

1. What assumptions would you clarify before designing a URL shortener?
2. How do rough estimates change a storage or caching choice?
3. Give a concise “given X, choose Y because Z; the cost is C” explanation.

A strong interview design is a sequence of justified decisions, not a memorized reference diagram. Use [practice exercises](./practice.md) for drills and [mock interviews](./mock.md) for timed discussion.
