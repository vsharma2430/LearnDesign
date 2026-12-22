# Network Foundations: Practice

## Answer key

### 1. What is the difference between a network protocol and a network application?
A protocol is the agreed rule for encoding, exchanging, and interpreting messages. An application is software that fulfills a user or system purpose and may use several protocols.

### 2. Why does a router forward packets rather than frames across the internet?
Routers operate at the network layer; packets carry IP addresses that identify endpoints across independent networks. Frames are link-specific and terminate at each LAN or WAN link.

### 3. Which OSI responsibilities are combined in TCP/IP?
TCP/IP generally combines application-facing presentation and session concerns into the Application layer, while its IP Internet layer corresponds mainly to OSI Network.

### 4. What happens during encapsulation?
Application data is wrapped with headers as it descends through transport, internet, and link layers. The final Ethernet frame contains the IP packet and transport segment inside.

### 5. When is a switch preferable to a router?
Use a switch to connect devices within one broadcast/L2 domain. Use a router to connect different IP networks or enforce routed policy between them.

### 6. Why can a packet's source IP remain the same while MAC addresses change?
IP identifies the end-to-end source and destination. MAC identifies the current link's sender and next-hop receiver, so Ethernet addresses are rewritten at each routed hop.

### 7. A frame-size limit is also called MTU. Why can this matter at routers?
Packets larger than an outgoing link MTU may need fragmentation or must trigger ICMP “packet too big”/Path MTU Discovery. Fragmentation has overhead and can increase failure impact.

## Exercises

1. Draw a packet's journey through client, switch, router, internet router, destination router, switch, and server. Label the frame, packet, segment, and addresses that exist at each segment.
2. A 100-host office has a single switch and then a router. Identify one broadcast-domain concern and propose a routing-based alternative.
3. Match: HTTP, TCP, IP, and Ethernet to Application/Transport/Internet/Network Access.
4. Explain one benefit and one drawback of the star topology.
5. Classify each as host, switch, or router: laptop, Wi-Fi access point, firewall, workstation, and core gateway. Explain boundary cases.
