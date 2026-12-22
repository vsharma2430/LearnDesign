# Network Foundations: Mock Interview

**Q1: A user says “the internet is down.” How would you investigate?**  
Start by testing scope and layers. Check physical/link status and local addressing, then gateway reachability, DNS resolution, routing, and an application endpoint. Distinguish one unreachable host from a complete outage; never assume the DNS or internet is at fault.

**Q2: Is MAC addressing enough to communicate over the internet?**  
No. MAC addresses are link-local identifiers. Internet routing requires IP addressing and forwarding tables to choose the next network, followed by a new link-layer destination for each hop.

**Q3: Why separate switch and router functions?**  
It reduces broadcast-domain scope and gives separate policy domains. Switches scale efficient local delivery; routers make forwarding decisions between IP networks and can filter, NAT, or apply routing policy.

**Q4: During a packet trace, is the destination MAC the server's MAC near the source?**  
Usually no. It is commonly the local gateway's MAC. The destination MAC changes at each link, while the IP destination remains the server until NAT or a tunnel changes an intermediate packet.

**Q5: HTTP is at layer 7 and Ethernet at layer 2. Why would knowing that help debugging?**  
It narrows likely causes. HTTP 400/500 signals application behavior, TCP timeouts indicate transport/reachability, IP routing failures indicate network reachability, and ARP/link errors indicate a local network problem.

**Follow-up: What information is visible in an HTTPS trace?**  
A packet capture shows IPs, TCP sequence behavior, TLS metadata, and timing, but not encrypted HTTP content unless endpoint decryption or diagnostic logs are available.

**Q6: What trade-off is introduced by a mesh topology?**  
It offers redundancy and multiple paths but costs more, has more failure points, and requires routing decisions or link-state management.
