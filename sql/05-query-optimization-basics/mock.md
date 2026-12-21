# Query Optimization Basics: Real-World Interview Q&A

These scenarios test whether you can translate a vague SQL or database requirement into a precise model and measurable answer.

## 1) Review a slow dashboard query

**Interviewer:** 

**Candidate:** Inspect plan, I/O, locks, joins, sort, and cardinality.

**Follow-up to discuss:** Identify assumptions, NULL and duplicate behavior, scale, consistency, and how you would validate the result.

## 2) Fix a non-sargable date filter

**Interviewer:** 

**Candidate:** Replace `YEAR(date_col) = 2025` with an inclusive start/exclusive-end range.

**Follow-up to discuss:** Identify assumptions, NULL and duplicate behavior, scale, consistency, and how you would validate the result.

## 3) Choose join strategy

**Interviewer:** 

**Candidate:** Explain expected rows and engine evidence rather than naming one universally.

**Follow-up to discuss:** Identify assumptions, NULL and duplicate behavior, scale, consistency, and how you would validate the result.

## 4) Optimize pagination

**Interviewer:** 

**Candidate:** Use keyset cursor instead of deep OFFSET and include stable ordering.

**Follow-up to discuss:** Identify assumptions, NULL and duplicate behavior, scale, consistency, and how you would validate the result.
