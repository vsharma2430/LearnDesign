# Observability: Real-World Interview Q&A

## Scenario: Users report slow checkout, but service dashboards look healthy

**Interviewer:** Aggregate request latency is normal, yet some users see long delays. How do you investigate?

**Candidate:** First verify the metric’s population and percentile; the average may hide tail latency or a specific region/client cohort. Use trace IDs to follow the request across gateway, checkout, inventory, payment, and database. Compare p50/p95/p99 duration, errors, saturation, queue age, and dependency latency by bounded dimensions such as region and version.

Check whether instrumentation drops traces or excludes retries. Correlate with deployment and network changes. If a downstream call dominates, use a deadline and isolate the optional/slow path. I would define an SLI around successful checkout completion and latency, then alert on error-budget burn rather than a dashboard threshold alone.

## Scenario: Observability costs grow rapidly

**Interviewer:** Log and metric bills have doubled while traffic is flat.

**Candidate:** Inspect cardinality, duplicate instrumentation, retention, and verbose debug logs. Remove unbounded labels like user IDs, sample repetitive successful events, retain high-value security/audit logs according to policy, and tier historical data. Preserve trace sampling for errors and latency outliers. Validate that cost reductions do not remove incident-critical signals.

## Scenario: Design service SLOs and alerts

**Interviewer:** Propose reliability measures for a public API.

**Candidate:** I would select successful valid requests and latency within a user-relevant threshold, define the denominator and exclusions, and set a target window aligned to product needs. Use fast and slow error-budget burn alerts with clear response actions. Dashboards show RED metrics, resource saturation (USE), dependency health, and deployment version. A runbook includes customer impact, rollback, and escalation.
