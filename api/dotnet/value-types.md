---
title: MP Value Types
description: Client 0.8.0 MP value types and choices for SA 2026.1.0529.7.
toc_max_heading_level: 2
---

# MP Value Types

[SA 2026.1.0529.7](/api/dotnet/value-types) · [SA 2024.1.0508.5](/api/dotnet/sa-2024.1.0508.5/value-types)

These declarations describe the handwritten client **0.8.0** for **SA 2026.1.0529.7**. Generated transport types remain private. Operation pages define required inputs and omission behavior. Numeric protobuf values and public language values have different representations. Use the choices for your exact target.

## `AngularUnits`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public enum AngularUnits
{
    Degrees = 1,
    DegreesMinutesSeconds = 2,
    Radians = 3,
    Milliradians = 4,
    GonsGrad = 5,
    Mils = 6,
    Arcseconds = 7,
    DegreesMinutes = 8,
}
```

## `AsciiFileFormat`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public enum AsciiFileFormat
{
    XYZ = 1,
    XYZOffsetOffset2 = 2,
    XYZNotes = 3,
    RadiusThetaPhi = 4,
    RadiusThetaZ = 5,
    PointNameXYZ = 6,
    PointNameXYZNotes = 7,
    PointNameXYZOffsetOffset2 = 8,
    PointNameXYZUxUyUz = 9,
    PointNameXYZTxTyTzTd = 10,
    PointNameXYZWxWyWzWmag = 11,
    PointNameXYZHighLowTolerance = 12,
    PointNameXYZTxTyTzTdWxWyWz = 13,
    PointNameXYZWxWyWzTxTyTzTd = 14,
    PointNameXYZHighLowToleranceWxWyWz = 15,
    PointNameXYZWxWyWzHighLowTolerance = 16,
    PointNameRadiusThetaPhi = 17,
    PointNameRadiusThetaZ = 18,
    PointNameXYZGroupName = 19,
    PointNameYXZGroupName = 20,
    GroupNamePointNameXYZ = 21,
    GroupNamePointNameXYZOffsetOffset2 = 22,
    GroupNamePointNameXYZNotes = 23,
    GroupNamePointNameXYZUxUyUz = 24,
    GroupNamePointNameRadiusThetaPhi = 25,
    GroupNamePointNameRadiusThetaZ = 26,
    CollectionGroupPointXYZ = 27,
    CollectionGroupPointXYZNotes = 28,
    CollectionGroupPointRadiusThetaPhi = 29,
    CollectionGroupPointRadiusThetaZ = 30,
    XYZIjk = 31,
    VectorNameXYZIjk = 32,
    VectorNameXYZDxDyDzSignedMagnitude = 33,
    VectorGroupNameVectorNameXYZIjk = 34,
    VectorGroupNameVectorNameXYZDxDyDzSignedMagnitude = 35,
    FrameNameXYZRxRyRzTimestamp = 36,
    FrameNameXYZEulerXYZTimestamp = 37,
    FrameNameXYZEulerZYXTimestamp = 38,
    FrameNameXYZEulerZYZTimestamp = 39,
    FrameNameXYZEulerZXZTimestamp = 40,
    FrameNameTransformationMatrixTimestamp = 41,
    TransformationMatrixTimestamp = 42,
    FrameNameXYZQuaternionTimestamp = 43,
    PlaneNameXYZDxDyDzPlaneSize = 44,
}
```

## `AxisIdentifier`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public enum AxisIdentifier
{
    PositiveX = 1,
    NegativeX = 2,
    PositiveY = 3,
    NegativeY = 4,
    PositiveZ = 5,
    NegativeZ = 6,
}
```

## `BSplineFitOptions`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public sealed record BSplineFitOptions
{
    public bool OpenCurve { get; init; } = true;
    public bool UseInterpolationForFit { get; init; } = true;
    public int NumberOfControlPoints { get; init; } = 8;
    public int DegreeOfCurve { get; init; } = 3;
    public BSplinePointSortMode SortMethod { get; init; } = BSplinePointSortMode.UseSelectionOrder;
    public bool SpanAnyGap { get; init; } = true;
    public double TerminationGapLength { get; init; } = 0.0;
    public bool IgnoreProximatePoints { get; init; } = false;
    public double ProximatePointThreshold { get; init; } = 0.0;
    public bool UseGlobalTessellationOptions { get; init; } = true;
    public double MaximumChordalDeviation { get; init; } = 0.05;
    public double MaximumTrimEdgeAngle { get; init; } = 15.0;
    public double TerminationAverageMultiplier { get; init; } = 10.0;
    public double Extension { get; init; } = 0.0;
}
```

## `BSplinePointSortMode`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public enum BSplinePointSortMode
{
    UseSelectionOrder = 1,
    ClosestNeighborsFromFirstSelection = 2,
    ClosestNeighborsInCurveDirection = 3,
}
```

## `BaseColorType`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public enum BaseColorType { Red = 1, Green = 2, Blue = 3 }
```

## `BaseMidColorType`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public enum BaseMidColorType { Red = 1, Green = 2, Gray = 3, Blue = 4 }
```

## `CalloutViewProperties`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public sealed record CalloutViewProperties
{
    public bool LockViewPoint { get; init; }
    public bool RecallWorkingFrame { get; init; }
    public bool RecallVisibleLayer { get; init; }
    public int CalloutLeaderThickness { get; init; } = 2;
    public Color CalloutLeaderColor { get; init; } = new(128, 128, 128);
    public int CalloutBorderThickness { get; init; } = 2;
    public Color CalloutBorderColor { get; init; } = new(0, 0, 255);
    public bool DivideTextWithLines { get; init; }
    public Font Font { get; init; } = new();
}
```

## `ChartName`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public sealed record ChartName { public required string Name { get; init; } }
```

## `ChartType`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public enum ChartType { RunChart = 1, IndividualXMovingRange = 2, BullseyeChart = 3 }
```

## `CloudBoxType`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public enum CloudBoxType
{
    WorldAxisAlignedBox = 1,
    WorkAxisAlignedBox = 2,
    MinimumOrientedBoxUnconditional = 3,
    MinimumOrientedBoxVerifyVolume = 4,
}
```

## `CloudThinningMode`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public enum CloudThinningMode
{
    None = 1,
    Random = 2,
    NthPoint = 3,
}
```

## `CloudThinningOptions`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public sealed record CloudThinningOptions
{
    public CloudThinningMode Mode { get; init; } = CloudThinningMode.NthPoint;
    public int PointIncrement { get; init; } = 5;
    public int MinimumNumberOfPoints { get; init; } = 100;
    public int MaximumNumberOfPoints { get; init; } = 20000;
}
```

## `CloudToCadAlignmentResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public sealed record CloudToCadAlignmentResult
{
    public required double RmsDeviation { get; init; }
    public required double AverageDeviation { get; init; }
    public required double MaximumAbsoluteDeviation { get; init; }
    public required Transform ResultantTransformInWorking { get; init; }
}
```

## `CollectionGroupName`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public sealed record CollectionGroupName
{
    public required string CollectionName { get; init; }
    public required string GroupName { get; init; }
}
```

## `CollectionInstrumentId`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public sealed record CollectionInstrumentId
{
    public required string CollectionName { get; init; }
    public required int InstrumentId { get; init; }
}
```

Set a nonblank collection name and the instrument ID, including an ID of zero.

## `CollectionItemName`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public sealed record CollectionItemName
{
    public required string CollectionName { get; init; }
    public required string ItemName { get; init; }
    public ItemType? ItemType { get; init; }
}
```

Client 0.8.0 takes `CollectionItemName` for 95 inputs on 90 methods that name
an item, and `ConstructTcpFixtureAsync` returns one. Leave `ItemType` unset to
let the server use `Any`. `ItemType.Any` sends `Any` explicitly. Zero or another
undefined value throws `ArgumentOutOfRangeException` before anything is sent.
Choose the type by name and never cast an `ObjectType`. `ObjectType.Plane` is
17, `ItemType.Plane` is 26 and `ItemType.Ellipse` is 17. On SA 2026.1.0529.7, `ItemType` has 42 choices and `ObjectType` has 26.
Enhanced Cloud exists in both.
See [Upgrading from Client 0.7.0 to 0.8.0](./overview.md#upgrading-from-client-070-to-080).

## `CollectionMachineId`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public sealed record CollectionMachineId
{
    public required string CollectionName { get; init; }
    public required int MachineId { get; init; }
}
```

Set a nonblank collection name and the machine ID, including an ID of zero.
`MachineId` is required since Client 0.7.0. With default `System.Text.Json`
settings, deserializing a value without it throws `JsonException`.

## `CollectionName`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public sealed record CollectionName { public required string Name { get; init; } }
```

## `CollectionObjectName`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public sealed record CollectionObjectName
{
    public required string CollectionName { get; init; }
    public required string ObjectName { get; init; }
    public required ObjectType ObjectType { get; init; }
}
```

## `CollectionVectorGroupName`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public sealed record CollectionVectorGroupName
{
    public required string CollectionName { get; init; }
    public required string VectorGroupName { get; init; }
}
```

## `CollimationBaselineMethod`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public enum CollimationBaselineMethod
{
    DeterminedByValue = 1,
    DeterminedFromScale = 2,
    DeterminedFromKnownPoint = 3,
}
```

## `CollimationTiltMode`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public enum CollimationTiltMode
{
    FullCollimation = 1,
    NoTiltCollimation = 2,
}
```

## `Color`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public sealed record Color
{
    public Color() { }

    public Color(uint red, uint green, uint blue) => (Red, Green, Blue) = (red, green, blue);

    public uint Red { get; init; }
    public uint Green { get; init; }
    public uint Blue { get; init; }
}
```

## `ColorRangeMethod`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public enum ColorRangeMethod
{
    SingleColor = 1,
    Continuous = 2,
    TolerancedContinuous = 3,
    TolerancedGoNoGo = 4,
    TolerancedGoNoGoWithWarning = 5,
    DiscreteColors = 6,
}
```

## `ColorizationOptions`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public sealed record ColorizationOptions
{
    public ColorRangeMethod ColorRangeMethod { get; init; } = ColorRangeMethod.Continuous;
    public BaseColorType BaseHighColor { get; init; } = BaseColorType.Blue;
    public BaseMidColorType BaseMidColor { get; init; } = BaseMidColorType.Green;
    public BaseColorType BaseLowColor { get; init; } = BaseColorType.Red;
    public bool DrawTubes { get; init; }
    public bool DrawArrowheads { get; init; } = true;
    public bool IndicateValues { get; init; }
    public double VectorMagnification { get; init; } = 100;
    public int VectorWidth { get; init; } = 1;
    public bool DrawBlotches { get; init; }
    public double BlotchSize { get; init; } = 0.1;
    public bool ShowOutOfToleranceOnly { get; init; }
    public bool ShowColorBarInView { get; init; }
    public bool ShowColorBarPercentages { get; init; } = true;
    public bool ShowColorBarFractions { get; init; }
    public double HighSaturationLimit { get; init; } = 0.5;
    public double LowSaturationLimit { get; init; } = -0.5;
    public double HighTolerance { get; init; } = 0.03;
    public double LowTolerance { get; init; } = -0.03;
}
```

## `CompTechnique`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public enum CompTechnique { Standard = 1, MaxInscribed = 2, MinCircumscribed = 3 }
```

## `ConstructObjectType`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public enum ConstructObjectType
{
    Any = 1,
    Circles = 2,
    Cones = 3,
    Cylinders = 4,
    Lines = 5,
    Planes = 6,
    Slots = 7,
    Spheres = 8,
    CenterPoints = 9,
    SurfacePoints = 10,
    VertexPoints = 11,
}
```

## `CoordinateSystemType`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public enum CoordinateSystemType { Cartesian = 1, Cylindric = 2, Polar = 3 }
```

## `CurrentTrappingStatus`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public sealed record CurrentTrappingStatus
{
    public required bool Active { get; init; }
    public CollectionItemName? FocusedItem { get; init; }
    public CollectionInstrumentId? Instrument { get; init; }
}
```

## `DatasetType`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public enum DatasetType { X = 1, Y = 2, Z = 3, Magnitude = 4 }
```

## `DegreeOfFreedom`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public enum DegreeOfFreedom { Any = 1, LockFocusLocation = 2, LockVertexLocation = 3 }
```

## `DistanceUnits`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public enum DistanceUnits { Meters = 1, Centimeters = 2, Millimeters = 3, Feet = 4, Inches = 5, UsSurveyFeet = 6 }
```

## `DoubleVector6`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public sealed record DoubleVector6
{
    public required IReadOnlyList<double> Values { get; init; }
}
```

## `DynamicCircleMode`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public enum DynamicCircleMode
{
    CylinderAndPlaneHoldPlaneNormal = 1,
    CylinderAndPlaneHoldCylinderAxis = 2,
    ConeAndPlaneHoldPlaneNormal = 3,
    ConeAndPlaneHoldConeAxis = 4,
    SphereAndPlaneIntersection = 5,
    TwoConesIntersection = 6,
    ConeAndCylinderIntersection = 7,
}
```

## `DynamicEllipseMode`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public enum DynamicEllipseMode
{
    CylinderAndPlaneIntersection = 1,
    ConeAndPlaneIntersection = 2,
}
```

## `DynamicLineMode`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public enum DynamicLineMode
{
    ConeAxis = 1,
    CylinderAxis = 2,
    IntersectionOfTwoPlanes = 3,
    BisectTwoLines = 4,
    SlotCenterlineAlongLength = 5,
}
```

## `DynamicPlaneMode`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public enum DynamicPlaneMode
{
    BisectTwoPlanes = 1,
    TwoConesHoldNormalToBestFitPlane = 2,
    TwoConesHoldNormalToFirstConeAxis = 3,
    TwoConesHoldNormalToSecondConeAxis = 4,
    ConeAndCylinderHoldNormalToBestFitPlane = 5,
    ConeAndCylinderHoldNormalToConeAxis = 6,
    ConeAndCylinderHoldNormalToCylinderAxis = 7,
    OffsetPlaneFromPlane = 8,
}
```

## `DynamicPointMode`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public enum DynamicPointMode
{
    IntersectionLineAndPlane = 1,
    IntersectionCylinderAndPlane = 2,
    IntersectionConeAndPlane = 3,
    IntersectionThreePlanes = 4,
    MidPointPerpendicularToTwoLines = 5,
}
```

## `EdgePointMode`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public enum EdgePointMode
{
    IncludeEdges = 1,
    ExcludeEdges = 2,
    EdgesOnly = 3,
}
```

## `EmbeddedReportFile`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public sealed record EmbeddedReportFile
{
    public required string CollectionName { get; init; }
    public required string FileName { get; init; }
}
```

## `ExportDataDelimeterType`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public enum ExportDataDelimeterType { Space = 1, Comma = 2, Tab = 3 }
```

## `ExportTargetNameFormat`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public enum ExportTargetNameFormat { CollectionGroupTarget = 1, GroupTarget = 2, Target = 3, None = 4 }
```

## `ExportVectorNameFormat`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public enum ExportVectorNameFormat { CollectionGroupVector = 1, GroupVector = 2, Vector = 3, None = 4 }
```

## `FeatureCheckCylinderEvalOptions`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public sealed record FeatureCheckCylinderEvalOptions
{
    public required bool EnableActualDiameterOverride { get; init; }
    public required double ActualDiameterOverride { get; init; }
}
```

## `FeatureCheckDatumReference`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public sealed record FeatureCheckDatumReference
{
    public required string ReferenceString { get; init; }
    public required string CadFaces { get; init; }
    public required IReadOnlyList<CollectionObjectName> SaObjects { get; init; }
    public required IReadOnlyList<CollectionObjectName> AuxiliarySaObjects { get; init; }
    public required IReadOnlyList<CollectionItemName> GeometryRelationships { get; init; }
    public required IReadOnlyList<CollectionItemName> AuxiliaryGeometryRelationships { get; init; }
}
```

## `FeatureCheckReportingOptions`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public sealed record FeatureCheckReportingOptions
{
    public required bool ShowFeatureControlFrameSummary { get; init; }
    public required bool IncludeTitle { get; init; }
    public required bool ShowDatumAndToleranceSummary { get; init; }
    public required bool ShowFeatureSummary { get; init; }
    public required bool OnlyCreateFailedVectors { get; init; }
    public required bool ShowPointDetails { get; init; }
    public required bool ShowLowerTierTables { get; init; }
}
```

## `FileReference`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public sealed record FileReference
{
    public required string Path { get; init; }
    public bool EmbeddedFile { get; init; }
}
```

## `FilterProximitySettings`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public sealed record FilterProximitySettings
{
    public required double SurfaceInclusionProximity { get; init; }
    public required double EdgeExclusionProximity { get; init; }
    public required double PlanarInclusionProximity { get; init; }
    public required double PlanarExclusionProximity { get; init; }
    public required double RadialInclusionProximity { get; init; }
    public required double GeometryExtractionTolerance { get; init; }
    public required OffsetDirectionType SurfaceProximityMode { get; init; }
    public required OffsetDirectionType PlanarProximityMode { get; init; }
    public required OffsetDirectionType RadialProximityMode { get; init; }
    public required bool ProjectToPlane { get; init; }
    public required bool AssertPlaneBoundaries { get; init; }
}
```

Set all six distances, all three modes and both flags. Zero and `false` are
valid explicit values.

## `FitConstraintScalarOptions`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public readonly record struct FitConstraintScalarOptions(
    ScalarToleranceLimit High = default,
    ScalarToleranceLimit Low = default);
```

## `FitDofOptions`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public sealed record FitDofOptions
{
    public bool AllowX { get; init; } = true;
    public bool AllowY { get; init; } = true;
    public bool AllowZ { get; init; } = true;
    public bool AllowRx { get; init; } = true;
    public bool AllowRy { get; init; } = true;
    public bool AllowRz { get; init; } = true;
    public bool RotateAboutCentroid { get; init; } = true;
}
```

## `FitMethod`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public enum FitMethod { MinimumRms = 1, BestAxis = 2 }
```

## `Font`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public sealed record Font
{
    public string FontName { get; init; } = "MS Shell Dlg";
    public uint Size { get; init; } = 8;
    public Color Color { get; init; } = new() { Red = 0, Green = 0, Blue = 0 };
}
```

## `FrameAxis`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public enum FrameAxis
{
    X = 1,
    Y = 2,
    Z = 3,
}
```

## `FrameConstructionMethod`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public enum FrameConstructionMethod
{
    OriginXXy = 1,
    OriginXXz = 2,
    OriginYYx = 3,
    OriginYYz = 4,
    OriginZZx = 5,
    OriginXZy = 6,
}
```

## `FrameName`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public sealed record FrameName { public required string Name { get; init; } }
```

## `GdtDistanceBetweenMode`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public enum GdtDistanceBetweenMode
{
    Centroid = 1,
    MinMax = 2,
}
```

## `GdtEvaluationMethod`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public enum GdtEvaluationMethod
{
    None = 1,
    Asme1994 = 2,
    Asme2009 = 3,
    Asme2018 = 4,
    Iso1983 = 5,
    Iso2004 = 6,
    Iso2017 = 7,
}
```

## `GdtExtendedEvaluationMethod`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public enum GdtExtendedEvaluationMethod
{
    LeastSquares = 1,
    HighPoint = 2,
    MinimumSeparation = 3,
    LeastSquaresHighPoint = 4,
    LeastSquares3D = 5,
    LeastSquaresHighPoint1StdDev = 6,
    LeastSquaresHighPoint2StdDev = 7,
    LeastSquaresHighPointHalfway = 8,
    MinimumSeparationHighPoint = 9,
    EqualizedHighPoint = 10,
    EqualizedLsqHighPoint = 11,
}
```

## `GdtFeatureType`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public enum GdtFeatureType
{
    Diameter = 1,
    Radius = 2,
    DistanceBetween = 3,
    Width = 4,
    Length = 5,
    AngleBetween = 6,
    Angularity = 7,
    Perpendicularity = 8,
    Parallelism = 9,
    Circularity = 10,
    Concentricity = 11,
    Cylindricity = 12,
    Straightness = 13,
    SurfaceProfile = 14,
    LineProfile = 15,
    CompositeSurfaceProfile = 16,
    Flatness = 17,
    TruePosition = 18,
    CompositeTruePosition = 19,
    CircularRunout = 20,
    TotalRunout = 21,
}
```

## `GdtMeasurements`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public sealed record GdtMeasurements
{
    public required IReadOnlyList<PointName> PointNames { get; init; }
    public required IReadOnlyList<CollectionObjectName> CloudNames { get; init; }
}
```

## `GdtOptions`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public sealed record GdtOptions
{
    public required bool UseHighPoints { get; init; }
    public required bool ExtrapolateAxialExtent { get; init; }
    public required bool ExcludeFromAutoEvaluation { get; init; }
    public GdtDistanceBetweenMode? DistanceBetweenMode { get; init; }
    public GdtEvaluationMethod? EvaluationMethod { get; init; }
    public required bool CreateActualFeatures { get; init; }
    public required bool CreateSolvedPoints { get; init; }
    public required double CrossSectionCriteria { get; init; }
    public required bool EnableAutoFeatureDetection { get; init; }
}
```

## `GdtToleranceZoneType`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public enum GdtToleranceZoneType
{
    None = 1,
    Cylindrical = 2,
    Planar = 3,
    Spherical = 4,
    RadialArc = 5,
    RadialPlanar = 6,
    Boundary = 7,
    PlanarMedian = 8,
    Surface = 9,
}
```

## `GeometryRelationshipOutlierFilterMetrics`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public sealed record GeometryRelationshipOutlierFilterMetrics
{
    public required double FirstPassRmsError { get; init; }
    public required double FirstPassMaximumError { get; init; }
    public required double FirstPassMinimumError { get; init; }
    public required double FirstPassAverageError { get; init; }
    public required double FinalPassRmsError { get; init; }
    public required double FinalPassMaximumError { get; init; }
    public required double FinalPassMinimumError { get; init; }
    public required double FinalPassAverageError { get; init; }
    public required int TotalInputPointCount { get; init; }
    public required int ExcludePointCount { get; init; }
}
```

## `GeometryRelationshipPointEditMode`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public enum GeometryRelationshipPointEditMode
{
    PointList = 1,
    PointGraph = 2,
    SubSamplerSettings = 3,
}
```

## `GeometryType`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public enum GeometryType { Line = 1, Plane = 2, Circle = 3, Sphere = 4, Cylinder = 5, Cone = 6, Paraboloid = 7, Ellipse = 8, Slot = 9, Torus = 10 }
```

## `GroupAverageResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public sealed record GroupAverageResult
{
    public required double RmsDeviation { get; init; }
    public required double MaxAbsoluteDeviation { get; init; }
    public required double AverageDeviation { get; init; }
}
```

## `InspectionFilter`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public enum InspectionFilter
{
    All = 1,
    Checks = 2,
    Datums = 3,
}
```

## `InstrumentPositionReportingFrame`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public enum InstrumentPositionReportingFrame
{
    InstrumentBase = 1,
    World = 2,
    Working = 3,
}
```

## `InstrumentTargetStatus`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public sealed record InstrumentTargetStatus
{
    public required bool IsLocked { get; init; }
    public required string Name { get; init; }
    public required int NumberOfFaces { get; init; }
    public required int LockedFace { get; init; }
}
```

## `InstrumentTypeName`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public sealed record InstrumentTypeName
{
    public required string Value { get; init; }
}
```

## `ItemType`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public enum ItemType
{
    Any = 1,
    Alignment = 2,
    Annotation = 3,
    BSpline = 4,
    CalibrationApplianceNode = 5,
    CalloutView = 6,
    Chart = 7,
    Circle = 8,
    Cloud = 9,
    EnhancedCloud = 10,
    ScanStripeCloud = 11,
    CrossSectionCloud = 12,
    Cone = 13,
    Cylinder = 14,
    Datum = 15,
    Dimension = 16,
    Ellipse = 17,
    Event = 18,
    FeatureCheck = 19,
    Frame = 20,
    FrameSet = 21,
    Line = 22,
    Paraboloid = 23,
    Perimeter = 24,
    Picture = 25,
    Plane = 26,
    PointGroup = 27,
    PointSet = 28,
    PolySurface = 29,
    Relationship = 30,
    SaDoc = 31,
    SaReport = 32,
    SaReportTemplate = 33,
    ScaleBar = 34,
    ScanStripeMesh = 35,
    Slot = 36,
    Sphere = 37,
    Surface = 38,
    Table = 39,
    TcpFixture = 40,
    Torus = 41,
    VectorGroup = 42,
}
```

## `LrFlipTestResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public sealed record LrFlipTestResult
{
    public required double FrontRange { get; init; }
    public required double FrontAzimuth { get; init; }
    public required double FrontElevation { get; init; }
    public required double FrontQuality { get; init; }
    public required double BackRange { get; init; }
    public required double BackAzimuth { get; init; }
    public required double BackElevation { get; init; }
    public required double BackQuality { get; init; }
    public required double FrontBackDifferenceRange { get; init; }
    public required double FrontBackDifferenceAzimuth { get; init; }
    public required double FrontBackDifferenceElevation { get; init; }
}
```

## `LrLoSeparationTestResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public sealed record LrLoSeparationTestResult
{
    public required int PrimaryLo { get; init; }
    public required int SecondaryLo { get; init; }
    public required int PrimaryLoMeasurementCount { get; init; }
    public required double PrimaryLoRangeMean { get; init; }
    public required double PrimaryLoRangeStandardDeviation { get; init; }
    public required double PrimaryLoQualityMean { get; init; }
    public required double PrimaryLoQualityStandardDeviation { get; init; }
    public required int SecondaryLoMeasurementCount { get; init; }
    public required double SecondaryLoRangeMean { get; init; }
    public required double SecondaryLoRangeStandardDeviation { get; init; }
    public required double SecondaryLoQualityMean { get; init; }
    public required double SecondaryLoQualityStandardDeviation { get; init; }
}
```

## `LrSnrInfo`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public sealed record LrSnrInfo
{
    public required double Snr { get; init; }
    public required int SizeOfDataArray { get; init; }
    public required int PeakValueIndex { get; init; }
    public required double PeakValue { get; init; }
    public required double MeasuredRange { get; init; }
}
```

## `MakeGdtDatumAnnotationOptions`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public sealed record MakeGdtDatumAnnotationOptions
{
    public required string DatumName { get; init; }
    public required IReadOnlyList<CollectionObjectName> Objects { get; init; }
    public required IReadOnlyList<CollectionItemName> GeometryRelationships { get; init; }
    public SurfaceFaceList? SurfaceFaces { get; init; }
    public required CollectionObjectName AuxiliaryObject { get; init; }
    public required CollectionItemName AuxiliaryGeometryRelationship { get; init; }
    public bool IsSlot { get; init; }
    public bool ForceSurfaceFeature { get; init; }
}
```

## `MakeGdtFeatureCheckAnnotationOptions`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public sealed record MakeGdtFeatureCheckAnnotationOptions
{
    public required string FeatureAnnotationName { get; init; }
    public GdtFeatureType FeatureType { get; init; } = GdtFeatureType.TruePosition;
    public required IReadOnlyList<CollectionObjectName> Objects { get; init; }
    public required IReadOnlyList<CollectionItemName> GeometryRelationships { get; init; }
    public SurfaceFaceList? SurfaceFaces { get; init; }
    public bool DecomposeMultipleFeatures { get; init; }
    public bool AutoCreateDiameterChecks { get; init; }
    public bool AutoCreateSlotWidthChecks { get; init; }
    public bool AutoCreateSlotLengthChecks { get; init; }
    public string DatumReferences { get; init; } = "";
    public string Tolerance { get; init; } = "";
    public bool IsSlot { get; init; }
    public bool PerUnitLengthOrArea { get; init; }
    public bool CircularArea { get; init; }
    public double PerUnitLengthDistance { get; init; }
    public double PerUnitLengthStepOverPercent { get; init; } = 50.0;
    public double PerUnitAreaWidthDistance { get; init; }
    public double PerUnitAreaWidthStepOverPercent { get; init; } = 50.0;
    public double PerUnitAreaCircleDiameter { get; init; }
    public double PerUnitAreaDiameterStepOver { get; init; } = 50.0;
    public required CollectionObjectName AuxiliaryObject { get; init; }
    public required CollectionItemName AuxiliaryGeometryRelationship { get; init; }
    public bool UseNominalForDimensionTolerance { get; init; } = true;
    public bool UseReferenceObjectForNominal { get; init; } = true;
    public double NominalDimensionTolerance { get; init; }
    public double LowDimensionTolerance { get; init; } = -0.1;
    public double HighDimensionTolerance { get; init; } = 0.1;
    public GdtToleranceZoneType ToleranceZoneType { get; init; } = GdtToleranceZoneType.None;
    public bool UseProjectedToleranceZone { get; init; }
    public double ProjectedToleranceZone { get; init; }
}
```

## `MeasuredSideForPlanarOffset`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public enum MeasuredSideForPlanarOffset { AbovePlane = 1, ProbeCenter = 2, BelowPlane = 3 }
```

## `MeasuredSideForRadialOffset`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public enum MeasuredSideForRadialOffset { Inside = 1, ProbeCenter = 2, Outside = 3 }
```

## `MpDialogInteractionMode`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public enum MpDialogInteractionMode { BlockApplicationInteraction = 1, AllowApplicationInteraction = 2 }
```

## `MpInteractionMode`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public enum MpInteractionMode { HaltOnFailureOnly = 1, HaltOnFailureOrPartialSuccess = 2, NeverHalt = 3 }
```

## `NormalDirection`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public enum NormalDirection { ProbingDirection = 1, WorkingOriginPositive = 2, RightHandRule = 3 }
```

## `ObjectOriginResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public sealed record ObjectOriginResult
{
    public required Vector VectorRepresentation { get; init; }
    public required double XValue { get; init; }
    public required double YValue { get; init; }
    public required double ZValue { get; init; }
}
```

## `ObjectType`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public enum ObjectType
{
    Any = 1,
    BSpline = 2,
    Circle = 3,
    Cloud = 4,
    EnhancedCloud = 5,
    ScanStripeCloud = 6,
    CrossSectionCloud = 7,
    Cone = 8,
    Cylinder = 9,
    Datum = 10,
    Ellipse = 11,
    Frame = 12,
    FrameSet = 13,
    Line = 14,
    Paraboloid = 15,
    Perimeter = 16,
    Plane = 17,
    PointGroup = 18,
    PointSet = 19,
    PolySurface = 20,
    ScanStripeMesh = 21,
    Slot = 22,
    Sphere = 23,
    Surface = 24,
    Torus = 25,
    VectorGroup = 26,
}
```

## `ObservationInfo`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public sealed record ObservationInfo
{
    public required CollectionInstrumentId Instrument { get; init; }
    public required ObservationSphericalValues SphericalValues { get; init; }
    public required bool Active { get; init; }
    public required string Timestamp { get; init; }
    public required double RmsError { get; init; }
    public required double Temperature { get; init; }
    public required double Pressure { get; init; }
    public required double RelativeHumidity { get; init; }
    public required string InfoData { get; init; }
}
```

## `ObservationSphericalValues`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public sealed record ObservationSphericalValues
{
    public required double Distance { get; init; }
    public required double Azimuth { get; init; }
    public required double Elevation { get; init; }
}
```

## `OffsetDirectionType`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public enum OffsetDirectionType
{
    Both = 1,
    PositiveOnly = 2,
    NegativeOnly = 3,
}
```

## `PerimeterLists`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public sealed record PerimeterLists
{
    public required IReadOnlyList<CollectionObjectName> ScanPerimeters { get; init; }
    public required IReadOnlyList<CollectionObjectName> ExclusionPerimeters { get; init; }
}
```

## `PointDeltaReportOptions`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public sealed record PointDeltaReportOptions
{
    public CoordinateSystemType CoordinateSystem { get; init; } = CoordinateSystemType.Cartesian;
    public string DetailsFormat { get; init; } = "Single";
    public bool ShowPointA { get; init; } = true;
    public bool ShowPointB { get; init; } = true;
    public bool ShowDelta { get; init; } = true;
    public bool ShowMagnitude { get; init; } = true;
    public bool ShowComponent1 { get; init; } = true;
    public bool ShowComponent2 { get; init; } = true;
    public bool ShowComponent3 { get; init; } = true;
    public bool SortPointNames { get; init; }
    public bool ShowToleranceFields { get; init; } = true;
    public bool ColorizeInToleranceFields { get; init; } = true;
}
```

## `PointFilterInputType`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public enum PointFilterInputType { CardinalPoints = 1, InputPoints = 2, NominalCardinalPoints = 3 }
```

## `PointName`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public sealed record PointName
{
    public required string CollectionName { get; init; }
    public required string GroupName { get; init; }
    public required string TargetName { get; init; }
}
```

## `PointOutputType`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public enum PointOutputType
{
    Points = 1,
    CloudPoints = 2,
}
```

## `PointsToPointsRelationshipAssociatedData`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public sealed record PointsToPointsRelationshipAssociatedData
{
    public required IReadOnlyList<PointName> NominalPoints { get; init; }
    public required IReadOnlyList<PointName> ActualPoints { get; init; }
}
```

## `ProjectedPointGradient`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public sealed record ProjectedPointGradient
{
    public required Vector ProjectedPoint { get; init; }
    public required Vector NormalVector { get; init; }
    public required Vector UDirection { get; init; }
    public required Vector VDirection { get; init; }
}
```

## `ProjectionOptions`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public sealed record ProjectionOptions
{
    public string ProjectionType { get; init; } = "Object To Probe Vectors";
    public bool IgnoreEdgeProjections { get; init; }
    public bool OverrideTargetOffsets { get; init; }
    public double OverrideTargetOffsetsValue { get; init; }
    public bool AddExtraMaterialThickness { get; init; }
    public double ExtraMaterialThicknessValue { get; init; }
}
```

## `RGBColorChannel`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public enum RGBColorChannel
{
    Red = 1,
    Green = 2,
    Blue = 3,
    Intensity = 4,
}
```

## `RGBFilterOperation`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public enum RGBFilterOperation
{
    IncrementallyApplyFilter = 1,
    ResetAndApplyFilter = 2,
    ResetAllCloudPointsVisible = 3,
}
```

## `RelWeightingMode`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public enum RelWeightingMode { NormalizeEquationCount = 1, NormalizeEquationCountAndToleranceWidth = 2, ResetAllWeights = 3, NormalizeSquareRootEquationCount = 4, NormalizeSquareRootAndToleranceWidth = 5 }
```

## `RelationshipAssociatedData`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public sealed record RelationshipAssociatedData
{
    public required string RelationshipType { get; init; }
    public required IReadOnlyList<PointName> IndividualPoints { get; init; }
    public required IReadOnlyList<CollectionObjectName> PointGroups { get; init; }
    public required IReadOnlyList<CollectionObjectName> PointClouds { get; init; }
    public required IReadOnlyList<CollectionObjectName> Objects { get; init; }
}
```

## `RelationshipAssociatedDataWithRetrievals`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/BriosaClient.RelationshipReads.cs)

```csharp
public sealed record RelationshipAssociatedDataWithRetrievals
{
    public required string RelationshipType { get; init; }
    public required IReadOnlyList<PointName> IndividualPoints { get; init; }
    public required IReadOnlyList<CollectionObjectName>? PointGroups { get; init; }
    public required IReadOnlyList<CollectionObjectName>? PointClouds { get; init; }
    public required IReadOnlyList<CollectionObjectName>? Objects { get; init; }
    public required IReadOnlyList<OutputRetrieval> OutputRetrievals { get; init; }
}
```

A `null` list was refused, and its record in `OutputRetrievals` reports the
failure. An empty list was retrieved and has no entries. `OutputRetrievals` holds one
[`OutputRetrieval`](./lifecycle.md#operation-failures) for each of the five
outputs, in MP order. See
[Get Relationship Associated Data](./relationship-operations.md#get-relationship-associated-data).

## `RelationshipStatusFlags`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public sealed record RelationshipStatusFlags
{
    public required bool Dormant { get; init; }
    public required bool Success { get; init; }
    public required bool Measured { get; init; }
    public required bool Failed { get; init; }
    public required bool Unmeasured { get; init; }
}
```

## `RelationshipWatchWindowTemplateOptions`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public sealed record RelationshipWatchWindowTemplateOptions
{
    public int LinearPrecision { get; init; } = 4;
    public int AngularPrecision { get; init; } = 3;
    public Font Font { get; init; } = new();
    public Color TextColor { get; init; } = new(0, 0, 255);
    public Color BackgroundColor { get; init; } = new(255, 255, 255);
    public Color HighlightColor { get; init; } = new(255, 0, 0);
    public bool ShowDeviationX { get; init; } = true;
    public bool ShowDeviationY { get; init; } = true;
    public bool ShowDeviationZ { get; init; } = true;
    public bool ShowDeviationMagnitude { get; init; } = true;
    public bool TransparentBackground { get; init; }
    public bool HideUnits { get; init; }
}
```

## `RelationshipWatchWindowUdpSettings`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public sealed record RelationshipWatchWindowUdpSettings
{
    public bool Enabled { get; init; }
    public bool Broadcast { get; init; } = true;
    public string IpAddress { get; init; } = "";
    public int Port { get; init; } = 10000;
}
```

## `RenderModeType`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public enum RenderModeType { Wireframe = 1, HiddenLineRemoved = 2, SolidAndEdges = 3, Solid = 4 }
```

## `ReportOutputOptions`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public sealed record ReportOutputOptions
{
    public required ReportOutputType OutputType { get; init; }
    public string? ExternalPath { get; init; }
    public EmbeddedReportFile? EmbeddedFile { get; init; }
}
```

## `ReportOutputType`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public enum ReportOutputType { None = 1, SaReport = 2, SaDocument = 3, Pdf = 4, Rtf = 5 }
```

## `ReportPageSettings`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public enum ReportPageSettings { Portrait = 1, Landscape = 2 }
```

## `ReportViewOptions`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public sealed record ReportViewOptions
{
    public required ReportViewType ViewType { get; init; }
    public string CollectionName { get; init; } = string.Empty;
    public string CalloutName { get; init; } = string.Empty;
}
```

## `ReportViewType`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public enum ReportViewType { None = 1, CurrentView = 2, CalloutView = 3 }
```

## `RobotActiveJointComponent`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public enum RobotActiveJointComponent
{
    None = 1,
    X = 2,
    Y = 3,
    Z = 4,
    Rx = 5,
    Ry = 6,
    Rz = 7,
    Alpha = 8,
    A = 9,
    D = 10,
    Theta = 11,
}
```

## `RobotCalibrationMetrics`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public sealed record RobotCalibrationMetrics
{
    public required double XyzMax { get; init; }
    public required double XyzAverage { get; init; }
    public required double XyzRms { get; init; }
    public required double OrientMax { get; init; }
    public required double OrientAverage { get; init; }
    public required double OrientRms { get; init; }
    public required double Robustness { get; init; }
}
```

## `RobotModelLinkConfiguration`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public sealed record RobotModelLinkConfiguration
{
    public required RobotModelLinkType LinkType { get; init; }
    public required double DhAlphaComponent { get; init; }
    public required double DhAComponent { get; init; }
    public required double DhDComponent { get; init; }
    public required double DhThetaComponent { get; init; }
    public required double DhXAxisDeflectionFactor { get; init; }
    public required double DhYAxisDeflectionFactor { get; init; }
    public required double DhZAxisDeflectionFactor { get; init; }
    public required double SixDofXComponent { get; init; }
    public required double SixDofYComponent { get; init; }
    public required double SixDofZComponent { get; init; }
    public required double SixDofRxComponent { get; init; }
    public required double SixDofRyComponent { get; init; }
    public required double SixDofRzComponent { get; init; }
    public required RobotActiveJointComponent ActiveJointComponent { get; init; }
    public required double EncoderOffsetValue { get; init; }
    public required double MinimumEncoderLimit { get; init; }
    public required double MaximumEncoderLimit { get; init; }
    public required bool EncoderSenseNegative { get; init; }
    public required bool IncludeAdditionalEncoder { get; init; }
    public required int AdditionalEncoderIndexOffset { get; init; }
    public required bool AdditionalEncoderSenseNegative { get; init; }
    public required double SegmentOriginMassKg { get; init; }
    public required double SegmentCgMassKg { get; init; }
    public required Vector SegmentCgInSegment { get; init; }
}
```

## `RobotModelLinkType`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public enum RobotModelLinkType
{
    Dh = 1,
    SixDof = 2,
}
```

## `SaInteractionMode`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public enum SaInteractionMode { Manual = 1, Automatic = 2, Silent = 3 }
```

## `ScalarToleranceLimit`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public readonly record struct ScalarToleranceLimit(bool Enabled = false, double Value = 0);
```

## `ShowUsmnDialog`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public enum ShowUsmnDialog
{
    No = 1,
    Yes = 2,
    OnToleranceViolation = 3,
}
```

## `SigmoidalGapFitConstraints`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public sealed record SigmoidalGapFitConstraints
{
    public required bool UseSigmoidalGapConstraints { get; init; }
    public required double MinimumGapBoundary { get; init; }
    public required double MinimumGapWeight { get; init; }
    public required double MaximumGapBoundary { get; init; }
    public required double MaximumGapWeight { get; init; }
    public required double NominalGap { get; init; }
    public required double NominalGapWeight { get; init; }
    public required double GradientSteepnessFactor { get; init; }
}
```

## `SlotType`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public enum SlotType { Round = 1, Square = 2 }
```

## `SolverMode`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public enum SolverMode
{
    GaussNewton = 1,
    LevenbergMarquardt = 2,
    GaussNewtonWithGradientSearch = 3,
    DirectSearch = 4,
}
```

## `SphereFitComputationMode`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public enum SphereFitComputationMode { Standard = 1, MaxInscribed = 2, MinCircumscribed = 3 }
```

## `SurfaceAnalysisMode`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public enum SurfaceAnalysisMode { None = 1, Relationship = 2, Normals = 3, Curvature = 4, DeviationRms = 5, DeviationMax = 6, DeviationAverage = 7, DeviationMin = 8, DeviationMaxAbsolute = 9, DeviationMaxDelta = 10, PseudoSurface = 11 }
```

## `SurfaceDissectionMode`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public enum SurfaceDissectionMode
{
    EntireSolid = 1,
    SelectFaces = 2,
}
```

## `SurfaceFaceList`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public sealed record SurfaceFaceList
{
    public required string Value { get; init; }
}
```

## `SurveyTargetType`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public enum SurveyTargetType
{
    Triangle = 1,
    Circle = 2,
}
```

## `SystemString`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public enum SystemString
{
    SaVersion = 1,
    XitFilename = 2,
    MpFilename = 3,
    MpFilenameFullPath = 4,
    DateAndTime = 5,
    Date = 6,
    DateShort = 7,
    Time = 8,
    KeySerialNumber = 9,
    CompanyName = 10,
    UserName = 11,
    LicenseUserName = 12,
    WindowsUserName = 13,
    ComputerName = 14,
}
```

## `TargetComputationMethod`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public enum TargetComputationMethod
{
    UseMostRecentShotFromEachFace = 1,
    UseOnlyMostRecentShot = 2,
    DoNotChangePriorMeasurements = 3,
    ForceNewPointForEachMeasurement = 4,
    RemoveAllPriorShots = 5,
    DeactivateAllPriorShots = 6,
}
```

## `TcpFixtureUncertainties`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public sealed record TcpFixtureUncertainties
{
    public required bool SolutionValid { get; init; }
    public required Transform RefinedTcpInWorking { get; init; }
    public required DoubleVector6 UncertaintiesInTcpFixtureFrame { get; init; }
    public required DoubleVector6 UncertaintiesInWorkingFrame { get; init; }
    public required double RmsError { get; init; }
    public required double MaximumAbsoluteError { get; init; }
    public required double GoodnessOfFit { get; init; }
    public required double Robustness { get; init; }
    public required IReadOnlyList<string> ResultNotes { get; init; }
}
```

## `TemperatureUnits`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public enum TemperatureUnits { Fahrenheit = 1, Celsius = 2 }
```

## `ToleranceLimit`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public readonly record struct ToleranceLimit(bool Enabled = false, double Value = 0);
```

## `ToleranceScalarOptions`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public readonly record struct ToleranceScalarOptions(
    ScalarToleranceLimit High = default,
    ScalarToleranceLimit Low = default);
```

## `ToleranceVectorOptions`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public sealed record ToleranceVectorOptions
{
    public static ToleranceVectorOptions NoLimits { get; } = new();

    public ToleranceLimit HighX { get; init; }
    public ToleranceLimit HighY { get; init; }
    public ToleranceLimit HighZ { get; init; }
    public ToleranceLimit HighMagnitude { get; init; }
    public ToleranceLimit LowX { get; init; }
    public ToleranceLimit LowY { get; init; }
    public ToleranceLimit LowZ { get; init; }
    public ToleranceLimit LowMagnitude { get; init; }
}
```

## `Transform`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public sealed record Transform
{
    public static Transform Identity => new()
    {
        Values =
        [
            1, 0, 0, 0,
            0, 1, 0, 0,
            0, 0, 1, 0,
            0, 0, 0, 1,
        ],
    };

    public required double[] Values { get; init; }
}
```

## `TranslucencyType`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public enum TranslucencyType { Solid = 1, Translucent = 2, Wireframe = 3 }
```

## `UncertaintyCovarianceMatrix`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public sealed record UncertaintyCovarianceMatrix
{
    public required DoubleVector6 Row1 { get; init; }
    public required DoubleVector6 Row2 { get; init; }
    public required DoubleVector6 Row3 { get; init; }
    public required DoubleVector6 Row4 { get; init; }
    public required DoubleVector6 Row5 { get; init; }
    public required DoubleVector6 Row6 { get; init; }
}
```

## `Vector`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public sealed record Vector
{
    public Vector() { }

    [System.Diagnostics.CodeAnalysis.SetsRequiredMembers]
    public Vector(double x, double y, double z) => (X, Y, Z) = (x, y, z);

    public required double X { get; init; }
    public required double Y { get; init; }
    public required double Z { get; init; }
}
```

Set all three coordinates, including zeros. Use `new Vector(0, 1, 2)` or
`new Vector { X = 0, Y = 1, Z = 2 }`. With default .NET 10 `System.Text.Json`
settings, deserializing a vector missing any coordinate throws `JsonException`.

## `VectorName`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public sealed record VectorName
{
    public required string CollectionName { get; init; }
    public required string GroupName { get; init; }
    public required string Name { get; init; }
}
```

## `ViewName`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public sealed record ViewName { public required string Name { get; init; } }
```

## `WcfAxis`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public enum WcfAxis
{
    X = 1,
    Y = 2,
    Z = 3,
}
```

## `WindowState`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public enum WindowState { Maximize = 1, Minimize = 2, Restore = 3, Show = 4, Hide = 5 }
```

## `WorldTransform`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationValues.cs)

```csharp
public sealed record WorldTransform
{
    public required Transform Transform { get; init; }
    public required double ScaleFactor { get; init; }
}
```

Set `ScaleFactor` to `1` for unit scale.

## `WrtlChannelStatus`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/WaveBOperationValues.cs)

```csharp
public sealed record WrtlChannelStatus
{
    public required bool ConnectionStatus { get; init; }
    public required int ActiveChannel { get; init; }
}
```


## `CalibrationApplianceNodeStatus`

```csharp
public sealed record CalibrationApplianceNodeStatus
{
    public required bool InstrumentConnected { get; init; }
    public required bool CalibrationApplianceConnected { get; init; }
}
```

## `CalloutPosition`

```csharp
public sealed record CalloutPosition
{
    public required int XPosition { get; init; }
    public required int YPosition { get; init; }
    public required int XAnchorPosition { get; init; }
    public required int YAnchorPosition { get; init; }
    public required int CalloutWidth { get; init; }
    public required int CalloutHeight { get; init; }
}
```

## `ConstructVectorGroupGroupToGroupCompareResult`

```csharp
public sealed record ConstructVectorGroupGroupToGroupCompareResult
{
    public required int VectorCount { get; init; }
    public required double RmsDeviation { get; init; }
    public required double MaxAbsoluteDeviation { get; init; }
    public required double AverageDeviation { get; init; }
}
```

## `DeleteCollectionsByWildcardResult`

```csharp
public sealed record DeleteCollectionsByWildcardResult
{
    public required int NumDeleted { get; init; }
    public required int NumFailed { get; init; }
}
```

## `DeleteFoldersByWildcardResult`

```csharp
public sealed record DeleteFoldersByWildcardResult
{
    public required int NumDeleted { get; init; }
    public required int NumFailed { get; init; }
}
```

## `DriftCheckResult`

```csharp
public sealed record DriftCheckResult
{
    public required double MaximumError { get; init; }
    public required double RmsError { get; init; }
    public required bool InstrumentAdded { get; init; }
    public CollectionInstrumentId? NewInstrument { get; init; }
}
```

## `EulerXyzTransformComponents`

```csharp
public sealed record EulerXyzTransformComponents
{
    public required double X { get; init; }
    public required double Y { get; init; }
    public required double Z { get; init; }
    public required double Rx { get; init; }
    public required double Ry { get; init; }
    public required double Rz { get; init; }
}
```

## `EulerZxzTransformComponents`

```csharp
public sealed record EulerZxzTransformComponents
{
    public required double X { get; init; }
    public required double Y { get; init; }
    public required double Z { get; init; }
    public required double FirstRz { get; init; }
    public required double Rx { get; init; }
    public required double SecondRz { get; init; }
}
```

## `EulerZyxTransformComponents`

```csharp
public sealed record EulerZyxTransformComponents
{
    public required double X { get; init; }
    public required double Y { get; init; }
    public required double Z { get; init; }
    public required double Rz { get; init; }
    public required double Ry { get; init; }
    public required double Rx { get; init; }
}
```

## `EulerZyzTransformComponents`

```csharp
public sealed record EulerZyzTransformComponents
{
    public required double X { get; init; }
    public required double Y { get; init; }
    public required double Z { get; init; }
    public required double FirstRz { get; init; }
    public required double Ry { get; init; }
    public required double SecondRz { get; init; }
}
```

## `EvaluateFeatureCheckResult`

```csharp
public sealed record EvaluateFeatureCheckResult
{
    public required bool CheckEvaluated { get; init; }
    public required string CheckResult { get; init; }
    public required bool NonUniqueResult { get; init; }
    public required double MeasuredDeviationUpper { get; init; }
    public required double DistanceOutOfToleranceUpper { get; init; }
    public required WorldTransform EvalDeltaTransformUpper { get; init; }
    public required double MeasuredDeviationLower { get; init; }
    public required double DistanceOutOfToleranceLower { get; init; }
    public required WorldTransform EvalDeltaTransformLower { get; init; }
    public required string CheckType { get; init; }
    public required string ToleranceType { get; init; }
    public required double ToleranceSimple { get; init; }
    public required double ToleranceCompositeUpper { get; init; }
    public required double ToleranceCompositeLower { get; init; }
    public required double ToleranceRangeMin { get; init; }
    public required double ToleranceRangeMax { get; init; }
    public required double ToleranceNominalPlusMinusNominal { get; init; }
    public required double ToleranceNominalPlusMinusMinus { get; init; }
    public required double ToleranceNominalPlusMinusPlus { get; init; }
}
```

## `EvaluateFeatureChecksResult`

```csharp
public sealed record EvaluateFeatureChecksResult
{
    public required int TotalPassed { get; init; }
    public required int TotalFailed { get; init; }
    public required int TotalIncomplete { get; init; }
}
```

## `FeatureCheckDatumReferencesResult`

```csharp
public sealed record FeatureCheckDatumReferencesResult
{
    public required FeatureCheckDatumReference Datum1 { get; init; }
    public required FeatureCheckDatumReference Datum2 { get; init; }
    public required FeatureCheckDatumReference Datum3 { get; init; }
}
```

## `FitErrorResult`

```csharp
public sealed record FitErrorResult
{
    public required double RmsError { get; init; }
    public required double MaximumError { get; init; }
}
```

## `FixedXyzTransformComponents`

```csharp
public sealed record FixedXyzTransformComponents
{
    public required double X { get; init; }
    public required double Y { get; init; }
    public required double Z { get; init; }
    public required double Rx { get; init; }
    public required double Ry { get; init; }
    public required double Rz { get; init; }
}
```

## `FixedXyzTransformVectors`

```csharp
public sealed record FixedXyzTransformVectors
{
    public required Vector PositionInWorking { get; init; }
    public required Vector OrientationInWorking { get; init; }
}
```

## `GeneralRelationshipStatistics`

```csharp
public sealed record GeneralRelationshipStatistics
{
    public required double AbsoluteMaxDeviation { get; init; }
    public required double Rms { get; init; }
    public required bool HasSignedDeviation { get; init; }
    public required double SignedMaxDeviation { get; init; }
    public required double SignedMinDeviation { get; init; }
}
```

## `GetCloudPointCountResult`

```csharp
public sealed record GetCloudPointCountResult
{
    public required int PointsCount { get; init; }

    public required double PlanarOffset { get; init; }

    public required double RadialOffset { get; init; }

    public required int ActiveClippingPlanes { get; init; }

}
```

## `GetCloudRGBValuesNearPointResult`

```csharp
public sealed record GetCloudRGBValuesNearPointResult
{
    public required int LowValue { get; init; }

    public required int HighValue { get; init; }

    public required int AverageValue { get; init; }

    public required int StandardDeviation { get; init; }

}
```

## `GetCloudRGBValuesResult`

```csharp
public sealed record GetCloudRGBValuesResult
{
    public required int LowValue { get; init; }

    public required int HighValue { get; init; }

    public required int AverageValue { get; init; }

    public required int StandardDeviation { get; init; }

}
```

## `InstrumentBestFitResult`

```csharp
public sealed record InstrumentBestFitResult
{
    public required Transform TransformInWorking { get; init; }
    public required WorldTransform OptimumTransform { get; init; }
    public required double RmsDeviation { get; init; }
    public required double MaximumAbsoluteDeviation { get; init; }
    public required int NumberOfUnknowns { get; init; }
    public required int NumberOfEquations { get; init; }
    public required double Robustness { get; init; }
}
```

## `InstrumentModelResult`

```csharp
public sealed record InstrumentModelResult
{
    public required string Name { get; init; }
    public required string Model { get; init; }
}
```

## `InstrumentPositionUpdate`

```csharp
public sealed record InstrumentPositionUpdate
{
    public required double XOrR { get; init; }
    public required double YOrTheta { get; init; }
    public required double ZOrPhi { get; init; }
    public required double TimeSinceUpdate { get; init; }
    public required string Timestamp { get; init; }
}
```

## `InstrumentTargetsAndModeProfiles`

```csharp
public sealed record InstrumentTargetsAndModeProfiles
{
    public required IReadOnlyList<string> ModeProfiles { get; init; }
    public required IReadOnlyList<string> TargetNames { get; init; }
}
```

## `InstrumentWeatherSetting`

```csharp
public sealed record InstrumentWeatherSetting
{
    public required double Temperature { get; init; }
    public required double Pressure { get; init; }
    public required double RelativeHumidity { get; init; }
    public required bool SetAutomatically { get; init; }
}
```

## `InstrumentXyzUncertainties`

```csharp
public sealed record InstrumentXyzUncertainties
{
    public required double XUncertainty { get; init; }
    public required double YUncertainty { get; init; }
    public required double ZUncertainty { get; init; }
}
```

## `LastInstrumentIndexResult`

```csharp
public sealed record LastInstrumentIndexResult
{
    public required int InstrumentIndex { get; init; }
    public required CollectionInstrumentId Instrument { get; init; }
}
```

## `LrSelfTestResult`

```csharp
public sealed record LrSelfTestResult
{
    public required double ReferenceArmLength { get; init; }
    public required double ReferenceArmQuality { get; init; }
    public required int MirrorMeasurementCount { get; init; }
    public required double MirrorMeasurementRangeMean { get; init; }
    public required double MirrorMeasurementRangeStandardDeviation { get; init; }
    public required double MirrorMeasurementQualityMean { get; init; }
    public required double MirrorMeasurementQualityStandardDeviation { get; init; }
    public required bool PassedReferenceArmQualityThreshold { get; init; }
    public required bool PassedMirrorOffsetDeltaThreshold { get; init; }
    public required bool PassedMirrorOffsetStandardDeviationThreshold { get; init; }
    public required bool PassedMirrorMeanQualityThreshold { get; init; }
    public required bool PassedOverall { get; init; }
}
```

## `MeshVolumeResult`

```csharp
public sealed record MeshVolumeResult
{
    public required double Above { get; init; }

    public required double Below { get; init; }

}
```

## `PointComparisonResult`

```csharp
public sealed record PointComparisonResult
{
    public required Vector VectorRepresentation { get; init; }
    public required double XValue { get; init; }
    public required double YValue { get; init; }
    public required double ZValue { get; init; }
    public required double Magnitude { get; init; }
    public required PointName ResultingPointName { get; init; }
}
```

## `PointToPointRelationshipStatistics`

```csharp
public sealed record PointToPointRelationshipStatistics
{
    public required double DeltaX { get; init; }
    public required double DeltaY { get; init; }
    public required double DeltaZ { get; init; }
    public required double DeltaMagnitude { get; init; }
    public required CollectionObjectName ReferenceFrame { get; init; }
}
```

## `PointsToObjectsRelationshipStatistics`

```csharp
public sealed record PointsToObjectsRelationshipStatistics
{
    public required double AbsoluteMaxDeviation { get; init; }
    public required double MaxDeviation { get; init; }
    public required double MinDeviation { get; init; }
    public required double AvgDeviation { get; init; }
    public required double Rms { get; init; }
    public required int CandidatePointCount { get; init; }
    public required int SampledPointCount { get; init; }
    public required int RejectedPointCount { get; init; }
    public required int UsedPointCount { get; init; }
    public required int OutOfTolerancePointCount { get; init; }
}
```

## `RelationshipFitResult`

```csharp
public sealed record RelationshipFitResult
{
    public required Transform TransformInReference { get; init; }
    public required WorldTransform TransformInWorking { get; init; }
    public required WorldTransform TransformInWorld { get; init; }
    public required double FitObjectiveValue { get; init; }
}
```

## `ResetCloudBoundingBoxResult`

```csharp
public sealed record ResetCloudBoundingBoxResult
{
    public required double XAxisDimension { get; init; }

    public required double YAxisDimension { get; init; }

    public required double ZAxisDimension { get; init; }

    public required Vector XAxisInWorld { get; init; }

    public required Vector YAxisInWorld { get; init; }

    public required Vector ZAxisInWorld { get; init; }

    public required Vector CentroidInWorld { get; init; }

    public required Transform ReferenceTransformInWorld { get; init; }

    public required Transform ReferenceTransformInWorking { get; init; }

    public required int PointsUsedForBoundingBox { get; init; }

}
```

## `RobotModelLinkParameters`

```csharp
public sealed record RobotModelLinkParameters
{
    public required RobotModelLinkConfiguration Configuration { get; init; }
    public required double EncoderValue { get; init; }
}
```

## `TrackerEdmTheodoliteUncertainties`

```csharp
public sealed record TrackerEdmTheodoliteUncertainties
{
    public required double ThetaDispersion { get; init; }
    public required double ThetaThreshold { get; init; }
    public required double PhiDispersion { get; init; }
    public required double PhiThreshold { get; init; }
    public required double Distance { get; init; }
    public required double DistanceThreshold { get; init; }
}
```

## `TransformAxes`

```csharp
public sealed record TransformAxes
{
    public required Vector Origin { get; init; }
    public required Vector XAxis { get; init; }
    public required Vector YAxis { get; init; }
    public required Vector ZAxis { get; init; }
}
```

## `WorldFixedXyzTransformComponents`

```csharp
public sealed record WorldFixedXyzTransformComponents
{
    public required double X { get; init; }
    public required double Y { get; init; }
    public required double Z { get; init; }
    public required double Rx { get; init; }
    public required double Ry { get; init; }
    public required double Rz { get; init; }
    public required double Scale { get; init; }
}
```

## `WorldFixedXyzTransformVectors`

```csharp
public sealed record WorldFixedXyzTransformVectors
{
    public required Vector PositionInWorking { get; init; }
    public required Vector OrientationInWorking { get; init; }
    public required double Scale { get; init; }
}
```

## `ActiveUnits`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record ActiveUnits
{
    public required string Length { get; init; }
    public required string Angular { get; init; }
    public required string Temperature { get; init; }
}
```

## `AskForStringPullDownVersionResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record AskForStringPullDownVersionResult
{
    public required string Answer { get; init; }
    public required int AnswerIndex { get; init; }
}
```

## `BestFitTransformationGroupToGroupResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record BestFitTransformationGroupToGroupResult
{
    public required Transform TransformInWorking { get; init; }
    public required WorldTransform OptimumTransform { get; init; }
    public required double RmsDeviation { get; init; }
    public required double MaximumAbsoluteDeviation { get; init; }
    public required int NumberOfUnknowns { get; init; }
    public required int NumberOfEquations { get; init; }
    public required double Robustness { get; init; }
}
```

## `ComputeGroupToGroupOrientationRxRyRzResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record ComputeGroupToGroupOrientationRxRyRzResult
{
    public required double Rx { get; init; }
    public required double Ry { get; init; }
    public required double Rz { get; init; }
}
```

## `CreatePointUncertaintyCloudPointSetsResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record CreatePointUncertaintyCloudPointSetsResult
{
    public required CollectionObjectName[] PointGroups { get; init; }
    public required CollectionObjectName[] PointSets { get; init; }
    public required CollectionObjectName[] PointClouds { get; init; }
}
```

## `DirectCadAccessResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record DirectCadAccessResult
{
    public required bool ImportWarnings { get; init; }
    public required string ImportWarningMessages { get; init; }
    public required Vector ExtentsMin { get; init; }
    public required Vector ExtentsMax { get; init; }
}
```

## `GetActiveLanguageResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record GetActiveLanguageResult
{
    public required FileReference LanguageFileName { get; init; }
    public required bool CustomLanguage { get; init; }
}
```

## `GetBSplinePropertiesResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record GetBSplinePropertiesResult
{
    public required int Degree { get; init; }
    public required int Knots { get; init; }
    public required int ControlPoints { get; init; }
    public required double RangeMin { get; init; }
    public required double RangeMax { get; init; }
    public required double Length { get; init; }
}
```

## `GetCirclePropertiesResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record GetCirclePropertiesResult
{
    public required Vector CenterCoordinate { get; init; }
    public required Vector NormalDirection { get; init; }
    public required double Radius { get; init; }
    public required double Diameter { get; init; }
}
```

## `GetConePropertiesResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record GetConePropertiesResult
{
    public required Vector ConeEndPoint { get; init; }
    public required Vector ConeAxis { get; init; }
    public required double ConeLength { get; init; }
    public required double ConeThetaStart { get; init; }
    public required double ConeThetaSpan { get; init; }
    public required double ConeIncludedAngle { get; init; }
    public required double CutLengthFromApex { get; init; }
}
```

## `GetCoordinateForIthPointInPointSetResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record GetCoordinateForIthPointInPointSetResult
{
    public required string PointName { get; init; }
    public required Vector PointCoordinates { get; init; }
}
```

## `GetCylinderPropertiesResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record GetCylinderPropertiesResult
{
    public required Vector BeginCoordinate { get; init; }
    public required Vector EndCoordinate { get; init; }
    public required Vector AxisDirection { get; init; }
    public required double Length { get; init; }
    public required double Radius { get; init; }
    public required double Diameter { get; init; }
    public required bool NominalsPointInward { get; init; }
    public required int Facets { get; init; }
    public required bool EnableThetaExtentDisplayMode { get; init; }
    public required double ThetaStartInDegrees { get; init; }
    public required double ThetaSpanInDegrees { get; init; }
}
```

## `GetDimensionValueResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record GetDimensionValueResult
{
    public required double DimensionsValue { get; init; }
    public required bool NominalValueEnabled { get; init; }
    public required bool HighToleranceEnabled { get; init; }
    public required bool LowToleranceEnabled { get; init; }
    public required double NominalValue { get; init; }
    public required double HighTolerance { get; init; }
    public required double LowTolerance { get; init; }
}
```

## `GetEllipsePropertiesResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record GetEllipsePropertiesResult
{
    public required Vector CenterCoordinate { get; init; }
    public required Vector NormalDirection { get; init; }
    public required double MajorAxisRadius { get; init; }
    public required double MinorAxisRadius { get; init; }
}
```

## `GetEulerParametersForFrameResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record GetEulerParametersForFrameResult
{
    public required double X { get; init; }
    public required double Y { get; init; }
    public required double Z { get; init; }
    public required double E1 { get; init; }
    public required double E2 { get; init; }
    public required double E3 { get; init; }
    public required double E4 { get; init; }
}
```

## `GetEulerParametersForIthFrameInFrameSetResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record GetEulerParametersForIthFrameInFrameSetResult
{
    public required double X { get; init; }
    public required double Y { get; init; }
    public required double Z { get; init; }
    public required double E1 { get; init; }
    public required double E2 { get; init; }
    public required double E3 { get; init; }
    public required double E4 { get; init; }
}
```

## `GetGeomRelationshipAutoVectorsResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record GetGeomRelationshipAutoVectorsResult
{
    public required bool AutoVectorsNominalEnabled { get; init; }
    public required CollectionObjectName AutoVectorsNominalName { get; init; }
    public required bool AutoVectorsFitEnabled { get; init; }
    public required CollectionObjectName AutoVectorsFitName { get; init; }
    public required string PointsType { get; init; }
}
```

## `GetGeomRelationshipCriteriaResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record GetGeomRelationshipCriteriaResult
{
    public required double Nominal { get; init; }
    public required double Measured { get; init; }
    public required double Delta { get; init; }
    public required double LowTolerance { get; init; }
    public required double HighTolerance { get; init; }
    public required double OptimizationDeltaWeight { get; init; }
    public required double OptimizationOutOfToleranceWeight { get; init; }
    public required string IsWithinTolerance { get; init; }
    public required bool HasUncertainty { get; init; }
    public required double Uncertainty { get; init; }
}
```

## `GetGeomRelationshipPointListResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record GetGeomRelationshipPointListResult
{
    public required PointName[] AllPoints { get; init; }
    public required PointName[] UsedPoints { get; init; }
    public required PointName[] IgnoredPoints { get; init; }
}
```

## `GetIthPointFromGroupResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record GetIthPointFromGroupResult
{
    public required PointName CompletePointName { get; init; }
    public required string PointNameOnly { get; init; }
    public required Vector VectorInWorking { get; init; }
}
```

## `GetIthVectorFromVectorGroupResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record GetIthVectorFromVectorGroupResult
{
    public required string VectorName { get; init; }
    public required Vector BeginInWorking { get; init; }
    public required Vector EndInWorking { get; init; }
    public required Vector TotalDeltaInWorking { get; init; }
    public required Vector IjkUnitVectorInWorking { get; init; }
    public required double Magnitude { get; init; }
}
```

## `GetIthVectorFromVectorNameRefListResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record GetIthVectorFromVectorNameRefListResult
{
    public required CollectionObjectName VectorGroupName { get; init; }
    public required string VectorName { get; init; }
    public required Vector BeginInWorking { get; init; }
    public required Vector EndInWorking { get; init; }
    public required Vector TotalDeltaInWorking { get; init; }
    public required Vector IjkUnitVectorInWorking { get; init; }
    public required double Magnitude { get; init; }
}
```

## `GetLinePropertiesResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record GetLinePropertiesResult
{
    public required Vector BeginCoordinate { get; init; }
    public required Vector EndCoordinate { get; init; }
    public required Vector DeltaComponents { get; init; }
    public required double Length { get; init; }
    public required double AngleAboutXFromYInYzPlane { get; init; }
    public required double AngleAboutYFromZInXzPlane { get; init; }
    public required double AngleAboutZFromXInXyPlane { get; init; }
}
```

## `GetMeasurementAuxiliaryDataResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record GetMeasurementAuxiliaryDataResult
{
    public required double Value { get; init; }
    public required string Units { get; init; }
}
```

## `GetMeasurementWeatherDataResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record GetMeasurementWeatherDataResult
{
    public required double Temperature { get; init; }
    public required double Pressure { get; init; }
    public required double Humidity { get; init; }
}
```

## `GetNamedDoubleListVariableMinMaxResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record GetNamedDoubleListVariableMinMaxResult
{
    public required double MinimumValue { get; init; }
    public required double MaximumValue { get; init; }
}
```

## `GetPipeRelationshipCutStatusResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record GetPipeRelationshipCutStatusResult
{
    public required bool Pipe1CutAvailable { get; init; }
    public required bool Pipe1CutActive { get; init; }
    public required bool Pipe2CutAvailable { get; init; }
    public required bool Pipe2CutActive { get; init; }
}
```

## `GetPipeRelationshipPropertiesResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record GetPipeRelationshipPropertiesResult
{
    public required CollectionObjectName Pipe1ObjectName { get; init; }
    public required double Pipe1InnerDiameter { get; init; }
    public required double Pipe1OuterDiameter { get; init; }
    public required double Pipe1CutBegin { get; init; }
    public required double Pipe1CutEnd { get; init; }
    public required CollectionObjectName Pipe2ObjectName { get; init; }
    public required double Pipe2InnerDiameter { get; init; }
    public required double Pipe2OuterDiameter { get; init; }
    public required double Pipe2CutBegin { get; init; }
    public required double Pipe2CutEnd { get; init; }
}
```

## `GetPipeRelationshipWeightsResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record GetPipeRelationshipWeightsResult
{
    public required double OverallWeight { get; init; }
    public required double AxisOffset { get; init; }
    public required double AxisAlignment { get; init; }
    public required double CenterPull { get; init; }
    public required double OutOfMaterialWeight { get; init; }
    public required double OutOfMaterialStaticOffset { get; init; }
    public required bool ConstrainRegionAtOd { get; init; }
    public required bool ConstrainIdOdOverlap { get; init; }
}
```

## `GetPlanePropertiesResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record GetPlanePropertiesResult
{
    public required Vector NormalDirection { get; init; }
    public required Vector PointOnPlane { get; init; }
    public required double DParameter { get; init; }
}
```

## `GetPointCoordinateCylindricalResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record GetPointCoordinateCylindricalResult
{
    public required double RadiusValue { get; init; }
    public required double ThetaValue { get; init; }
    public required double ZValue { get; init; }
}
```

## `GetPointCoordinatePolarResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record GetPointCoordinatePolarResult
{
    public required double RadiusValue { get; init; }
    public required double ThetaValue { get; init; }
    public required double PhiValue { get; init; }
}
```

## `GetPointCoordinateResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record GetPointCoordinateResult
{
    public required Vector VectorRepresentation { get; init; }
    public required double XValue { get; init; }
    public required double YValue { get; init; }
    public required double ZValue { get; init; }
}
```

## `GetPointOfViewParametersResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record GetPointOfViewParametersResult
{
    public required double RotationX { get; init; }
    public required double RotationY { get; init; }
    public required double RotationZ { get; init; }
    public required bool RestoreZoomSettings { get; init; }
    public required double ScaleFactor { get; init; }
    public required double OriginX { get; init; }
    public required double OriginY { get; init; }
    public required bool RestoreRenderMode { get; init; }
}
```

## `GetPointPropertiesResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record GetPointPropertiesResult
{
    public required double PlanarOffset { get; init; }
    public required double RadialOffset { get; init; }
    public required double Ux { get; init; }
    public required double Uy { get; init; }
    public required double Uz { get; init; }
    public required double Umag { get; init; }
    public required ToleranceVectorOptions PositionTolerance { get; init; }
    public required Vector ComponentWeights { get; init; }
}
```

## `GetPointToLineDistanceResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record GetPointToLineDistanceResult
{
    public required Vector VectorRepresentation { get; init; }
    public required double XValue { get; init; }
    public required double YValue { get; init; }
    public required double ZValue { get; init; }
    public required double Magnitude { get; init; }
}
```

## `GetPointToPointDistanceResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record GetPointToPointDistanceResult
{
    public required Vector VectorRepresentation { get; init; }
    public required double XValue { get; init; }
    public required double YValue { get; init; }
    public required double ZValue { get; init; }
    public required double Magnitude { get; init; }
}
```

## `GetPointToleranceResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record GetPointToleranceResult
{
    public required bool UseHighXTolerance { get; init; }
    public required double HighXTolerance { get; init; }
    public required bool UseHighYTolerance { get; init; }
    public required double HighYTolerance { get; init; }
    public required bool UseHighZTolerance { get; init; }
    public required double HighZTolerance { get; init; }
    public required bool UseHighMagTolerance { get; init; }
    public required double HighMagTolerance { get; init; }
    public required bool UseLowXTolerance { get; init; }
    public required double LowXTolerance { get; init; }
    public required bool UseLowYTolerance { get; init; }
    public required double LowYTolerance { get; init; }
    public required bool UseLowZTolerance { get; init; }
    public required double LowZTolerance { get; init; }
    public required bool UseLowMagTolerance { get; init; }
    public required double LowMagTolerance { get; init; }
    public required ToleranceVectorOptions VectorTolerance { get; init; }
}
```

## `GetRelationshipFitConstraintsScalarTypeResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record GetRelationshipFitConstraintsScalarTypeResult
{
    public required bool UseHighTolerance { get; init; }
    public required double HighTolerance { get; init; }
    public required bool UseLowTolerance { get; init; }
    public required double LowTolerance { get; init; }
    public required FitConstraintScalarOptions FitConstraintOptions { get; init; }
}
```

## `GetRelationshipOutlierRejectionScalarTypeResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record GetRelationshipOutlierRejectionScalarTypeResult
{
    public required bool UseHighLimit { get; init; }
    public required double HighLimit { get; init; }
    public required bool UseLowLimit { get; init; }
    public required double LowLimit { get; init; }
}
```

## `GetRelationshipProjectionOptionsResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record GetRelationshipProjectionOptionsResult
{
    public required bool IgnoreEdgeProjections { get; init; }
    public required bool ProbeOffsetsOverrideTargetValues { get; init; }
    public required double ProbeOffsetsOverrideValue { get; init; }
    public required bool AddExtraMaterial { get; init; }
    public required double ExtraMaterialThickness { get; init; }
}
```

## `GetRelationshipSubSamplingOptionsResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record GetRelationshipSubSamplingOptionsResult
{
    public required bool UseEveryIthPoint { get; init; }
    public required int IValue { get; init; }
    public required bool UseNoMoreThanNPoints { get; init; }
    public required int NValue { get; init; }
}
```

## `GetRelationshipToleranceScalarTypeResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record GetRelationshipToleranceScalarTypeResult
{
    public required bool UseHighTolerance { get; init; }
    public required double HighTolerance { get; init; }
    public required bool UseLowTolerance { get; init; }
    public required double LowTolerance { get; init; }
    public required ToleranceScalarOptions ToleranceOptions { get; init; }
}
```

## `GetRelationshipToleranceVectorTypeResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record GetRelationshipToleranceVectorTypeResult
{
    public required bool UseHighXTolerance { get; init; }
    public required double HighXTolerance { get; init; }
    public required bool UseHighYTolerance { get; init; }
    public required double HighYTolerance { get; init; }
    public required bool UseHighZTolerance { get; init; }
    public required double HighZTolerance { get; init; }
    public required bool UseHighMagTolerance { get; init; }
    public required double HighMagTolerance { get; init; }
    public required bool UseLowXTolerance { get; init; }
    public required double LowXTolerance { get; init; }
    public required bool UseLowYTolerance { get; init; }
    public required double LowYTolerance { get; init; }
    public required bool UseLowZTolerance { get; init; }
    public required double LowZTolerance { get; init; }
    public required bool UseLowMagTolerance { get; init; }
    public required double LowMagTolerance { get; init; }
    public required ToleranceVectorOptions VectorTolerance { get; init; }
}
```

## `GetReportTagValueResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record GetReportTagValueResult
{
    public required string TagValueAsString { get; init; }
    public required int TagValueAsInteger { get; init; }
    public required double TagValueAsDouble { get; init; }
}
```

## `GetScaleBarStatsResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record GetScaleBarStatsResult
{
    public required double NominalLength { get; init; }
    public required double ActualLength { get; init; }
    public required double Deviation { get; init; }
}
```

## `GetScreenResolutionResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record GetScreenResolutionResult
{
    public required int IntegerWindowTopLeftXPosition { get; init; }
    public required int IntegerWindowTopLeftYPosition { get; init; }
    public required int IntegerWidth { get; init; }
    public required int IntegerHeight { get; init; }
    public required int ViewWidth { get; init; }
    public required int ViewHeight { get; init; }
}
```

## `GetSlotPropertiesResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record GetSlotPropertiesResult
{
    public required Transform SlotTransform { get; init; }
    public required Vector Center { get; init; }
    public required Vector NormalDirection { get; init; }
    public required double SlotLength { get; init; }
    public required double SlotWidth { get; init; }
    public required bool RoundSlotType { get; init; }
    public required Vector CenterlinePt1 { get; init; }
    public required Vector CenterlinePt2 { get; init; }
}
```

## `GetSpherePropertiesResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record GetSpherePropertiesResult
{
    public required Vector CenterCoordinate { get; init; }
    public required double Radius { get; init; }
    public required double Diameter { get; init; }
}
```

## `GetSurfacePhysicalStatsResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record GetSurfacePhysicalStatsResult
{
    public required double Volume { get; init; }
    public required double Area { get; init; }
}
```

## `GetTorusPropertiesResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record GetTorusPropertiesResult
{
    public required Vector CenterCoordinate { get; init; }
    public required Vector NormalDirection { get; init; }
    public required double MajorRadius { get; init; }
    public required double MinorRadius { get; init; }
}
```

## `GetVectorFromVectorGroupByNameResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record GetVectorFromVectorGroupByNameResult
{
    public required Vector BeginInWorking { get; init; }
    public required Vector EndInWorking { get; init; }
    public required Vector TotalDeltaInWorking { get; init; }
    public required Vector IjkUnitVectorInWorking { get; init; }
    public required double Magnitude { get; init; }
}
```

## `GetVectorGroupPropertiesResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record GetVectorGroupPropertiesResult
{
    public required int TotalVectors { get; init; }
    public required int VectorsInTolerance { get; init; }
    public required int VectorsOutOfTolerance { get; init; }
    public required int InvalidVectors { get; init; }
    public required double VectorsInTolerance2 { get; init; }
    public required double VectorsOutOfTolerance2 { get; init; }
    public required double AbsoluteMaxMagnitude { get; init; }
    public required double AbsoluteMinMagnitude { get; init; }
    public required double MaxMagnitude { get; init; }
    public required double MinMagnitude { get; init; }
    public required double StandardDeviationFromZero { get; init; }
    public required double StandardDeviationFromMean { get; init; }
    public required double AvgMagnitude { get; init; }
    public required double AvgOfAbsMagnitude { get; init; }
    public required double HighToleranceValue { get; init; }
    public required double LowToleranceValue { get; init; }
    public required double RmsValue { get; init; }
}
```

## `GroupToSurfaceFitResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record GroupToSurfaceFitResult
{
    public required WorldTransform OptimumTransform { get; init; }
    public required double RmsDeviation { get; init; }
    public required double MaximumAbsoluteDeviation { get; init; }
}
```

## `MushroomTargetHoleInspectionResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record MushroomTargetHoleInspectionResult
{
    public required double SphereFitRmsError { get; init; }
    public required double SphereFitMaxError { get; init; }
}
```

## `QueryCloudsToObjectsResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record QueryCloudsToObjectsResult
{
    public required double RmsDeviation { get; init; }
    public required double MaximumAbsoluteDeviation { get; init; }
}
```

## `QueryCloudsToSurfaceResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record QueryCloudsToSurfaceResult
{
    public required double RmsDeviation { get; init; }
    public required double MaximumAbsoluteDeviation { get; init; }
}
```

## `QueryFrameToFrameResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record QueryFrameToFrameResult
{
    public required double X { get; init; }
    public required double Y { get; init; }
    public required double Z { get; init; }
    public required double Rx { get; init; }
    public required double Ry { get; init; }
    public required double Rz { get; init; }
}
```

## `QueryGroupsToObjectsResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record QueryGroupsToObjectsResult
{
    public required double RmsDeviation { get; init; }
    public required double MaxAbsoluteDeviation { get; init; }
    public required double AverageDeviation { get; init; }
    public required double StandardDeviation { get; init; }
}
```

## `QueryPointToObjectsResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record QueryPointToObjectsResult
{
    public required double DX { get; init; }
    public required double DY { get; init; }
    public required double DZ { get; init; }
    public required double DMag { get; init; }
    public required CollectionObjectName ResultantObject { get; init; }
}
```

## `QueryPointsToObjectsResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record QueryPointsToObjectsResult
{
    public required double RmsDeviation { get; init; }
    public required double MaxAbsoluteDeviation { get; init; }
    public required double AverageDeviation { get; init; }
    public required double StandardDeviation { get; init; }
}
```

## `SphereAxisCheckResult`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record SphereAxisCheckResult
{
    public required double SphereFitRmsError { get; init; }
    public required double SphereFitMaxError { get; init; }
    public required Vector VectorRepresentation { get; init; }
    public required double XValue { get; init; }
    public required double YValue { get; init; }
    public required double ZValue { get; init; }
    public required double Magnitude { get; init; }
}
```

## `WorkingFrameProperties`

[Released Declaration](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/src/Briosa.Client/OperationResults.cs)

```csharp
public sealed record WorkingFrameProperties
{
    public required string FrameName { get; init; }
    public required string CollectionName { get; init; }
    public required CollectionObjectName WorkingFrame { get; init; }
}
```
