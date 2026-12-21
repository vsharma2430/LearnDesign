# Content Delivery and Media

## Chapter orientation

> **The design question:** How can large media move from private upload to fast global playback without turning the origin into the bottleneck?

Separate the control plane from the data path: the application authorizes a transfer, while object storage and a CDN carry most of the bytes. Transform only the variants the product needs, and make expiry, cacheability, and media quality part of the design.

### Chapter map

1. **Signed URLs and signed cookies** — Grant short-lived scoped access without an application lookup per segment.
2. **Image optimization** — Trade visual quality and processing cost against delivered bytes.
3. **Adaptive video streaming** — Let the player choose among encoded representations as conditions change.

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

## Worked example: A viewer starts a video on a variable connection

The application authorizes playback and issues a signed access token. The player fetches a manifest and begins with a representation appropriate to its buffer and estimated bandwidth; later it can switch bitrate. CDN-cached segments reduce origin load, while token expiry must remain compatible with the intended playback session.

| Delivery choice | What the viewer gets | Trade-off |
|---|---|---|
| One fixed progressive file | Simple playback and fewer variants. | No bitrate adaptation; poor fit for changing bandwidth. |
| Segmented adaptive stream | Player can switch among representations. | More encoding, manifests, segments, and cache policy. |

---

## Chapter check

Before moving on, answer these questions without relying on the wording of the lesson:

1. Why should signatures be treated like bearer credentials?
2. What does adaptive bitrate change when bandwidth falls?
3. Name two metrics that describe playback quality better than total bytes served.

Media delivery works best when authorization, transformation, storage, and edge caching are designed as one path. See [practice exercises](./practice.md) and [interview scenarios](./mock.md).
