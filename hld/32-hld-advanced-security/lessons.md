# Advanced Security

## Chapter orientation

> **The design question:** Which assets, trust boundaries, and abuse cases matter, and what layered controls reduce their impact?

Security is a chain of checks around identity, transport, data, and operations—not a perimeter product. Threat modeling asks what an attacker or mistake could reach, while least privilege limits the damage if one credential or component is compromised.

### Chapter map

1. **Transport, identity, and secrets** — Protect communication and constrain credential scope and lifetime.
2. **Zero trust and common web risks** — Validate each request and address risks at the relevant boundary.
3. **Threat modeling and operations** — Track residual risk, detection, and recovery throughout change.

Security design begins with assets, trust boundaries, threat actors, and impact. Apply defense in depth and least privilege; do not rely on one perimeter control or treat encryption as a substitute for authorization.

## 1. Transport, identity, and secrets

TLS authenticates endpoints and protects confidentiality/integrity in transit. A handshake negotiates protocol parameters and establishes session keys; certificates bind public keys to identities and require validation, renewal, and revocation planning. TLS termination at a proxy protects client-to-edge traffic, but internal hops need their own transport security and identity.

RBAC maps permissions to roles, which are assigned to users or service identities. Keep roles narrow and review role explosion; use attributes/context when decisions depend on resource or tenant. The principle of least privilege grants only necessary actions and scope. Secrets management stores credentials in a controlled system with access policy, audit, rotation, and recovery. Token rotation reduces exposure lifetime; revocation may require short-lived tokens, deny lists, key rotation, or introspection depending on the token type.

SAML provides federated browser SSO through signed assertions and metadata/trust configuration. Validate issuer, audience, destination, time conditions, signatures, and replay protections. Encryption at rest protects stored media but key custody and access remain essential; envelope encryption uses a data key protected by a key-encryption key and supports rotation.

## 2. Zero trust and common web risks

Zero trust means continuously verifying identity, device/context, and authorization rather than trusting network location. It is an architecture principle, not a product. SQL injection is prevented with parameterized queries and least-privilege DB accounts. XSS requires context-aware output encoding, safe templating, and CSP as defense in depth. CSRF protections bind state-changing requests to user intent (SameSite cookies, anti-CSRF tokens, origin checks). SSRF defenses constrain destinations, resolve DNS safely, block metadata/internal ranges, and validate redirects.

WAF rules can filter known malicious traffic but do not replace application validation. DDoS protection combines upstream absorption, rate limits, caching, admission control, and graceful degradation. Audit logs should capture security-relevant actor/action/resource/outcome with integrity protection and careful PII handling. Data masking minimizes sensitive exposure in test, support, and analytics systems.

```mermaid
flowchart TD
    A[Threat model assets and trust boundaries] --> B[Identity and least privilege]
    B --> C[Secure transport and data]
    C --> D[Validate and authorize every request]
    D --> E[Audit and detect]
    E --> F[Respond, rotate, recover]
```

| Control | Protects | Does not replace |
|---|---|---|
| TLS | Network confidentiality/integrity and endpoint identity | Authorization or safe application logic |
| RBAC | Role-based permission decisions | Resource/tenant checks if roles are too broad |
| WAF | Some common request patterns and volumetric filtering | Secure coding and business validation |
| Encryption at rest | Data exposure from media loss | Key security and access control |
| Audit logging | Accountability and investigation | Real-time prevention |

## 3. Threat modeling and operations

Threat modeling identifies assets, entry points, trust boundaries, abuse cases, mitigations, and residual risk. Revisit after architecture changes. Protect audit pipelines from tampering, restrict retention, alert on high-risk access, and rehearse credential compromise response. See [practice.md](./practice.md) and [mock.md](./mock.md).

## Worked example: A service credential is exposed in an operational log

If a service token appears in a log, encryption of the database does not revoke it. The response needs to contain the credential, rotate or revoke it, review audit events for its use, and prevent sensitive values from being logged again. Short token lifetimes and narrow scopes limit the window and reachable operations.

| Control | Reduces | Does not replace |
|---|---|---|
| Short-lived scoped credential | Exposure duration and available actions. | Detection, revocation, and safe secret handling. |
| Audit trail | Time to identify use and impact. | Preventive authorization checks. |

---

## Chapter check

Before moving on, answer these questions without relying on the wording of the lesson:

1. What does TLS protect, and what does it not authorize?
2. Why can a valid identity token still be unsafe to accept for a particular resource?
3. Which response steps follow a credential exposure?

For each threat, identify prevention, detection, containment, and recovery; no single layer carries the entire guarantee. Use [practice exercises](./practice.md) and [interview scenarios](./mock.md) to test the model.
