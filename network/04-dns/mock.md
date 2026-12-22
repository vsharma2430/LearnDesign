# DNS: Mock Interview

**Q1: A new deployment is unreachable after DNS points to its IP. How do you troubleshoot?**  
Verify authoritative answer and TTL, query from relevant networks, distinguish A/AAAA and resolver split-horizon behavior, check propagation/cache, confirm routing/firewall, and test the IP directly. DNS success is only the first step.

**Q2: Trace a user request to `www.example.com`.**  
The OS stub asks a recursive resolver. The resolver cache, if absent, follows root → TLD → authoritative referral. The authoritative answer is cached and returned. The browser then opens the IP's network connection.

**Q3: Recursive vs iterative: who performs the work?**  
The recursive resolver performs referrals for the stub and returns a final answer. Iterative responses tell a resolver which server to query next.

**Q4: We switched A records but traffic still hits the old server. Why?**  
Existing resolver caches, application caches, browser caches, and libraries can retain old answers until TTL expiry. Connection pooling or health state may also keep traffic on old instances.

**Q5: When should TTL be lowered?**  
Before migrations or planned failovers. Lower it enough for cache turnover, but assess resolver cache and query volume. Lower TTL does not remove stale caches already created with an old TTL.

**Q6: DNS round robin returns three addresses. Is it a load balancer?**  
It is a coarse distribution mechanism, not application-aware load balancing. It can include bad addresses and has no request health, session affinity, or queue awareness.

**Follow-up: How does DNS affect HTTPS?**  
The client resolves the hostname, then validates the TLS certificate for that name and connects by IP. A DNS answer for a malicious or compromised domain is separate from certificate trust.
