# Database Fundamentals and Architecture: Real-World Interview Q&A

These scenarios test whether you can translate a vague SQL or database requirement into a precise model and measurable answer.

## 1) Choose a database for an invoicing platform

**Interviewer:** 

**Candidate:** Use relational SQL for transactions, constraints, relationships, and exact reporting. Separate OLAP ingestion from the write service if reporting becomes expensive.

**Follow-up to discuss:** Identify assumptions, NULL and duplicate behavior, scale, consistency, and how you would validate the result.

## 2) Explain an outage in a distributed deployment

**Interviewer:** 

**Candidate:** Clarify partition behavior and whether the system refuses writes or serves stale reads.

**Follow-up to discuss:** Identify assumptions, NULL and duplicate behavior, scale, consistency, and how you would validate the result.

## 3) Defend or reject ACID claims

**Interviewer:** 

**Candidate:** Ask about isolation, constraint scope, commit acknowledgment, replica durability, and failure definitions.

**Follow-up to discuss:** Identify assumptions, NULL and duplicate behavior, scale, consistency, and how you would validate the result.

## 4) Separate OLTP and OLAP

**Interviewer:** 

**Candidate:** Keep normalized operational tables; stream or batch approved changes into an analytical store.

**Follow-up to discuss:** Identify assumptions, NULL and duplicate behavior, scale, consistency, and how you would validate the result.
