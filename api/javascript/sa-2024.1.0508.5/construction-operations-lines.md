---
title: Construction Operations / Lines
description: Released JavaScript and TypeScript 0.8.0 operations, exact signatures, and defaults for SA 2024.1.0508.5.
toc_max_heading_level: 2
---

# Construction Operations / Lines

[SA 2026.1.0529.7](/api/javascript/construction-operations-lines) · [SA 2024.1.0508.5](/api/javascript/sa-2024.1.0508.5/construction-operations-lines)

This reference covers **SA 2024.1.0508.5**, client **0.8.0**. Use the target selector to check which commands and inputs each release supports. Runtime policy and readiness still apply. Released implementation does not establish licensed execution of every operation. Follow the linked catalog qualifications, including hardware, fixture, and interactive requirements.

Call `ConstructionOperations` methods through `briosa.constructionOperations.<method>(...)`. [MP Value Types](./value-types.md) defines the referenced types and exact-target choices. Caller cancellation does not prove that in-flight SA work stopped. Never automatically replay an uncertain operation. A method that takes `BriosaCallOptions` can pass `onMpCompletion` to observe how a successful call's MP command completed; see [MP Completion](./lifecycle.md#mp-completion).

## Construct Line 2 Points {/* #construct-line-2-points */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-lines#construct-line-2-points) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-lines#construct-line-2-points)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```ts
export interface ConstructLineTwoPointsInput {
  readonly lineName: CollectionObjectName;
  readonly firstPoint: PointName;
  readonly secondPoint: PointName;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructLineTwoPoints(...))
interface ConstructionOperations {
  constructLineTwoPoints(
    input: ConstructLineTwoPointsInput,
    callOptions?: BriosaCallOptions,
  ): Promise<void>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Construct Line 2 Points (Vector Notation) {/* #construct-line-2-points-vector-notation */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-lines#construct-line-2-points-vector-notation) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-lines#construct-line-2-points-vector-notation)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```ts
export interface ConstructLineTwoPointsVectorNotationInput {
  readonly lineName: CollectionObjectName;
  readonly firstVector: Vector;
  readonly secondVector: Vector;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructLineTwoPointsVectorNotation(...))
interface ConstructionOperations {
  constructLineTwoPointsVectorNotation(
    input: ConstructLineTwoPointsVectorNotationInput,
    callOptions?: BriosaCallOptions,
  ): Promise<void>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Construct Line Normal to Object {/* #construct-line-normal-to-object */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-lines#construct-line-normal-to-object) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-lines#construct-line-normal-to-object)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```ts
export interface ConstructLineNormalToObjectInput {
  readonly lineName: CollectionObjectName;
  readonly object: CollectionObjectName;
  readonly lineLength?: number;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructLineNormalToObject(...))
interface ConstructionOperations {
  constructLineNormalToObject(
    input: ConstructLineNormalToObjectInput,
    callOptions?: BriosaCallOptions,
  ): Promise<void>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Construct Line - Project Line to Object Reference Plane {/* #construct-line---project-line-to-object-reference-plane */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-lines#construct-line---project-line-to-object-reference-plane) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-lines#construct-line---project-line-to-object-reference-plane)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```ts
export interface ConstructLineProjectLineToObjectReferencePlaneInput {
  readonly lineToCreate: CollectionObjectName;
  readonly lineToProject: CollectionObjectName;
  readonly objectToProjectTo: CollectionObjectName;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructLineProjectLineToObjectReferencePlane(...))
interface ConstructionOperations {
  constructLineProjectLineToObjectReferencePlane(
    input: ConstructLineProjectLineToObjectReferencePlaneInput,
    callOptions?: BriosaCallOptions,
  ): Promise<void>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Construct Line - Normal to Object through Point {/* #construct-line---normal-to-object-through-point */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-lines#construct-line---normal-to-object-through-point) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-lines#construct-line---normal-to-object-through-point)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```ts
export interface ConstructLineNormalToObjectThroughPointInput {
  readonly lineToCreate: CollectionObjectName;
  readonly objectName: CollectionObjectName;
  readonly pointName: PointName;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructLineNormalToObjectThroughPoint(...))
interface ConstructionOperations {
  constructLineNormalToObjectThroughPoint(
    input: ConstructLineNormalToObjectThroughPointInput,
    callOptions?: BriosaCallOptions,
  ): Promise<void>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Construct Line 2 Plane Intersection {/* #construct-line-2-plane-intersection */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-lines#construct-line-2-plane-intersection) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-lines#construct-line-2-plane-intersection)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```ts
export interface ConstructLineTwoPlaneIntersectionInput {
  readonly lineName: CollectionObjectName;
  readonly firstPlane: CollectionObjectName;
  readonly secondPlane: CollectionObjectName;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructLineTwoPlaneIntersection(...))
interface ConstructionOperations {
  constructLineTwoPlaneIntersection(
    input: ConstructLineTwoPlaneIntersectionInput,
    callOptions?: BriosaCallOptions,
  ): Promise<void>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Construct Lines From Surface Faces - Runtime Select {/* #construct-lines-from-surface-faces---runtime-select */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-lines#construct-lines-from-surface-faces---runtime-select) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-lines#construct-lines-from-surface-faces---runtime-select)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full`, each only with the [interactive opt-in](/docs/deployment/operation-admission#interactive-operations) · **Risk Flags:** `interactive_ui` · **Duration Class:** `interactive`

```ts
// Member of ConstructionOperations (briosa.constructionOperations.constructLinesFromSurfaceFacesRuntimeSelect(...))
interface ConstructionOperations {
  constructLinesFromSurfaceFacesRuntimeSelect(
    callOptions?: BriosaCallOptions,
  ): Promise<void>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Construct Line Center of Slot {/* #construct-line-center-of-slot */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-lines#construct-line-center-of-slot) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-lines#construct-line-center-of-slot)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```ts
export interface ConstructLineCenterOfSlotInput {
  readonly lineName: CollectionObjectName;
  readonly slotName: CollectionObjectName;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructLineCenterOfSlot(...))
interface ConstructionOperations {
  constructLineCenterOfSlot(
    input: ConstructLineCenterOfSlotInput,
    callOptions?: BriosaCallOptions,
  ): Promise<void>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Construct Line From Instrument Shot {/* #construct-line-from-instrument-shot */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-lines#construct-line-from-instrument-shot) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-lines#construct-line-from-instrument-shot)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```ts
export interface ConstructLineFromInstrumentShotInput {
  readonly pointName: PointName;
  readonly lineName: CollectionObjectName;
  readonly observationIndex?: number;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructLineFromInstrumentShot(...))
interface ConstructionOperations {
  constructLineFromInstrumentShot(
    input: ConstructLineFromInstrumentShotInput,
    callOptions?: BriosaCallOptions,
  ): Promise<void>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Related References {/* #related-references */}

Use the exact operation entries above and [MP Value Types](./value-types.md). This retained grouping anchor preserves existing bookmarks.

[Released Source](https://github.com/spatialanalyzer/briosa-js/tree/v0.8.0/targets/2024.1.0508.5)
