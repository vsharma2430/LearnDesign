# Relational Database Design: Real-World Interview Q&A

These scenarios test whether you can translate a vague SQL or database requirement into a precise model and measurable answer.

## 1) Model an e-commerce catalog

**Interviewer:** 

**Candidate:** Entities include product, variant, category, inventory, and many-to-many category assignment.

**Follow-up to discuss:** Identify assumptions, NULL and duplicate behavior, scale, consistency, and how you would validate the result.

## 2) Choose primary keys

**Interviewer:** 

**Candidate:** Use stable surrogate keys for entities and add unique constraints for business identifiers.

**Follow-up to discuss:** Identify assumptions, NULL and duplicate behavior, scale, consistency, and how you would validate the result.

## 3) Fix a normalized 3NF table

**Interviewer:** 

**Candidate:** Move transitive attributes to their own referenced entity.

**Follow-up to discuss:** Identify assumptions, NULL and duplicate behavior, scale, consistency, and how you would validate the result.

## 4) Justify a denormalized report table

**Interviewer:** 

**Candidate:** Explain measured read cost, refresh cadence, stale-data rules, and reconciliation.

**Follow-up to discuss:** Identify assumptions, NULL and duplicate behavior, scale, consistency, and how you would validate the result.
