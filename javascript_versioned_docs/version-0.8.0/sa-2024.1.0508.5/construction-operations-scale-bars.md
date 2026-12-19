---
title: Construction Operations / Scale Bars
description: Released JavaScript and TypeScript 0.8.0 operations, exact signatures, and defaults for SA 2024.1.0508.5.
toc_max_heading_level: 2
---

# Construction Operations / Scale Bars

[SA 2026.1.0529.7](/api/javascript/construction-operations-scale-bars) · [SA 2024.1.0508.5](/api/javascript/sa-2024.1.0508.5/construction-operations-scale-bars)

This reference covers **SA 2024.1.0508.5**, client **0.8.0**. Use the target selector to check which commands and inputs each release supports. Runtime policy and readiness still apply. Released implementation does not establish licensed execution of every operation. Follow the linked catalog qualifications, including hardware, fixture, and interactive requirements.

Call `ConstructionOperations` methods through `briosa.constructionOperations.<method>(...)`. [MP Value Types](./value-types.md) defines the referenced types and exact-target choices. Caller cancellation does not prove that in-flight SA work stopped. Never automatically replay an uncertain operation. A method that takes `BriosaCallOptions` can pass `onMpCompletion` to observe how a successful call's MP command completed; see [MP Completion](./lifecycle.md#mp-completion).

## Construct Scale Bar {/* #construct-scale-bar */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-scale-bars#construct-scale-bar) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-scale-bars#construct-scale-bar)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```ts
export interface ConstructScaleBarInput {
  readonly scaleBarName: CollectionItemName;
  readonly beginTarget: PointName;
  readonly endTarget: PointName;
  readonly length?: number;
  readonly uncertainty?: number;
  readonly useRelativeTolerances?: boolean;
  readonly useHighTolerances?: boolean;
  readonly useLowTolerances?: boolean;
  readonly highTolerance?: number;
  readonly lowTolerance?: number;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructScaleBar(...))
interface ConstructionOperations {
  constructScaleBar(
    input: ConstructScaleBarInput,
    callOptions?: BriosaCallOptions,
  ): Promise<void>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Types {/* #types */}

Use the exact operation entries above and [MP Value Types](./value-types.md). This retained grouping anchor preserves existing bookmarks.

## constructScaleBar {/* #constructscalebar */}

Use the exact operation entries above and [MP Value Types](./value-types.md). This retained grouping anchor preserves existing bookmarks.

[Released Source](https://github.com/spatialanalyzer/briosa-js/tree/v0.8.0/targets/2024.1.0508.5)
