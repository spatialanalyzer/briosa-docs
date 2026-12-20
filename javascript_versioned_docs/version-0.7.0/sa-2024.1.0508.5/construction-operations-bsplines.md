---
title: Construction Operations / BSplines
description: Released JavaScript and TypeScript 0.7.0 operations, exact signatures, and defaults for SA 2024.1.0508.5.
toc_max_heading_level: 2
---

# Construction Operations / BSplines

[SA 2026.1.0529.7](/api/javascript/construction-operations-bsplines) · [SA 2024.1.0508.5](/api/javascript/sa-2024.1.0508.5/construction-operations-bsplines)

This reference covers **SA 2024.1.0508.5**, client **0.7.0**. Use the target selector to check which commands and inputs each release supports. Runtime policy and readiness still apply. Released implementation does not establish licensed execution of every operation. Follow the linked catalog qualifications, including hardware, fixture, and interactive requirements.

Call `ConstructionOperations` methods through `briosa.constructionOperations.<method>(...)`. [MP Value Types](./value-types.md) defines the referenced types and exact-target choices. Caller cancellation does not prove that in-flight SA work stopped. Never automatically replay an uncertain operation. A method that takes `BriosaCallOptions` can pass `onMpCompletion` to observe how a successful call's MP command completed; see [MP Completion](./lifecycle.md#mp-completion).

## Construct B-Spline From Points {/* #construct-b-spline-from-points */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-bsplines#construct-b-spline-from-points) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-bsplines#construct-b-spline-from-points)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```ts
export interface ConstructBSplineFromPointsInput {
  readonly resultingBSplineName: CollectionObjectName;
  readonly pointList: Iterable<PointName>;
  readonly bSplineFitOptions?: BSplineFitOptions;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructBSplineFromPoints(...))
interface ConstructionOperations {
  constructBSplineFromPoints(
    input: ConstructBSplineFromPointsInput,
    callOptions?: BriosaCallOptions,
  ): Promise<void>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Construct B-Spline From Point Set {/* #construct-b-spline-from-point-set */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-bsplines#construct-b-spline-from-point-set) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-bsplines#construct-b-spline-from-point-set)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```ts
export interface ConstructBSplineFromPointSetInput {
  readonly resultingBSplineName: CollectionObjectName;
  readonly pointSetContainer: CollectionObjectName;
  readonly bSplineFitOptions?: BSplineFitOptions;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructBSplineFromPointSet(...))
interface ConstructionOperations {
  constructBSplineFromPointSet(
    input: ConstructBSplineFromPointSetInput,
    callOptions?: BriosaCallOptions,
  ): Promise<void>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Construct B-Spline From Several B-Splines {/* #construct-b-spline-from-several-b-splines */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-bsplines#construct-b-spline-from-several-b-splines) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-bsplines#construct-b-spline-from-several-b-splines)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```ts
export interface ConstructBSplineFromSeveralBSplinesInput {
  readonly resultingBSplineName: CollectionObjectName;
  readonly bSplineList: Iterable<CollectionObjectName>;
  readonly closeResultingBSpline?: boolean;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructBSplineFromSeveralBSplines(...))
interface ConstructionOperations {
  constructBSplineFromSeveralBSplines(
    input: ConstructBSplineFromSeveralBSplinesInput,
    callOptions?: BriosaCallOptions,
  ): Promise<void>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Construct B-Spline From Intersection of Plane and Surface {/* #construct-b-spline-from-intersection-of-plane-and-surface */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-bsplines#construct-b-spline-from-intersection-of-plane-and-surface) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-bsplines#construct-b-spline-from-intersection-of-plane-and-surface)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```ts
export interface ConstructBSplineFromIntersectionOfPlaneAndSurfaceInput {
  readonly resultingBSplineName: CollectionObjectName;
  readonly planeName: CollectionObjectName;
  readonly surfaceName: CollectionObjectName;
  readonly approximationTolerance?: number;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructBSplineFromIntersectionOfPlaneAndSurface(...))
interface ConstructionOperations {
  constructBSplineFromIntersectionOfPlaneAndSurface(
    input: ConstructBSplineFromIntersectionOfPlaneAndSurfaceInput,
    callOptions?: BriosaCallOptions,
  ): Promise<void>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Construct B-Spline From Intersection of Surfaces {/* #construct-b-spline-from-intersection-of-surfaces */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-bsplines#construct-b-spline-from-intersection-of-surfaces) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-bsplines#construct-b-spline-from-intersection-of-surfaces)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```ts
export interface ConstructBSplineFromIntersectionOfSurfacesInput {
  readonly resultingBSplineName: CollectionObjectName;
  readonly firstSurfaceName: CollectionObjectName;
  readonly secondSurfaceName: CollectionObjectName;
  readonly approximationTolerance?: number;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructBSplineFromIntersectionOfSurfaces(...))
interface ConstructionOperations {
  constructBSplineFromIntersectionOfSurfaces(
    input: ConstructBSplineFromIntersectionOfSurfacesInput,
    callOptions?: BriosaCallOptions,
  ): Promise<void>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Construct B-Splines From Surfaces {/* #construct-b-splines-from-surfaces */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-bsplines#construct-b-splines-from-surfaces) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-bsplines#construct-b-splines-from-surfaces)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```ts
export interface ConstructBSplinesFromSurfacesInput {
  readonly surfaceList: Iterable<CollectionObjectName>;
  readonly resultingBSplineNamePrefix?: string;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructBSplinesFromSurfaces(...))
interface ConstructionOperations {
  constructBSplinesFromSurfaces(
    input: ConstructBSplinesFromSurfacesInput,
    callOptions?: BriosaCallOptions,
  ): Promise<readonly CollectionObjectName[]>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Construct B-Splines From Lines {/* #construct-b-splines-from-lines */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-bsplines#construct-b-splines-from-lines) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-bsplines#construct-b-splines-from-lines)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```ts
export interface ConstructBSplinesFromLinesInput {
  readonly lineList: Iterable<CollectionObjectName>;
  readonly resultingBSplineNamePrefix?: string;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructBSplinesFromLines(...))
interface ConstructionOperations {
  constructBSplinesFromLines(
    input: ConstructBSplinesFromLinesInput,
    callOptions?: BriosaCallOptions,
  ): Promise<readonly CollectionObjectName[]>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Construct B-Splines From Intersection of Plane and Mesh {/* #construct-b-splines-from-intersection-of-plane-and-mesh */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-bsplines#construct-b-splines-from-intersection-of-plane-and-mesh) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-bsplines#construct-b-splines-from-intersection-of-plane-and-mesh)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```ts
export interface ConstructBSplinesFromIntersectionOfPlaneAndMeshInput {
  readonly resultingBSplineName: CollectionObjectName;
  readonly planeName: CollectionObjectName;
  readonly meshName: CollectionObjectName;
  readonly closedLineSegmentLimit?: number;
  readonly unclosedLineSegmentLimit?: number;
  readonly createIntersectionPoints?: boolean;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructBSplinesFromIntersectionOfPlaneAndMesh(...))
interface ConstructionOperations {
  constructBSplinesFromIntersectionOfPlaneAndMesh(
    input: ConstructBSplinesFromIntersectionOfPlaneAndMeshInput,
    callOptions?: BriosaCallOptions,
  ): Promise<readonly CollectionObjectName[]>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## B-Spline Fit Options Value {/* #b-spline-fit-options-value */}

Use the exact operation entries above and [MP Value Types](./value-types.md). This retained grouping anchor preserves existing bookmarks.

[Released Source](https://github.com/spatialanalyzer/briosa-js/tree/v0.7.0/targets/2024.1.0508.5)
