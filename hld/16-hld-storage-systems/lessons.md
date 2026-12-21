# Storage Systems

Choose storage by access unit, latency, sharing, durability, and lifecycle. Object, file, and block storage are interfaces with different semantics; none is universally “best.”

## 1. Storage interfaces and distributed files

Block storage presents addressable blocks to a host and is suited to databases or filesystems needing low-level random access. File storage exposes directories and shared file semantics. Object storage exposes whole objects by key plus metadata and scales well for media, backups, and data lakes; it is not a POSIX filesystem and partial updates often mean rewriting an object.

Distributed filesystems spread files and metadata across nodes. Their design must address metadata bottlenecks, placement, replication, rebalancing, and consistency during failures. Metadata services are critical because data can exist while namespace or ownership information is unavailable. Separate metadata capacity and recovery from bulk data paths where needed.

## 2. Durability, replication, and erasure coding

Replication stores complete copies and enables low-latency reads or failover, but uses more raw capacity. Erasure coding splits data into data and parity fragments so some fragments can be lost while reconstructing the object; it is space-efficient at scale but adds encoding, reconstruction, and repair costs. Durability is a probability over time and failure domains, not a promise that a single copy never fails. Place replicas/fragments across independent racks, zones, or regions according to the threat model.

```mermaid
flowchart LR
    C[Client] --> M[Metadata / placement]
    M --> D1[(Node 1)]
    M --> D2[(Node 2)]
    M --> D3[(Node 3)]
    D1 -. replica or coded fragment .-> D2
    D2 -. replica or coded fragment .-> D3
```

## 3. Data organization and lifecycle

Content-addressable storage uses a cryptographic digest as an identifier, enabling integrity checks and deduplication. Deduplication can happen at file, block, or chunk level; it saves space but adds index cost and can create privacy side channels if existence is exposed. Verify hashes on ingest and retrieval where integrity matters.

Hot/warm/cold tiers trade access latency and retrieval cost against storage price. Lifecycle rules should state transition timing, minimum retention, restore expectations, and deletion behavior. Immutable storage/WORM retention helps protect audit records and backups from alteration, but retention locks can also prevent legitimate deletion; align them with legal policy. Data archiving is not equivalent to backup: an archive is retained data, while backup is a recoverable copy for a defined failure scenario.

| Storage type | Access unit | Typical fit | Key trade-off |
|---|---|---|---|
| Block | Blocks/volumes | Databases, boot volumes | Attached-host and filesystem management |
| File | Paths/files | Shared home directories, legacy apps | Namespace/metadata scaling |
| Object | Whole objects by key | Media, backup, lake data | No general in-place update; retrieval semantics vary |
| Replication | Full copies | Fast reads and straightforward repair | Higher raw capacity |
| Erasure coding | Data/parity fragments | Large, cold or durable datasets | Reconstruction and repair overhead |

Make retention, tenant isolation, encryption keys, regional residency, and deletion verifiable. Monitor capacity forecasts, repair backlog, checksum failures, restore time, and lifecycle transitions. See [practice.md](./practice.md) and [mock.md](./mock.md).
