---
title: Construction Operations / Surfaces
description: Released JavaScript and TypeScript 0.7.0 operations, exact signatures, and defaults for SA 2024.1.0508.5.
toc_max_heading_level: 2
---

# Construction Operations / Surfaces

[SA 2026.1.0529.7](/api/javascript/construction-operations-surfaces) · [SA 2024.1.0508.5](/api/javascript/sa-2024.1.0508.5/construction-operations-surfaces)

This reference covers **SA 2024.1.0508.5**, client **0.7.0**. Use the target selector to check which commands and inputs each release supports. Runtime policy and readiness still apply. Released implementation does not establish licensed execution of every operation. Follow the linked catalog qualifications, including hardware, fixture, and interactive requirements.

Call `ConstructionOperations` methods through `briosa.constructionOperations.<method>(...)`. [MP Value Types](./value-types.md) defines the referenced types and exact-target choices. Caller cancellation does not prove that in-flight SA work stopped. Never automatically replay an uncertain operation. A method that takes `BriosaCallOptions` can pass `onMpCompletion` to observe how a successful call's MP command completed; see [MP Completion](./lifecycle.md#mp-completion).

## Construct Surfaces From Objects {/* #construct-surfaces-from-objects */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-surfaces#construct-surfaces-from-objects) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-surfaces#construct-surfaces-from-objects)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```ts
export interface ConstructSurfacesFromObjectsInput {
  readonly objects: Iterable<CollectionObjectName>;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructSurfacesFromObjects(...))
interface ConstructionOperations {
  constructSurfacesFromObjects(
    input: ConstructSurfacesFromObjectsInput,
    callOptions?: BriosaCallOptions,
  ): Promise<void>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Construct Surface From BSplines {/* #construct-surface-from-bsplines */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-surfaces#construct-surface-from-bsplines) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-surfaces#construct-surface-from-bsplines)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```ts
export interface ConstructSurfaceFromBSplinesInput {
  readonly resultingSurfaceName: CollectionObjectName;
  readonly bSplineList: Iterable<CollectionObjectName>;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructSurfaceFromBSplines(...))
interface ConstructionOperations {
  constructSurfaceFromBSplines(
    input: ConstructSurfaceFromBSplinesInput,
    callOptions?: BriosaCallOptions,
  ): Promise<void>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Construct Surface From Cylinder {/* #construct-surface-from-cylinder */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-surfaces#construct-surface-from-cylinder) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-surfaces#construct-surface-from-cylinder)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```ts
export interface ConstructSurfaceFromCylinderInput {
  readonly resultingSurfaceName: CollectionObjectName;
  readonly cylinderName: CollectionObjectName;
  readonly internalCylinder?: boolean;
  readonly useThetaExtentMode?: boolean;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructSurfaceFromCylinder(...))
interface ConstructionOperations {
  constructSurfaceFromCylinder(
    input: ConstructSurfaceFromCylinderInput,
    callOptions?: BriosaCallOptions,
  ): Promise<void>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Construct Surface From Plane {/* #construct-surface-from-plane */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-surfaces#construct-surface-from-plane) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-surfaces#construct-surface-from-plane)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```ts
export interface ConstructSurfaceFromPlaneInput {
  readonly resultingSurfaceName: CollectionObjectName;
  readonly planeName: CollectionObjectName;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructSurfaceFromPlane(...))
interface ConstructionOperations {
  constructSurfaceFromPlane(
    input: ConstructSurfaceFromPlaneInput,
    callOptions?: BriosaCallOptions,
  ): Promise<void>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Construct Surface From Sphere {/* #construct-surface-from-sphere */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-surfaces#construct-surface-from-sphere) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-surfaces#construct-surface-from-sphere)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```ts
export interface ConstructSurfaceFromSphereInput {
  readonly resultingSurfaceName: CollectionObjectName;
  readonly sphereName: CollectionObjectName;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructSurfaceFromSphere(...))
interface ConstructionOperations {
  constructSurfaceFromSphere(
    input: ConstructSurfaceFromSphereInput,
    callOptions?: BriosaCallOptions,
  ): Promise<void>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Construct Surface From Cone {/* #construct-surface-from-cone */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-surfaces#construct-surface-from-cone) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-surfaces#construct-surface-from-cone)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```ts
export interface ConstructSurfaceFromConeInput {
  readonly resultingSurfaceName: CollectionObjectName;
  readonly coneName: CollectionObjectName;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructSurfaceFromCone(...))
interface ConstructionOperations {
  constructSurfaceFromCone(
    input: ConstructSurfaceFromConeInput,
    callOptions?: BriosaCallOptions,
  ): Promise<void>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Construct Surface From a Collection of Surfaces {/* #construct-surface-from-a-collection-of-surfaces */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-surfaces#construct-surface-from-a-collection-of-surfaces) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-surfaces#construct-surface-from-a-collection-of-surfaces)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** `destructive` · **Duration Class:** `quick`

```ts
export interface ConstructSurfaceFromCollectionOfSurfacesInput {
  readonly surfacesToCombine: Iterable<CollectionObjectName>;
  readonly resultingSurfaceName: CollectionObjectName;
  readonly hideOriginalSurfaces?: boolean;
  readonly deleteOriginalSurfaces?: boolean;
  readonly enableSewingTolerance?: boolean;
  readonly sewingTolerance?: number;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructSurfaceFromCollectionOfSurfaces(...))
interface ConstructionOperations {
  constructSurfaceFromCollectionOfSurfaces(
    input: ConstructSurfaceFromCollectionOfSurfacesInput,
    callOptions?: BriosaCallOptions,
  ): Promise<void>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Construct Surface Fit From Nominal Surfaces and Actual Data {/* #construct-surface-fit-from-nominal-surfaces-and-actual-data */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-surfaces#construct-surface-fit-from-nominal-surfaces-and-actual-data) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-surfaces#construct-surface-fit-from-nominal-surfaces-and-actual-data)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```ts
export interface ConstructSurfaceFitFromNominalSurfacesAndActualDataInput {
  readonly nominalSurface: CollectionObjectName;
  readonly actualDataPointList: Iterable<PointName>;
  readonly resultingSurfaceName: CollectionObjectName;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructSurfaceFitFromNominalSurfacesAndActualData(...))
interface ConstructionOperations {
  constructSurfaceFitFromNominalSurfacesAndActualData(
    input: ConstructSurfaceFitFromNominalSurfacesAndActualDataInput,
    callOptions?: BriosaCallOptions,
  ): Promise<void>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Construct Surface by Dissecting Surface(s) {/* #construct-surface-by-dissecting-surfaces */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-surfaces#construct-surface-by-dissecting-surfaces) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-surfaces#construct-surface-by-dissecting-surfaces)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full`, each only with the [interactive opt-in](/docs/deployment/operation-admission#interactive-operations) · **Risk Flags:** `interactive_ui` · **Duration Class:** `interactive`

```ts
export interface ConstructSurfaceByDissectingSurfacesInput {
  readonly dissectionMode: SurfaceDissectionMode;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructSurfaceByDissectingSurfaces(...))
interface ConstructionOperations {
  constructSurfaceByDissectingSurfaces(
    input: ConstructSurfaceByDissectingSurfacesInput,
    callOptions?: BriosaCallOptions,
  ): Promise<readonly CollectionObjectName[]>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Construct Surfaces by Dissecting Surfaces from Ref List {/* #construct-surfaces-by-dissecting-surfaces-from-ref-list */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-surfaces#construct-surfaces-by-dissecting-surfaces-from-ref-list) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-surfaces#construct-surfaces-by-dissecting-surfaces-from-ref-list)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```ts
export interface ConstructSurfacesByDissectingSurfacesFromRefListInput {
  readonly surfacesToDissect: Iterable<CollectionObjectName>;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructSurfacesByDissectingSurfacesFromRefList(...))
interface ConstructionOperations {
  constructSurfacesByDissectingSurfacesFromRefList(
    input: ConstructSurfacesByDissectingSurfacesFromRefListInput,
    callOptions?: BriosaCallOptions,
  ): Promise<readonly CollectionObjectName[]>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Construct Surface From Point Groups {/* #construct-surface-from-point-groups */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-surfaces#construct-surface-from-point-groups) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-surfaces#construct-surface-from-point-groups)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```ts
export interface ConstructSurfaceFromPointGroupsInput {
  readonly groupNameList: Iterable<CollectionObjectName>;
  readonly resultingSurfaceName: CollectionObjectName;
  readonly bSplineFitOptions?: BSplineFitOptions;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructSurfaceFromPointGroups(...))
interface ConstructionOperations {
  constructSurfaceFromPointGroups(
    input: ConstructSurfaceFromPointGroupsInput,
    callOptions?: BriosaCallOptions,
  ): Promise<void>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Construct Surfaces By Projecting Points {/* #construct-surfaces-by-projecting-points */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-surfaces#construct-surfaces-by-projecting-points) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-surfaces#construct-surfaces-by-projecting-points)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```ts
export interface ConstructSurfacesByProjectingPointsInput {
  readonly projectionTargetNameList: Iterable<CollectionObjectName>;
  readonly pointList: Iterable<PointName>;
  readonly resultingSurfaceName: CollectionObjectName;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructSurfacesByProjectingPoints(...))
interface ConstructionOperations {
  constructSurfacesByProjectingPoints(
    input: ConstructSurfacesByProjectingPointsInput,
    callOptions?: BriosaCallOptions,
  ): Promise<void>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Construct surface by offsetting a surface {/* #construct-surface-by-offsetting-a-surface */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-surfaces#construct-surface-by-offsetting-a-surface) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-surfaces#construct-surface-by-offsetting-a-surface)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```ts
export interface ConstructSurfaceByOffsettingSurfaceInput {
  readonly referenceSurface: Iterable<CollectionObjectName>;
  readonly surfaceOffset?: number;
  readonly hideOriginalSurface?: boolean;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructSurfaceByOffsettingSurface(...))
interface ConstructionOperations {
  constructSurfaceByOffsettingSurface(
    input: ConstructSurfaceByOffsettingSurfaceInput,
    callOptions?: BriosaCallOptions,
  ): Promise<void>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Construct Surface From Annotation Links {/* #construct-surface-from-annotation-links */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-surfaces#construct-surface-from-annotation-links) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-surfaces#construct-surface-from-annotation-links)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```ts
export interface ConstructSurfaceFromAnnotationLinksInput {
  readonly annotationList: Iterable<CollectionObjectName>;
  readonly resultingSurfaceName: CollectionObjectName;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructSurfaceFromAnnotationLinks(...))
interface ConstructionOperations {
  constructSurfaceFromAnnotationLinks(
    input: ConstructSurfaceFromAnnotationLinksInput,
    callOptions?: BriosaCallOptions,
  ): Promise<void>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Construct Geometry From Surfaces {/* #construct-geometry-from-surfaces */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-surfaces#construct-geometry-from-surfaces) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-surfaces#construct-geometry-from-surfaces)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```ts
export interface ConstructGeometryFromSurfacesInput {
  readonly surfaces: Iterable<CollectionObjectName>;
  readonly minimumDiameter?: number;
  readonly maximumDiameter?: number;
  readonly referenceFrame?: CollectionObjectName;
  readonly destinationCollectionName?: CollectionName;
  readonly baseName?: string;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructGeometryFromSurfaces(...))
interface ConstructionOperations {
  constructGeometryFromSurfaces(
    input: ConstructGeometryFromSurfacesInput,
    callOptions?: BriosaCallOptions,
  ): Promise<readonly CollectionObjectName[]>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Types {/* #types */}

Use the exact operation entries above and [MP Value Types](./value-types.md). This retained grouping anchor preserves existing bookmarks.

## Functions {/* #functions */}

Use the exact operation entries above and [MP Value Types](./value-types.md). This retained grouping anchor preserves existing bookmarks.

## Examples {/* #examples */}

Use the exact operation entries above and [MP Value Types](./value-types.md). This retained grouping anchor preserves existing bookmarks.

[Released Source](https://github.com/spatialanalyzer/briosa-js/tree/v0.7.0/targets/2024.1.0508.5)
