# Content Delivery and Media: Practice Questions and Answers

## 1. When choose a signed URL versus a signed cookie?

**Answer:** A signed URL is straightforward for one object or download and can scope expiry/resource precisely. A signed cookie can authorize a set of paths, such as a video’s manifest and segments. Both are bearer credentials: use HTTPS, short but usable lifetimes, scoped permissions, and avoid logging full tokens.

## 2. Why should transformation parameters be part of an image-cache key?

**Answer:** Width, format, quality, crop, and source version change the output. Omitting them can return the wrong representation. Validate allowed parameters and cap dimensions to prevent expensive arbitrary transformations or cache-key explosion.

## 3. Explain adaptive bitrate streaming.

**Answer:** The encoder creates multiple renditions split into segments. A manifest lists available representations, and a player selects based on measured bandwidth and buffer health, switching as conditions change. It improves continuity, but quality ladders, segment duration, packaging, CDN caching, and player compatibility must be tuned.

## 4. Why is a CDN not sufficient as the media origin?

**Answer:** A CDN caches content near viewers but generally needs an origin for cache misses and invalidation/revalidation. Origin storage must be durable and scale for cold misses. Protect it against cache-bypass bursts and keep cache keys consistent with authorization and content version.

## 5. How do you reduce image bandwidth without visibly harming quality?

**Answer:** Produce responsive variants matched to display dimensions, select an efficient format supported by target clients, tune quality through visual evaluation, and strip unnecessary metadata. Track bytes and visual quality; a smaller file is not automatically acceptable if it degrades the image.

## 6. What metrics reveal poor streaming experience?

**Answer:** Startup time, rebuffer ratio, playback failure rate, average bitrate, quality-switch frequency, segment request errors, and completion rate. Segment latency alone misses the player’s buffer and user-visible interruptions.
