# Network Foundations

## Chapter orientation

> **The central question:** How does a layered protocol stack turn application intent into link-local frames and routed packets?

Trace names, addresses, ports, headers, and data units across each boundary, and distinguish a model from a particular implementation.

## 1. Network basics

A **computer network** is a set of hosts and intermediary devices that exchange data using agreed protocols. A protocol defines syntax (how data is encoded), semantics (what messages mean), and timing. Networks differ in scale: a PAN or LAN might serve a person or building, a MAN a city, and a WAN several sites or the whole internet. The internet is a network of networks, not one owned network.

Common components are **hosts** (clients or servers), **links** (copper, fiber, or radio), **switches** (forward frames within a LAN), **routers** (forward packets between networks), and **network-interface hardware**. Endpoints place addresses on packets or frames and use middleware such as firewalls, proxies, and NAT devices. Communication may be unicast, broadcast, or multicast.

| Topology/type | Strength | Limitation |
|---|---|---|
| Star | Easy to isolate and manage | Central switch can fail |
| Bus/ring | Simple legacy designs | Shared failure or contention |
| Mesh | Redundant paths | Cost and complexity |
| LAN/WAN | Clear local/global scopes | WAN latency, ownership, and cost differ |

## 2. Layered models

The **OSI model** provides seven conceptual layers:

| OSI layer | Responsibility | Example |
|---|---|---|
| 7 Application | User-facing protocols and data meaning | HTTP, DNS, SMTP |
| 6 Presentation | Encoding, compression, encryption representation | TLS, JSON encoding |
| 5 Session | Dialog coordination | Session management concepts |
| 4 Transport | Process-to-process delivery and reliability | TCP, UDP |
| 3 Network | Addressing and routing across networks | IPv4, IPv6, IP routing |
| 2 Data link | Local delivery, frames, MAC addressing | Ethernet, Wi-Fi |
| 1 Physical | Bits and medium signaling | Fiber, copper, radio |

The practical **TCP/IP model** combines or omits OSI presentation/session concepts: Application, Transport, Internet, and Network Access (sometimes Link). For example, HTTP belongs to application, TCP to transport, IP to internet, and Ethernet to network access.

### Encapsulation and decapsulation

```mermaid
flowchart LR
    A["Application data"] --> B["TCP segment"]
    B --> C["IP packet"]
    C --> D["Ethernet frame"]
    D --> E["Bits on link"]
```

Each layer adds a header (and sometimes trailer). TCP adds a segment header, IP adds a packet header, and Ethernet adds a frame header and trailer. A destination host removes headers in reverse order. Intermediate routers process IP but normally do not terminate TCP. Switches primarily forward Ethernet frames using local MAC tables.

## 3. How data travels

Suppose a browser requests `https://example.com`:

1. The application creates an HTTP message.
2. TCP assigns a transport connection and data is divided into segments.
3. IP assigns source/destination IP addresses and produces packets.
4. The host passes frames to its local network gateway.
5. Switches forward frames inside each LAN; routers forward packets between networks.
6. The destination server de-encapsulates the frame, packet, and segment.
7. HTTP processing produces a response, and the reverse path delivers it.

**Frames** are link-local units and may be delivered to devices on one LAN. **Packets** carry network-layer source/destination addresses and cross routed networks. **Segments** (TCP) or datagrams (UDP) carry transport process information such as ports.

### Hosts, switches, and routers

Hosts originate or consume communication. A switch learns MAC addresses from received frames and forwards to the relevant LAN port. A router reads an IP destination, chooses a next hop using its routing table, decrements a hop/TTL field, and sends a new link-layer frame toward that next hop. MAC addresses change on each hop; IP addresses remain the packet endpoints except where NAT or tunneling changes fields.

