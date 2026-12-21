# SQL Joins: Real-World Interview Q&A

These scenarios test whether you can translate a vague SQL or database requirement into a precise model and measurable answer.

## 1) List customers with order count

**Interviewer:** 

**Candidate:** Use LEFT JOIN and COUNT(o.id), not COUNT(*) for unmatched rows.

**Follow-up to discuss:** Identify assumptions, NULL and duplicate behavior, scale, consistency, and how you would validate the result.

## 2) Compare employee-manager hierarchy

**Interviewer:** 

**Candidate:** Use a self join and LEFT JOIN for missing managers.

**Follow-up to discuss:** Identify assumptions, NULL and duplicate behavior, scale, consistency, and how you would validate the result.

## 3) Avoid duplicate join records

**Interviewer:** 

**Candidate:** State key uniqueness and add relationship-level facts instead of DISTINCT.

**Follow-up to discuss:** Identify assumptions, NULL and duplicate behavior, scale, consistency, and how you would validate the result.

## 4) Reconcile two datasets

**Interviewer:** 

**Candidate:** Use FULL JOIN and compare unmatched keys.

**Follow-up to discuss:** Identify assumptions, NULL and duplicate behavior, scale, consistency, and how you would validate the result.
