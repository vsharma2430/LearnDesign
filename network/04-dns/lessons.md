# DNS

## Chapter orientation

> **The central question:** How does DNS resolve names to records and what consistency does that resolution provide?

Separate lookup delegation, caching, record semantics, TTL, and propagation from the routing that follows resolution.

## Why DNS exists

DNS is a distributed, hierarchical system that translates names into resource records, primarily A/AAAA addresses and service metadata. Names are easier for humans and allow infrastructure addresses to change. DNS is namespace and lookup infrastructure; routing still happens through IP.

## Hierarchy

The DNS namespace is a tree. The **root** points resolvers to top-level domain servers. TLD servers point to authoritative servers for a registered zone, and authoritative servers answer records from delegated zones. An organization owns or administers its authoritative zone data.

```mermaid
flowchart LR
    C["Stub resolver"] --> R["Recursive resolver"]
    R --> Root["Root"]
    Root --> TLD[".com TLD"]
    TLD --> Auth["example.com authoritative"]
    Auth --> R
    R --> C
```

**Recursive resolvers** do lookup work on behalf of clients and cache answers. **Stub resolvers** in operating systems or libraries send queries to configured recursive resolvers. **Authoritative servers** answer their configured zones rather than finding answers throughout the internet.

In a purely iterative model, the recursive resolver follows referrals: root, TLD, authoritative. In recursive resolution, a resolver accepts responsibility and performs referrals; the final answer may be recursive to the client-facing stub or cached.

## Resolution flow

Example lookup for `api.example.com`:

1. The application asks the OS stub resolver.
2. The stub contacts the configured recursive resolver.
3. The resolver checks its cache.
4. On a cache miss, it queries root and follows the `.com` and `example.com` referrals.
5. The authoritative server for `example.com` answers the `api` record or delegation/NXDOMAIN.
6. The resolver caches by TTL and returns an answer to the stub.

Negative answers may be cached using SOA TTL/NSEC state, so NXDOMAIN timing should be considered during migration. A host's DNS library, OS cache, recursive resolver, and browser cache can have separate TTL behavior.

## Records

| Record | Purpose | Example |
|---|---|---|
| A | IPv4 address | `api 300 IN A 192.0.2.10` |
| AAAA | IPv6 address | `api 300 IN AAAA 2001:db8::10` |
| CNAME | Alias to another name | `www CNAME app.example.com` |
| MX | Mail exchange and priority | `10 mail.example.com` |
| TXT | Arbitrary verification/policy text | SPF, ownership, security |
| NS | Authoritative name servers for zone/delegation | `example.com NS ns1...` |
| SOA | Zone administration/serial/negative cache fields | Start of authority |
| SRV | Service, transport, port and target | `_https._tcp.example.com` |
| CAA | CAs allowed to issue certificates | Domain issuance policy |

A CNAME cannot generally coexist with other data for the same owner name. DNSSEC uses signatures and chain of trust to validate integrity, but its absence or misconfiguration can block resolution when validation is enabled.

## Caching and TTL

TTL defines how long a resolver may cache a positive or negative answer. Low TTL supports rapid change but increases query load and cache misses. High TTL improves cache efficiency but delays migration or failover. TTL is not a guaranteed deletion time from already distributed caches.

Use staged records and lower TTL before planned changes, validate authoritative data and delegation, preserve old endpoints during transition, and account for clients that ignore or exceed TTL. Round-robin A/AAAA lists provide load distribution but are not health checks or session affinity. DNS-based failover remains dependent on cache, client behavior, and probe quality.

