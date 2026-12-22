# IP Addressing and Routing: Mock Interview

**Q1: An application uses `10.20.30.40` and times out to another environment. What first and next?**  
Confirm whether private addressing is reachable in that environment; RFC1918 ranges do not imply internet reachability. Check source/destination subnets, routes, VPN, ACL/firewall, and NAT.

**Q2: The network has 200 hosts. Why not simply pick a /24?**  
It works for up to 254 addresses in one IPv4 subnet, but broadcast/L2 scale, growth, policy, and reserved cloud addresses also matter. Subnet per function and failure domain rather than only raw host count.

**Q3: Two routes match a destination. How is forwarding decided?**  
Longest-prefix match first, then protocol preference and metric policy where applicable. A more specific route directs only the matching destination range.

**Q4: We added NAT. Why can services behind it still be unreachable?**  
Outbound source NAT is not public inbound destination mapping. The gateway needs a destination NAT/load-balancer rule and must maintain port mappings; DNS and firewall rules must publish only the intended endpoint.

**Q5: IPv6 removes NAT. Does that mean every service is secure?**  
No. NAT was never an access-control design. IPv6 still needs routing ACLs, host firewalls, least-privilege exposure, and monitoring.

**Q6: DNS returns two addresses while only one works. What might explain it?**  
Different routing or reachability domains, stale DNS, one unhealthy server, split-horizon answers, or IPv6/Happy Eyeballs behavior. The client should handle fallback and TTL expiry; the system should remove unhealthy records.

**Scenario follow-up:**  
If a packet is captured by a public router, why might source IP still differ from the original host? Source NAT rewrites private source addresses. A packet capture at the destination can reveal the NAT public identity and should be correlated using NAT/gateway logs.
