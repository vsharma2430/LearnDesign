# Transactions and Concurrency: Real-World Interview Q&A

These scenarios test whether you can translate a vague SQL or database requirement into a precise model and measurable answer.

## 1) Prevent overselling inventory

**Interviewer:** 

**Candidate:** Reserve stock in one transaction with a row or predicate lock and validate available quantity.

**Follow-up to discuss:** Identify assumptions, NULL and duplicate behavior, scale, consistency, and how you would validate the result.

## 2) Diagnose concurrent account updates

**Interviewer:** 

**Candidate:** Check isolation, lost updates, lock waits, and retry policy.

**Follow-up to discuss:** Identify assumptions, NULL and duplicate behavior, scale, consistency, and how you would validate the result.

## 3) Recover from ambiguous commit timeout

**Interviewer:** 

**Candidate:** Use idempotency and a transaction status lookup before retry.

**Follow-up to discuss:** Identify assumptions, NULL and duplicate behavior, scale, consistency, and how you would validate the result.

## 4) Explain a deadlock

**Interviewer:** 

**Candidate:** Inspect lock order and shorten transactions; add retry for only retryable conflicts.

**Follow-up to discuss:** Identify assumptions, NULL and duplicate behavior, scale, consistency, and how you would validate the result.
