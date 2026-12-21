# System Design Interview Preparation: Practice Q&A

## 1. What should you clarify before drawing an architecture?

**Answer:** Core user actions, scope/exclusions, scale, latency/availability, consistency, retention, privacy, and cost constraints. If an unknown is not critical, state an assumption and proceed.

## 2. How do you estimate request volume?

**Answer:** Start with user/activity assumptions, calculate average requests per second, then apply a peak-to-average factor. Show units and identify the dominant workload; precision is less important than transparent reasoning.

## 3. How do you identify the first bottleneck?

**Answer:** Trace the critical path and compare per-stage throughput/latency with expected peak demand. Check CPU, I/O, network, connection pools, locks, partitions, and dependency limits. Avoid optimizing a guessed bottleneck.

## 4. What makes a trade-off explanation convincing?

**Answer:** Name the requirement, compare viable alternatives, state the chosen option’s benefit and cost, explain failure behavior, and identify what evidence would trigger a change.

## 5. How do you handle a question you cannot fully resolve?

**Answer:** State the uncertainty and assumptions, propose a safe baseline, describe options and consequences, and ask which constraint the interviewer wants to prioritize. Do not hide uncertainty behind a buzzword.

## 6. What are common system design mistakes?

**Answer:** Jumping to microservices, ignoring access patterns and failure modes, assuming retries are harmless, drawing unexplained components, over-indexing on precise estimates, and failing to state trade-offs.

## 7. How should you use the whiteboard?

**Answer:** Label component responsibilities, data ownership, and sync/async paths. Keep the diagram readable and evolve it as requirements change rather than drawing every possible subsystem at once.
