# IP Addressing and Routing: Practice

## Answer key

### 1. How many usable hosts are in a simple IPv4 /28?
16 addresses, with 14 usable unicast addresses under the traditional broadcast/network-reserved model. Some cloud providers also reserve additional addresses.

### 2. What does /24 mean?
The first 24 bits identify the network; 8 bits identify hosts.

### 3. Which IPv6 prefix is documentation, and why is that useful?
`2001:db8::/32` is reserved for examples/documentation, preventing an example from masquerading as public infrastructure.

### 4. A router has `10.0.0.0/16` and `10.0.4.0/24` routes. Which is used for `10.0.4.18`?
The `/24`, because longest-prefix matching wins over the less-specific `/16`.

### 5. Why may NAT break end-to-end addressing?
It rewrites addresses/ports and introduces state. A peer-insensitive protocol may expose private addresses or require stateful mapping to direct traffic back.

### 6. Does DNS determine packet routing?
No. DNS resolves names to IPs; routing tables determine the packet path once an IP destination is known.

### 7. When is IPv6 link-local `fe80::/10` suitable?
For communication on the directly attached link. It is not a global routeable address.

## Exercises

1. Divide `192.168.20.0/24` into two `/25` subnets and list their ranges.
2. Given `2001:db8:1::/48`, propose one `/64` for host LAN 1 and another for LAN 2.
3. A host has `/24` but no route to `172.16.0.0/16`. What path does it use for that destination?
4. Explain why a NAT gateway needs state for TCP but not just a one-time address mapping.
5. Write a route for IPv4 "send all unmatched traffic to 10.0.0.1."
