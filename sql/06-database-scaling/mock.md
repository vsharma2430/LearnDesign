# Database Scaling: Real-World Interview Q&A

These scenarios test whether you can translate a vague SQL or database requirement into a precise model and measurable answer.

## 1) Scale reads

**Interviewer:** 

**Candidate:** Add replicas but define lag, primary read-after-write behavior, and failover.

**Follow-up to discuss:** Identify assumptions, NULL and duplicate behavior, scale, consistency, and how you would validate the result.

## 2) Partition one-billion-row events

**Interviewer:** 

**Candidate:** Use an access-aligned range key and retention policy.

**Follow-up to discuss:** Identify assumptions, NULL and duplicate behavior, scale, consistency, and how you would validate the result.

## 3) Shard a multi-tenant app

**Interviewer:** 

**Candidate:** Choose tenant or stable account key and describe cross-tenant queries.

**Follow-up to discuss:** Identify assumptions, NULL and duplicate behavior, scale, consistency, and how you would validate the result.

## 4) Handle a hot tenant

**Interviewer:** 

**Candidate:** Isolate/rate-limit or split the tenant with routing, rather than relying on normal hash balance.

**Follow-up to discuss:** Identify assumptions, NULL and duplicate behavior, scale, consistency, and how you would validate the result.
