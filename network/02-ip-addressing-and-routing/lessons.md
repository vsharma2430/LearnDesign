# IP Addressing and Routing

## Chapter orientation

> **The central question:** How does an IP address identify a network scope, and how does a router choose the next hop?

Combine CIDR notation, longest-prefix matching, address state, gateways, and route differences into a complete delivery trace.

## Addressing

An IP address identifies a device interface at the network layer, not every application or process. **IPv4** has 32 bits, displayed as four dotted-decimal octets (for example `10.24.7.19`). It is limited in available unicast space and normally uses subnet masks or CIDR. **IPv6** has 128 bits, displayed as hexadecimal groups (for example `2001:db8::/32`), and provides a much larger address space plus features such as stateless configuration. It does not translate the need for network security or routing policy; it changes addressing and header format.

| Property | IPv4 | IPv6 |
|---|---|---|
| Length | 32 bits | 128 bits |
| Example | `192.0.2.10` | `2001:db8::10` |
| Local/private | RFC1918 ranges such as 10/8, 172.16/12, 192.168/16 | Unique local `fc00::/7`; link-local `fe80::/10` |
| NAT | Common because of scarcity | Less necessary; routing and policy still required |

Public addresses are routable in the relevant internet context; private and local ranges are not intended for global unicast reachability. Address meaning depends on routing policy. Reserved documentation prefixes are not usable public addresses.

### CIDR and subnetting

CIDR notation is `<address>/<prefix length>`. `/24` means 24 network bits and 8 host bits: 256 addresses, but a conventional IPv4 subnet reserves 2 endpoints, so 254 usable unicast addresses. `/26` provides 64 addresses or 62 usable endpoints. IPv6 and special cases such as `/31` or `/32` use different rules. Subnets should reflect failure domains, security boundaries, and routing scale—not merely convenience.

Example: divide `10.0.0.0/24` into four `/26` subnets:

| Subnet | Range |
|---|---|
| `10.0.0.0/26` | `.0–.63` |
| `10.0.0.64/26` | `.64–.127` |
| `10.0.0.128/26` | `.128–.191` |
| `10.0.0.192/26` | `.192–.255` |

## Routing

A router compares a destination IP against entries in a routing table, choosing the longest matching prefix. A route has a destination, prefix, next-hop or exit interface, and usually a metric or preference. Static routes are explicit; dynamic routes are learned by routing protocols and react to topology changes. Default route `0.0.0.0/0` (IPv4) or `::/0` (IPv6) matches destinations not covered by more specific routes.

```mermaid
flowchart LR
    A["Host examines destination"] --> B{"Same subnet?"}
    B -->|Yes| C["ARP/NDP for host"]
    B -->|No| D["Send to default/gateway"]
    D --> E["Router longest-prefix lookup"]
    E --> F["Next-hop router"]
    F --> G["Destination network"]
```

For an off-subnet packet, the host sends it to a configured gateway. The gateway forwards it toward the best learned route, decrements IP TTL/Hop Limit, and sends a link-layer frame to the next hop. A router does not deliver an application segment by itself.

### Routing table and forwarding trade-offs

More specific routes provide controlled routing but require management. Aggregated prefixes reduce table size and updates but may hide failures or create broad policy scope. Dynamic routing supports scale and convergence but needs security, correct metrics, and convergence planning.

## NAT and DNS

**Network Address Translation** rewrites IP addresses and often TCP/UDP ports. Source NAT lets many private hosts share a public address, reducing IPv4 exposure and consumption. Destination NAT forwards an externally known address/port to an internal service. Stateful NAT must track mappings and can complicate peer-to-peer connections, IPsec, load balancing, protocol-native address fields, and failover.

A DNS name is a human-readable hierarchy mapped to records. IP addresses are routable identifiers selected by DNS, not replacements for DNS. One name may resolve to several IPs or change over time. Applications can cache answers according to TTL and may need IPv4/IPv6 and DNS-failure handling.

