---
title: Construction Operations / Frames
description: Released JavaScript and TypeScript 0.6.0 operations, exact signatures, and defaults for SA 2024.1.0508.5.
toc_max_heading_level: 2
---

# Construction Operations / Frames

[SA 2026.1.0529.7](/api/javascript/construction-operations-frames) · [SA 2024.1.0508.5](/api/javascript/sa-2024.1.0508.5/construction-operations-frames)

This reference covers **SA 2024.1.0508.5**, client **0.6.0**. Use the target selector to check which commands and inputs each release supports. Runtime policy and readiness still apply. Released implementation does not establish licensed execution of every operation. Follow the linked catalog qualifications, including hardware, fixture, and interactive requirements.

Call `ConstructionOperations` methods through `briosa.constructionOperations.<method>(...)`. [MP Value Types](./value-types.md) defines the referenced types and exact-target choices. Caller cancellation does not prove that in-flight SA work stopped. Never automatically replay an uncertain operation. A method that takes `BriosaCallOptions` can pass `onMpCompletion` to observe how a successful call's MP command completed; see [MP Completion](./lifecycle.md#mp-completion).

## Construct Frame with Wizard {/* #construct-frame-with-wizard */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-frames#construct-frame-with-wizard) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-frames#construct-frame-with-wizard)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full`, each only with the [interactive opt-in](/docs/deployment/operation-admission#interactive-operations) · **Risk Flags:** `interactive_ui` · **Duration Class:** `interactive`

A request that sets `waitForCompletion` to false is denied under every setting, because the call would return before the work it starts has finished.

```ts
export interface ConstructFrameWithWizardInput {
  readonly newFrameName: CollectionObjectName;
  readonly waitForCompletion?: boolean;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructFrameWithWizard(...))
interface ConstructionOperations {
  constructFrameWithWizard(
    input: ConstructFrameWithWizardInput,
    callOptions?: BriosaCallOptions,
  ): Promise<void>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Construct Frame {/* #construct-frame */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-frames#construct-frame) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-frames#construct-frame)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```ts
export interface ConstructFrameInput {
  readonly newFrameName: CollectionObjectName;
  readonly transformInWorkingCoordinates: Transform;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructFrame(...))
interface ConstructionOperations {
  constructFrame(
    input: ConstructFrameInput,
    callOptions?: BriosaCallOptions,
  ): Promise<void>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Construct Frame From Transform In World {/* #construct-frame-from-transform-in-world */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-frames#construct-frame-from-transform-in-world) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-frames#construct-frame-from-transform-in-world)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```ts
export interface ConstructFrameFromTransformInWorldInput {
  readonly newFrameName: CollectionObjectName;
  readonly transformInWorldCoordinates: Transform;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructFrameFromTransformInWorld(...))
interface ConstructionOperations {
  constructFrameFromTransformInWorld(
    input: ConstructFrameFromTransformInWorldInput,
    callOptions?: BriosaCallOptions,
  ): Promise<void>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Construct Frame on Instrument Base {/* #construct-frame-on-instrument-base */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-frames#construct-frame-on-instrument-base) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-frames#construct-frame-on-instrument-base)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```ts
export interface ConstructFrameOnInstrumentBaseInput {
  readonly instrumentId: CollectionInstrumentId;
  readonly frameName?: string;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructFrameOnInstrumentBase(...))
interface ConstructionOperations {
  constructFrameOnInstrumentBase(
    input: ConstructFrameOnInstrumentBaseInput,
    callOptions?: BriosaCallOptions,
  ): Promise<void>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Construct Frame on Object {/* #construct-frame-on-object */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-frames#construct-frame-on-object) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-frames#construct-frame-on-object)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```ts
export interface ConstructFrameOnObjectInput {
  readonly referenceObject: CollectionObjectName;
  readonly frameName?: CollectionObjectName;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructFrameOnObject(...))
interface ConstructionOperations {
  constructFrameOnObject(
    input: ConstructFrameOnObjectInput,
    callOptions?: BriosaCallOptions,
  ): Promise<void>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Construct Frame, 3 Points {/* #construct-frame-3-points */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-frames#construct-frame-3-points) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-frames#construct-frame-3-points)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```ts
export interface ConstructFrameThreePointsInput {
  readonly constructionMethod: FrameConstructionMethod;
  readonly originPoint: PointName;
  readonly primaryAxisPoint: PointName;
  readonly secondaryAxisPoint: PointName;
  readonly frameName?: string;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructFrameThreePoints(...))
interface ConstructionOperations {
  constructFrameThreePoints(
    input: ConstructFrameThreePointsInput,
    callOptions?: BriosaCallOptions,
  ): Promise<void>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Construct Frame, at Point, with working Z, and clocked axis {/* #construct-frame-at-point-with-working-z-and-clocked-axis */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-frames#construct-frame-at-point-with-working-z-and-clocked-axis) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-frames#construct-frame-at-point-with-working-z-and-clocked-axis)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```ts
export interface ConstructFrameAtPointWithWorkingZAndClockedAxisInput {
  readonly originPoint: PointName;
  readonly clockedAxis: AxisIdentifier;
  readonly clockingPoint: PointName;
  readonly frameName?: string;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructFrameAtPointWithWorkingZAndClockedAxis(...))
interface ConstructionOperations {
  constructFrameAtPointWithWorkingZAndClockedAxis(
    input: ConstructFrameAtPointWithWorkingZAndClockedAxisInput,
    callOptions?: BriosaCallOptions,
  ): Promise<void>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Construct Frame, Pick origin and point on X axis - clock Z along working Z {/* #construct-frame-pick-origin-and-point-on-x-axis---clock-z-along-working-z */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-frames#construct-frame-pick-origin-and-point-on-x-axis---clock-z-along-working-z) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-frames#construct-frame-pick-origin-and-point-on-x-axis---clock-z-along-working-z)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full`, each only with the [interactive opt-in](/docs/deployment/operation-admission#interactive-operations) · **Risk Flags:** `interactive_ui` · **Duration Class:** `interactive`

```ts
export interface ConstructFramePickOriginAndPointOnXAxisClockZAlongWorkingZInput {
  readonly originPoint: PointName;
  readonly pointOnXAxis: PointName;
  readonly frameName?: string;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructFramePickOriginAndPointOnXAxisClockZAlongWorkingZ(...))
interface ConstructionOperations {
  constructFramePickOriginAndPointOnXAxisClockZAlongWorkingZ(
    input: ConstructFramePickOriginAndPointOnXAxisClockZAlongWorkingZInput,
    callOptions?: BriosaCallOptions,
  ): Promise<void>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Construct Frame, Known Origin, Object Direction, Object Direction {/* #construct-frame-known-origin-object-direction-object-direction */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-frames#construct-frame-known-origin-object-direction-object-direction) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-frames#construct-frame-known-origin-object-direction-object-direction)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```ts
export interface ConstructFrameKnownOriginObjectDirectionObjectDirectionInput {
  readonly knownPoint: PointName;
  readonly knownPointValueInNewFrame: Vector;
  readonly primaryAxisObject: CollectionObjectName;
  readonly primaryAxisDefinesWhichAxis: AxisIdentifier;
  readonly secondaryAxisObject: CollectionObjectName;
  readonly secondaryAxisDefinesWhichAxis: AxisIdentifier;
  readonly frameName?: CollectionObjectName;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructFrameKnownOriginObjectDirectionObjectDirection(...))
interface ConstructionOperations {
  constructFrameKnownOriginObjectDirectionObjectDirection(
    input: ConstructFrameKnownOriginObjectDirectionObjectDirectionInput,
    callOptions?: BriosaCallOptions,
  ): Promise<void>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Construct Frame, 3 Planes {/* #construct-frame-3-planes */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-frames#construct-frame-3-planes) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-frames#construct-frame-3-planes)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```ts
export interface ConstructFrameThreePlanesInput {
  readonly xPlane: CollectionObjectName;
  readonly xValueOnPlane: number;
  readonly yPlane: CollectionObjectName;
  readonly yValueOnPlane: number;
  readonly zPlane: CollectionObjectName;
  readonly zValueOnPlane: number;
  readonly frameName?: CollectionObjectName;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructFrameThreePlanes(...))
interface ConstructionOperations {
  constructFrameThreePlanes(
    input: ConstructFrameThreePlanesInput,
    callOptions?: BriosaCallOptions,
  ): Promise<void>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Construct Frame - Copy And Make Left Handed {/* #construct-frame---copy-and-make-left-handed */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-frames#construct-frame---copy-and-make-left-handed) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-frames#construct-frame---copy-and-make-left-handed)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```ts
export interface ConstructFrameCopyAndMakeLeftHandedInput {
  readonly referenceFrame: CollectionObjectName;
  readonly axisToReverse: FrameAxis;
  readonly frameName?: CollectionObjectName;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructFrameCopyAndMakeLeftHanded(...))
interface ConstructionOperations {
  constructFrameCopyAndMakeLeftHanded(
    input: ConstructFrameCopyAndMakeLeftHandedInput,
    callOptions?: BriosaCallOptions,
  ): Promise<void>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Construct Frame - Average of Other Object Frames {/* #construct-frame---average-of-other-object-frames */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-frames#construct-frame---average-of-other-object-frames) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-frames#construct-frame---average-of-other-object-frames)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```ts
export interface ConstructFrameAverageOfOtherObjectFramesInput {
  readonly objects: Iterable<CollectionObjectName>;
  readonly frameName?: CollectionObjectName;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructFrameAverageOfOtherObjectFrames(...))
interface ConstructionOperations {
  constructFrameAverageOfOtherObjectFrames(
    input: ConstructFrameAverageOfOtherObjectFramesInput,
    callOptions?: BriosaCallOptions,
  ): Promise<void>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Construct Frame at Robot Link {/* #construct-frame-at-robot-link */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-frames#construct-frame-at-robot-link) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-frames#construct-frame-at-robot-link)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```ts
export interface ConstructFrameAtRobotLinkInput {
  readonly machineId: CollectionMachineId;
  readonly linkName: string;
  readonly resultingFrame: CollectionObjectName;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructFrameAtRobotLink(...))
interface ConstructionOperations {
  constructFrameAtRobotLink(
    input: ConstructFrameAtRobotLinkInput,
    callOptions?: BriosaCallOptions,
  ): Promise<void>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Construct Frame From Point Measurement Probing Frames {/* #construct-frame-from-point-measurement-probing-frames */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-frames#construct-frame-from-point-measurement-probing-frames) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-frames#construct-frame-from-point-measurement-probing-frames)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```ts
export interface ConstructFrameFromPointMeasurementProbingFramesInput {
  readonly pointList: Iterable<PointName>;
  readonly showFrame?: boolean;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructFrameFromPointMeasurementProbingFrames(...))
interface ConstructionOperations {
  constructFrameFromPointMeasurementProbingFrames(
    input: ConstructFrameFromPointMeasurementProbingFramesInput,
    callOptions?: BriosaCallOptions,
  ): Promise<void>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Construct Mirror Cube Frame {/* #construct-mirror-cube-frame */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-frames#construct-mirror-cube-frame) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-frames#construct-mirror-cube-frame)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```ts
export interface ConstructMirrorCubeFrameInput {
  readonly mirrorCubeFrameName: CollectionObjectName;
  readonly pointName: PointName;
  readonly useCurrentMeasurementsMarkedAsMirrorShots?: boolean;
  readonly nominalCubeFaceAngle?: number;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructMirrorCubeFrame(...))
interface ConstructionOperations {
  constructMirrorCubeFrame(
    input: ConstructMirrorCubeFrameInput,
    callOptions?: BriosaCallOptions,
  ): Promise<number>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Construct Frames By Projecting Frames On Mesh Along Frame Direction {/* #construct-frames-by-projecting-frames-on-mesh-along-frame-direction */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-frames#construct-frames-by-projecting-frames-on-mesh-along-frame-direction) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-frames#construct-frames-by-projecting-frames-on-mesh-along-frame-direction)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```ts
export interface ConstructFramesByProjectingFramesOnMeshAlongFrameDirectionInput {
  readonly referenceFrameNames: Iterable<CollectionObjectName>;
  readonly baseNameForProjectedFrames: CollectionObjectName;
  readonly meshServingAsProjectionTarget: CollectionObjectName;
  readonly biDirectionalProjection?: boolean;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructFramesByProjectingFramesOnMeshAlongFrameDirection(...))
interface ConstructionOperations {
  constructFramesByProjectingFramesOnMeshAlongFrameDirection(
    input: ConstructFramesByProjectingFramesOnMeshAlongFrameDirectionInput,
    callOptions?: BriosaCallOptions,
  ): Promise<ReadonlyArray<CollectionObjectName>>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Construct Frames By Projecting Frames On Mesh Along Reference Direction {/* #construct-frames-by-projecting-frames-on-mesh-along-reference-direction */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-frames#construct-frames-by-projecting-frames-on-mesh-along-reference-direction) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-frames#construct-frames-by-projecting-frames-on-mesh-along-reference-direction)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```ts
export interface ConstructFramesByProjectingFramesOnMeshAlongReferenceDirectionInput {
  readonly referenceFrameNames: Iterable<CollectionObjectName>;
  readonly baseNameForProjectedFrames: CollectionObjectName;
  readonly objectProvidingDirectionReference: CollectionObjectName;
  readonly meshServingAsProjectionTarget: CollectionObjectName;
  readonly biDirectionalProjection?: boolean;
}

// Member of ConstructionOperations (briosa.constructionOperations.constructFramesByProjectingFramesOnMeshAlongReferenceDirection(...))
interface ConstructionOperations {
  constructFramesByProjectingFramesOnMeshAlongReferenceDirection(
    input: ConstructFramesByProjectingFramesOnMeshAlongReferenceDirectionInput,
    callOptions?: BriosaCallOptions,
  ): Promise<ReadonlyArray<CollectionObjectName>>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Add Surface To Mesh Offset Along Reference Direction {/* #add-surface-to-mesh-offset-along-reference-direction */}

[MP Catalog](/mp-command-catalog/commands/construction-operations-frames#add-surface-to-mesh-offset-along-reference-direction) · [gRPC Contract](/api/grpc/sa-2024.1.0508.5/construction-operations-frames#add-surface-to-mesh-offset-along-reference-direction)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```ts
export interface AddSurfaceToMeshOffsetAlongReferenceDirectionInput {
  readonly referenceFrameNames: Iterable<CollectionObjectName>;
  readonly surfaceForOffsetDistanceComputation: CollectionObjectName;
  readonly collectionForResultFrames: string;
  readonly objectProvidingDirectionReference: CollectionObjectName;
  readonly meshServingAsProjectionTarget: CollectionObjectName;
  readonly surfaceOffsetRange?: number;
  readonly biDirectionalProjection?: boolean;
}

// Member of ConstructionOperations (briosa.constructionOperations.addSurfaceToMeshOffsetAlongReferenceDirection(...))
interface ConstructionOperations {
  addSurfaceToMeshOffsetAlongReferenceDirection(
    input: AddSurfaceToMeshOffsetAlongReferenceDirectionInput,
    callOptions?: BriosaCallOptions,
  ): Promise<void>;
}
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Shared Choice Types {/* #shared-choice-types */}

Use the exact operation entries above and [MP Value Types](./value-types.md). This retained grouping anchor preserves existing bookmarks.

## Related References {/* #related-references */}

Use the exact operation entries above and [MP Value Types](./value-types.md). This retained grouping anchor preserves existing bookmarks.

[Released Source](https://github.com/spatialanalyzer/briosa-js/tree/v0.6.0/targets/2024.1.0508.5)
