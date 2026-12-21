# Indexing: Real-World Interview Q&A

These scenarios test whether you can translate a vague SQL or database requirement into a precise model and measurable answer.

## 1) Improve a slow account history query

**Interviewer:** 

**Candidate:** Design `(account_id, created_at)` for equality plus range and consider covering access.

**Follow-up to discuss:** Identify assumptions, NULL and duplicate behavior, scale, consistency, and how you would validate the result.

## 2) Explain why an index has no effect

**Interviewer:** 

**Candidate:** Inspect predicate shape, selectivity, casts, and plan estimates.

**Follow-up to discuss:** Identify assumptions, NULL and duplicate behavior, scale, consistency, and how you would validate the result.

## 3) Design indexes for an active-task screen

**Interviewer:** 

**Candidate:** Use status/priority and sort predicates; compare composite versus separate indexes.

**Follow-up to discuss:** Identify assumptions, NULL and duplicate behavior, scale, consistency, and how you would validate the result.

## 4) Remove an unused index

**Interviewer:** 

**Candidate:** Measure workload, dependencies, write cost, and query plans before dropping.

**Follow-up to discuss:** Identify assumptions, NULL and duplicate behavior, scale, consistency, and how you would validate the result.
