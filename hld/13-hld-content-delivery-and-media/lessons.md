# Content Delivery and Media

Media systems combine large immutable or versioned objects with latency-sensitive delivery. Separate upload/origin storage from distribution, and decide explicitly how authorization, caching, transformations, and lifecycle work.

## 1. Signed URLs and signed cookies

A signed URL grants narrowly scoped access to a resource until an expiry. The server signs a canonical set of fields—resource, expiry, and optionally method, IP range, or response constraints—with a secret or asymmetric key. The edge validates the signature without querying the application on every request. Signed cookies are useful when a viewer needs access to a set of paths; URLs are simpler for one object and easier to share accidentally.

Treat signatures as bearer credentials: use short lifetimes, HTTPS, careful logging (avoid recording full tokens), key rotation, and authorization before issuance. A signature does not replace object-level access checks at the point it is created. Revocation is difficult before expiry unless the edge also checks a policy/version or the key is rotated.

## 2. Image optimization

Resize and encode images for the actual display dimensions rather than sending camera originals. Responsive image variants, modern formats where supported, metadata removal, and quality selection reduce bytes and improve rendering. Avoid unlimited on-demand transformations: validate dimensions and formats, cap resource-intensive work, and cache transformed variants by source version plus transformation parameters.

A transformation pipeline can be synchronous for small predictable operations or asynchronous for expensive variants. Preserve an original when reprocessing may be needed. Consider visual quality, decoding support, CPU cost, storage multiplication, and cache hit rate when choosing formats and variant counts.

## 3. Adaptive video streaming

HLS and MPEG-DASH split media into short segments and provide a manifest with multiple bitrate/resolution representations. The client estimates bandwidth and buffer health, then selects a representation; this adapts quality rather than requiring a single fixed stream. Encoding ladders should cover target device resolutions without multiplying storage unnecessarily. Segment duration trades startup/switching responsiveness against request overhead and encoding efficiency.

```mermaid
flowchart LR
    O[Original upload] --> T[Transcode ladder]
    T --> S[(Origin object storage)]
    S --> C[CDN]
    C --> P[Player]
    P -->|manifest and segments| C
    P -->|buffer and bandwidth feedback| P
```

| Delivery method | Best suited for | Trade-off |
|---|---|---|
| Progressive download | Simple clips, broad compatibility | No bitrate adaptation; seeking may waste bandwidth |
| HLS | Adaptive streaming with broad device support | Playlist/segment complexity and packaging overhead |
| DASH | Standards-based adaptive streaming | Device/player support must be verified |
| Direct origin | Internal or low-volume content | Origin bandwidth and geographic latency limit scale |
| CDN delivery | Global, repeatable reads | Cache invalidation, authorization, and egress cost |

Keep manifests and segments cacheable where possible, but align token expiry with playback duration and segment access. Encrypt content and use DRM only where the product and licensing requirements demand it; DRM adds client and operational complexity. Instrument startup delay, rebuffer ratio, bitrate switches, delivery errors, and completion rates. See [practice.md](./practice.md) and [mock.md](./mock.md).
