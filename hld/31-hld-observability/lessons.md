# Observability

Observability is the ability to infer system behavior from outputs. Monitoring checks known conditions; observability also helps investigate unexpected ones. Instrument for user-visible outcomes and operational questions, while controlling sensitive data and cardinality.

## 1. Logs, metrics, and traces

Logs are timestamped events useful for detailed context. Use structured fields, consistent severity, service/version/environment, and request or trace identifiers. Avoid secrets and unnecessary personal data; redact at ingestion and constrain access/retention. Log aggregation centralizes search and retention, but sampling and indexing policies are needed to control cost.

Metrics are numeric time series. Counters track totals, gauges current values, and histograms distributions. Labels should be bounded; user IDs and raw URLs create unbounded cardinality. Distributed traces link spans across services to show critical paths, but sampling, trace context propagation, and clock skew affect completeness and interpretation. Correlation IDs let logs/events be joined, but are not authentication tokens.

## 2. SLOs, alerting, and diagnostic frameworks

An SLI is a measured user-relevant indicator such as successful request ratio or latency. An SLO is an internal target over a window; an SLA is a promise with business consequences. Define eligibility, denominator, window, and exclusions precisely. Error budgets quantify tolerated bad events and help balance feature work with reliability work.

Alert on actionable symptoms and burn rate rather than every low-level anomaly. A dashboard should answer “is the service healthy?” and “where is it failing?” A runbook provides diagnostic steps, ownership, and safe mitigations. Golden signals emphasize latency, traffic, errors, and saturation. RED focuses on Rate, Errors, Duration for services; USE focuses on Utilization, Saturation, Errors for resources. Percentiles expose tail latency that averages hide.

| Framework | Lens | Useful for |
|---|---|---|
| Golden signals | Latency, traffic, errors, saturation | Service health overview |
| RED | Rate, errors, duration | Request-driven services |
| USE | Utilization, saturation, errors | Infrastructure/resource bottlenecks |
| SLI/SLO/error budget | User outcome and reliability target | Prioritization and alerting |

## 3. User experience signals and operations

Real User Monitoring (RUM) measures actual client behavior across devices and networks; synthetic monitoring runs scripted probes from known locations. RUM shows actual distribution, while synthetics offer repeatable availability checks and can detect failures before users arrive. Use both where justified, and segment carefully without collecting excessive personal data.

```mermaid
flowchart LR
    S[Service instrumentation] --> L[Logs]
    S --> M[Metrics]
    S --> T[Traces]
    L --> C[Correlation / investigation]
    M --> A[SLO alert]
    T --> C
    A --> R[Runbook and response]
```

Instrument queue age, dependency health, saturation, deployment version, and business outcomes. Review alert noise, missing spans, dropped logs, and cost as part of observability quality. See [practice.md](./practice.md) and [mock.md](./mock.md).
