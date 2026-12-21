# Advanced Security: Practice Questions and Answers

## 1. What does TLS protect?

**Answer:** Confidentiality and integrity of data in transit and authentication of the endpoint according to certificate validation. It does not authorize the user or secure plaintext stored after termination.

## 2. RBAC versus least privilege?

**Answer:** RBAC assigns permissions through roles. Least privilege is a principle requiring the narrowest necessary access; it constrains role scope and assignments. Resource and tenant authorization may need attributes beyond broad roles.

## 3. How prevent SQL injection?

**Answer:** Use parameterized queries/prepared statements, avoid string concatenation for values, validate inputs, and give application database accounts minimal permissions. Escaping alone is error-prone.

## 4. Distinguish XSS, CSRF, and SSRF.

**Answer:** XSS injects script into a user’s browser; CSRF tricks an authenticated browser into making an unwanted request; SSRF abuses a server’s ability to fetch attacker-chosen destinations. Use context-safe output encoding, CSRF tokens/SameSite/origin checks, and strict outbound destination controls respectively.

## 5. What does zero trust mean?

**Answer:** Continuously verify identity, device/context, and authorization rather than trusting network location. It is an architecture principle, not a single gateway or product.

## 6. What should a threat model contain?

**Answer:** Assets, actors, entry points, trust boundaries, abuse cases, likelihood/impact, mitigations, and residual risk. Revisit when data flows or dependencies change.

## 7. How do you rotate a secret safely?

**Answer:** Support overlap between old/new credentials, update consumers, verify successful use, then revoke the old key. Audit access and have a recovery plan; short-lived credentials reduce exposure duration.

## 8. What belongs in audit logs?

**Answer:** Actor/service identity, action, resource, timestamp, outcome, and context necessary for investigation. Protect integrity/access and avoid recording secrets or excessive PII.
