---
title: Construction Operations / Polygonized Surfaces
description: Released JavaScript and TypeScript 0.5.3 operations, exact signatures, and defaults for SA 2024.1.0508.5.
toc_max_heading_level: 2
---

# Construction Operations / Polygonized Surfaces

[SA 2026.1.0529.7](/api/javascript/construction-operations-polygonized-surfaces) · [SA 2024.1.0508.5](/api/javascript/sa-2024.1.0508.5/construction-operations-polygonized-surfaces)

This reference covers **SA 2024.1.0508.5**, client **0.5.3**. Use the target selector to check which commands and inputs each release supports. Runtime policy and readiness still apply. Released implementation does not establish licensed execution of every operation. Follow the linked catalog qualifications, including hardware, fixture, and interactive requirements.

[MP Value Types](./value-types.md) defines the referenced types and exact-target choices. Caller cancellation does not prove that in-flight SA work stopped. Never automatically replay an uncertain operation. A method that takes `BriosaCallOptions` can pass `onMpCompletion` to observe how a successful call's MP command completed; see [MP Completion](./lifecycle.md#mp-completion).

## Construct Polygonized Surface from Point Clouds {/* #construct-polygonized-surface-from-point-clouds */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-polygonized-surfaces#construct-polygonized-surface-from-point-clouds) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-polygonized-surfaces#construct-polygonized-surface-from-point-clouds)

Client 0.5.0 removed this method (with Server 0.10.0). On both exact targets SpatialAnalyzer reported an improper argument and returned no MP result, and the worker stalled until its watchdog ended it. No replacement polygonizes point clouds on these exact targets. No released signature
is available in this release. Client 0.4.0 and earlier keep it; its method history shows that contract.

## Types {/* #types */}

Use the exact operation entries above and [MP Value Types](./value-types.md). This retained grouping anchor preserves existing bookmarks.

## constructPolygonizedSurfaceFromPointClouds {/* #constructpolygonizedsurfacefrompointclouds */}

Use the exact operation entries above and [MP Value Types](./value-types.md). This retained grouping anchor preserves existing bookmarks.

[Released Source](https://github.com/spatialanalyzer/briosa-js/tree/v0.5.3/targets/2024.1.0508.5)
