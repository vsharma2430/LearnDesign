# SQL Filtering and Aggregation: Real-World Interview Q&A

These scenarios test whether you can translate a vague SQL or database requirement into a precise model and measurable answer.

## 1) Find departments with more than ten employees

**Interviewer:** 

**Candidate:** Filter source when possible, group department, and HAVING COUNT(*) > 10.

**Follow-up to discuss:** Identify assumptions, NULL and duplicate behavior, scale, consistency, and how you would validate the result.

## 2) Compute average without including NULL

**Interviewer:** 

**Candidate:** Explain whether all-NULL groups should be excluded or set to 0.

**Follow-up to discuss:** Identify assumptions, NULL and duplicate behavior, scale, consistency, and how you would validate the result.

## 3) Debug inflated revenue

**Interviewer:** 

**Candidate:** Check joins for fact multiplication and use preaggregation if needed.

**Follow-up to discuss:** Identify assumptions, NULL and duplicate behavior, scale, consistency, and how you would validate the result.

## 4) Report category percentages

**Interviewer:** 

**Candidate:** Use group aggregate and window or separate join with a consistent denominator.

**Follow-up to discuss:** Identify assumptions, NULL and duplicate behavior, scale, consistency, and how you would validate the result.
