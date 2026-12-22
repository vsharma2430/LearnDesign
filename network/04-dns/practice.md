# DNS: Practice

## Answer key

### 1. Why use DNS rather than hard-code IP addresses?
Names provide stable identifiers while backend infrastructure changes, and DNS can distribute names across addresses or regions.

### 2. What is the difference between recursive and iterative resolution?
An iterative server gives referrals and expects the requester to continue; a recursive resolver continues lookup on behalf of the stub and returns an answer or failure.

### 3. What does TTL control?
How long caches may reuse a DNS answer. It does not delete the answer from caches at exactly the TTL instant.

### 4. Which records map IPv4 and IPv6?
A maps IPv4; AAAA maps IPv6.

### 5. Why might a deleted DNS record still resolve?
A resolver or library cache may retain the answer until TTL expiry or a negative-cache policy.

### 6. Can DNS load-balance perfectly?
No. Records are cached and clients choose addresses differently; DNS lacks real-time liveness and request affinity guarantees.

### 7. What is authoritative DNS used for?
Serving records for the zones delegated to that DNS server.

## Exercises

1. Trace a lookup for `shop.example.com` through root, `.com`, and authoritative servers.
2. Compare 60-second and 24-hour TTL for an imminent IP migration.
3. Explain why `www CNAME app.example.com` is different from an A record.
4. Name two causes for NXDOMAIN that are not a missing DNS record.
5. Diagram a browser, stub resolver, recursive resolver, and authoritative server interaction.
