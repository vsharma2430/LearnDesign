# Observability: Practice Questions and Answers

## 1. Distinguish SLI, SLO, and SLA.

**Answer:** An SLI is a measurement of a user-relevant outcome; an SLO is the target for that indicator over a period; an SLA is an external commitment with consequences. Define numerator, denominator, window, and exclusions.

## 2. When use RED and USE?

**Answer:** RED (rate, errors, duration) is useful for request-driven services. USE (utilization, saturation, errors) is useful for resources such as CPU, disks, and queues. Golden signals combine latency, traffic, errors, and saturation for service-level overview.

## 3. Why are high-cardinality metric labels harmful?

**Answer:** Each unique label combination creates a time series, consuming memory, storage, and query capacity. User IDs, raw URLs, and request IDs belong in logs/traces rather than metric labels.

## 4. What do p95 and p99 reveal that average latency hides?

**Answer:** Slow-tail experiences. In fan-out systems, a single slow dependency can dominate the request; averages may look healthy while a significant fraction of users time out.

## 5. RUM versus synthetic monitoring?

**Answer:** RUM observes actual user devices/networks and real distributions. Synthetic tests are repeatable probes from controlled locations and can detect availability issues before users arrive. They complement each other.

## 6. What belongs in an actionable alert?

**Answer:** A user-impacting symptom or SLO burn, clear severity/owner, diagnostic context, and a runbook with safe mitigation. Avoid paging for every low-level anomaly without an action.

## 7. How should correlation IDs be used?

**Answer:** Propagate them across requests/logs and traces to connect events. Do not treat them as secrets or authorization; validate format and avoid attacker-controlled high-cardinality metrics.
