# Advanced Security: Real-World Interview Q&A

## Scenario: Secure an internal service platform

**Interviewer:** Services currently trust traffic from the corporate network. How would you move toward zero trust?

**Candidate:** Assign workload identities and authenticate service-to-service connections, using mTLS where appropriate. Authorization is checked per operation/resource and includes tenant context; network location alone is insufficient. Secrets come from a managed store with short-lived credentials and rotation. Restrict egress and ingress, audit privileged actions, and instrument policy decisions.

Roll out in stages: inventory service identities, establish policy in observe mode, remediate unknown callers, then enforce with rollback. Ensure health checks and emergency access are separately controlled and audited. Monitor denied requests, certificate expiry, identity failures, and policy drift.

## Scenario: SSRF risk in a URL preview feature

**Interviewer:** Users submit a URL, and the server fetches metadata. How do you protect it?

**Candidate:** Validate scheme and destination, block loopback, private, link-local, and cloud metadata ranges, and re-check the resolved IP at connection time to mitigate DNS rebinding. Disable or constrain redirects, cap response size/time, use an egress proxy or allowlist, and isolate the fetcher from sensitive networks. Do not rely on string-prefix validation alone.

## Scenario: Respond to a leaked service token

**Interviewer:** A service credential appears in a build log.

**Candidate:** Treat it as compromised: revoke/rotate it, identify scope and access logs, assess affected resources, and contain suspicious sessions. Remove it from logs/repositories and prevent recurrence with secret scanning and redaction, but do not assume deletion removes copies. Use short-lived scoped credentials and test rotation procedures.
