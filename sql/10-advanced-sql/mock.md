# Advanced SQL: Real-World Interview Q&A

These scenarios test whether you can translate a vague SQL or database requirement into a precise model and measurable answer.

## 1) Find customers who placed no order

**Interviewer:** 

**Candidate:** Use NOT EXISTS or a left join with null check.

**Follow-up to discuss:** Identify assumptions, NULL and duplicate behavior, scale, consistency, and how you would validate the result.

## 2) Report running monthly revenue

**Interviewer:** 

**Candidate:** Use window SUM partitioned and ordered; choose reset boundaries.

**Follow-up to discuss:** Identify assumptions, NULL and duplicate behavior, scale, consistency, and how you would validate the result.

## 3) Return latest event per device

**Interviewer:** 

**Candidate:** Use ROW_NUMBER partitioned by device and ordered by timestamp plus stable ID.

**Follow-up to discuss:** Identify assumptions, NULL and duplicate behavior, scale, consistency, and how you would validate the result.

## 4) Design a recursive organization report

**Interviewer:** 

**Candidate:** Use recursive CTE with depth/cycle protection.

**Follow-up to discuss:** Identify assumptions, NULL and duplicate behavior, scale, consistency, and how you would validate the result.
