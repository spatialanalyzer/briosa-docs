---
title: Construction Operations / Ellipsoids
description: Released JavaScript and TypeScript 0.8.0 operations, exact signatures, and defaults for SA 2024.1.0508.5.
toc_max_heading_level: 2
---

# Construction Operations / Ellipsoids

[SA 2026.1.0529.7](/api/javascript/construction-operations-ellipsoids) · [SA 2024.1.0508.5](/api/javascript/sa-2024.1.0508.5/construction-operations-ellipsoids)

This reference covers **SA 2024.1.0508.5**, client **0.8.0**. Use the target selector to check which commands and inputs each release supports. Runtime policy and readiness still apply. Released implementation does not establish licensed execution of every operation. Follow the linked catalog qualifications, including hardware, fixture, and interactive requirements.

Call `ConstructionOperations` methods through `briosa.constructionOperations.<method>(...)`. [MP Value Types](./value-types.md) defines the referenced types and exact-target choices. Caller cancellation does not prove that in-flight SA work stopped. Never automatically replay an uncertain operation. A method that takes `BriosaCallOptions` can pass `onMpCompletion` to observe how a successful call's MP command completed; see [MP Completion](./lifecycle.md#mp-completion).

## Construct Ellipsoid {/* #construct-ellipsoid */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-ellipsoids#construct-ellipsoid) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-ellipsoids#construct-ellipsoid)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```ts
export interface ConstructEllipsoidInput {
  readonly ellipseName: CollectionObjectName;
  readonly xAxisRadius?: number;
  readonly yAxisRadius?: number;
  readonly zAxisRadius?: number;
  readonly magnification?: number;
  readonly uncertaintyEllipsoid?: boolean;
  readonly transformInWorkingCoordinates: Transform;
  readonly ellipseColor?: Color;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructEllipsoid(...))
interface ConstructionOperations {
  constructEllipsoid(
    input: ConstructEllipsoidInput,
    callOptions?: BriosaCallOptions,
  ): Promise<void>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

[Released Source](https://github.com/spatialanalyzer/briosa-js/tree/v0.8.0/targets/2024.1.0508.5)
