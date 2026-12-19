---
title: Relationship Operations
description: Released Python 0.6.0 operations, exact signatures, and defaults for SA 2026.1.0529.7.
toc_max_heading_level: 2
---

# Relationship Operations

[SA 2026.1.0529.7](/api/python/relationship-operations) · [SA 2024.1.0508.5](/api/python/sa-2024.1.0508.5/relationship-operations)

This reference covers **SA 2026.1.0529.7**, client **0.6.0**. Use the target selector to check which commands and inputs each release supports. Runtime policy and readiness still apply. Implementation does not establish licensed execution of every operation. Follow the linked catalog qualifications, including hardware, fixture, and interactive requirements.

[MP Value Types](./value-types.md) defines the referenced types and exact-target choices. Caller cancellation does not prove that in-flight SA work stopped. Never automatically replay an uncertain operation. The keyword-only `on_mp_completion` observer reports how a successful call's MP command completed; see [MP Completion](./lifecycle.md#mp-completion).

## Enable/Disable Relationships for Optimization {/* #enabledisable-relationships-for-optimization */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#enabledisable-relationships-for-optimization) · [gRPC Contract](/api/grpc/relationship-operations#enabledisable-relationships-for-optimization)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def enable_disable_relationships_for_optimization(
        self,
        relationships: Iterable[CollectionItemName],
        *,
        enable: bool = False,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Geom Relationship Ignore Input Points {/* #geom-relationship-ignore-input-points */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#geom-relationship-ignore-input-points) · [gRPC Contract](/api/grpc/relationship-operations#geom-relationship-ignore-input-points)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def geom_relationship_ignore_input_points(
        self,
        relationship_name: CollectionObjectName,
        *,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Geom Relationship Reuse Ignored Input Points {/* #geom-relationship-reuse-ignored-input-points */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#geom-relationship-reuse-ignored-input-points) · [gRPC Contract](/api/grpc/relationship-operations#geom-relationship-reuse-ignored-input-points)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def geom_relationship_reuse_ignored_input_points(
        self,
        relationship_name: CollectionObjectName,
        *,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Get Geom Relationship Auto Vectors {/* #get-geom-relationship-auto-vectors */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#get-geom-relationship-auto-vectors) · [gRPC Contract](/api/grpc/relationship-operations#get-geom-relationship-auto-vectors)

**[Admission Profiles](/docs/deployment/operation-admission):** `read-only`, `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def get_geom_relationship_auto_vectors(
        self,
        relationship_name: CollectionObjectName,
        *,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> GetGeomRelationshipAutoVectorsResult: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

Parameter and result notes:

| Member | Meaning |
| --- | --- |
| `auto_vectors_nominal_enabled` | MP qualifier: AVN. |
| `auto_vectors_nominal_name` | MP qualifier: AVN. |
| `auto_vectors_fit_enabled` | MP qualifier: AVF. |
| `auto_vectors_fit_name` | MP qualifier: AVF. |

## Get Geom Relationship Cardinal Points {/* #get-geom-relationship-cardinal-points */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#get-geom-relationship-cardinal-points) · [gRPC Contract](/api/grpc/relationship-operations#get-geom-relationship-cardinal-points)

**[Admission Profiles](/docs/deployment/operation-admission):** `read-only`, `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def get_geom_relationship_cardinal_points(
        self,
        relationship_name: CollectionObjectName,
        *,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> list[PointName]: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Get Geom Relationship Criteria {/* #get-geom-relationship-criteria */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#get-geom-relationship-criteria) · [gRPC Contract](/api/grpc/relationship-operations#get-geom-relationship-criteria)

**[Admission Profiles](/docs/deployment/operation-admission):** `read-only`, `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def get_geom_relationship_criteria(
        self,
        relationship_name: CollectionObjectName,
        *,
        criteria: str = "",
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> GetGeomRelationshipCriteriaResult: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Get Geom Relationship Measured Avg Point {/* #get-geom-relationship-measured-avg-point */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#get-geom-relationship-measured-avg-point) · [gRPC Contract](/api/grpc/relationship-operations#get-geom-relationship-measured-avg-point)

**[Admission Profiles](/docs/deployment/operation-admission):** `read-only`, `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def get_geom_relationship_measured_avg_point(
        self,
        relationship_name: CollectionObjectName,
        *,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> PointName: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Get Geom Relationship Measured Geometry {/* #get-geom-relationship-measured-geometry */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#get-geom-relationship-measured-geometry) · [gRPC Contract](/api/grpc/relationship-operations#get-geom-relationship-measured-geometry)

**[Admission Profiles](/docs/deployment/operation-admission):** `read-only`, `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def get_geom_relationship_measured_geometry(
        self,
        relationship_name: CollectionObjectName,
        *,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> CollectionObjectName: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Get Geom Relationship Nominal Avg Point {/* #get-geom-relationship-nominal-avg-point */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#get-geom-relationship-nominal-avg-point) · [gRPC Contract](/api/grpc/relationship-operations#get-geom-relationship-nominal-avg-point)

**[Admission Profiles](/docs/deployment/operation-admission):** `read-only`, `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def get_geom_relationship_nominal_avg_point(
        self,
        relationship_name: CollectionObjectName,
        *,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> PointName: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Get Geom Relationship Nominal Geometry {/* #get-geom-relationship-nominal-geometry */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#get-geom-relationship-nominal-geometry) · [gRPC Contract](/api/grpc/relationship-operations#get-geom-relationship-nominal-geometry)

**[Admission Profiles](/docs/deployment/operation-admission):** `read-only`, `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def get_geom_relationship_nominal_geometry(
        self,
        relationship_name: CollectionObjectName,
        *,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> CollectionObjectName: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Get Geom Relationship Point List {/* #get-geom-relationship-point-list */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#get-geom-relationship-point-list) · [gRPC Contract](/api/grpc/relationship-operations#get-geom-relationship-point-list)

**[Admission Profiles](/docs/deployment/operation-admission):** `read-only`, `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def get_geom_relationship_point_list(
        self,
        relationship_name: CollectionObjectName,
        *,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> GetGeomRelationshipPointListResult: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Get Geom Relationship Projection Plane {/* #get-geom-relationship-projection-plane */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#get-geom-relationship-projection-plane) · [gRPC Contract](/api/grpc/relationship-operations#get-geom-relationship-projection-plane)

**[Admission Profiles](/docs/deployment/operation-admission):** `read-only`, `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def get_geom_relationship_projection_plane(
        self,
        relationship_name: CollectionObjectName,
        *,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> CollectionObjectName: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Get Pipe Relationship Cut Status {/* #get-pipe-relationship-cut-status */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#get-pipe-relationship-cut-status) · [gRPC Contract](/api/grpc/relationship-operations#get-pipe-relationship-cut-status)

**[Admission Profiles](/docs/deployment/operation-admission):** `read-only`, `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def get_pipe_relationship_cut_status(
        self,
        relationship_name: CollectionObjectName,
        *,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> GetPipeRelationshipCutStatusResult: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Get Pipe Relationship Properties {/* #get-pipe-relationship-properties */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#get-pipe-relationship-properties) · [gRPC Contract](/api/grpc/relationship-operations#get-pipe-relationship-properties)

**[Admission Profiles](/docs/deployment/operation-admission):** `read-only`, `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def get_pipe_relationship_properties(
        self,
        relationship_name: CollectionObjectName,
        *,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> GetPipeRelationshipPropertiesResult: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Get Pipe Relationship Weights {/* #get-pipe-relationship-weights */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#get-pipe-relationship-weights) · [gRPC Contract](/api/grpc/relationship-operations#get-pipe-relationship-weights)

**[Admission Profiles](/docs/deployment/operation-admission):** `read-only`, `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def get_pipe_relationship_weights(
        self,
        relationship_name: CollectionObjectName,
        *,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> GetPipeRelationshipWeightsResult: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Get Relationship Fit Constraints (Scalar Type) {/* #get-relationship-fit-constraints-scalar-type */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#get-relationship-fit-constraints-scalar-type) · [gRPC Contract](/api/grpc/relationship-operations#get-relationship-fit-constraints-scalar-type)

**[Admission Profiles](/docs/deployment/operation-admission):** `read-only`, `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def get_relationship_fit_constraints_scalar_type(
        self,
        relationship_name: CollectionObjectName,
        *,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> GetRelationshipFitConstraintsScalarTypeResult: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Get Relationship Outlier Rejection (Scalar Type) {/* #get-relationship-outlier-rejection-scalar-type */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#get-relationship-outlier-rejection-scalar-type) · [gRPC Contract](/api/grpc/relationship-operations#get-relationship-outlier-rejection-scalar-type)

**[Admission Profiles](/docs/deployment/operation-admission):** `read-only`, `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def get_relationship_outlier_rejection_scalar_type(
        self,
        relationship_name: CollectionObjectName,
        *,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> GetRelationshipOutlierRejectionScalarTypeResult: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Get Relationship Projection Options {/* #get-relationship-projection-options */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#get-relationship-projection-options) · [gRPC Contract](/api/grpc/relationship-operations#get-relationship-projection-options)

**[Admission Profiles](/docs/deployment/operation-admission):** `read-only`, `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def get_relationship_projection_options(
        self,
        relationship_name: CollectionObjectName,
        *,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> GetRelationshipProjectionOptionsResult: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Get Relationship Reporting Frame {/* #get-relationship-reporting-frame */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#get-relationship-reporting-frame) · [gRPC Contract](/api/grpc/relationship-operations#get-relationship-reporting-frame)

**[Admission Profiles](/docs/deployment/operation-admission):** `read-only`, `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def get_relationship_reporting_frame(
        self,
        relationship_name: CollectionObjectName,
        *,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> CollectionObjectName: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Get Relationship Sigmoidal Gap Fit Constraints {/* #get-relationship-sigmoidal-gap-fit-constraints */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#get-relationship-sigmoidal-gap-fit-constraints) · [gRPC Contract](/api/grpc/relationship-operations#get-relationship-sigmoidal-gap-fit-constraints)

**[Admission Profiles](/docs/deployment/operation-admission):** `read-only`, `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def get_relationship_sigmoidal_gap_fit_constraints(
        self,
        relationship_name: CollectionItemName,
        *,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> SigmoidalGapFitConstraints: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Get Relationship Sub Sampling Options {/* #get-relationship-sub-sampling-options */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#get-relationship-sub-sampling-options) · [gRPC Contract](/api/grpc/relationship-operations#get-relationship-sub-sampling-options)

**[Admission Profiles](/docs/deployment/operation-admission):** `read-only`, `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def get_relationship_sub_sampling_options(
        self,
        relationship_name: CollectionObjectName,
        *,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> GetRelationshipSubSamplingOptionsResult: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Get Relationship Tolerance (Scalar Type) {/* #get-relationship-tolerance-scalar-type */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#get-relationship-tolerance-scalar-type) · [gRPC Contract](/api/grpc/relationship-operations#get-relationship-tolerance-scalar-type)

**[Admission Profiles](/docs/deployment/operation-admission):** `read-only`, `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def get_relationship_tolerance_scalar_type(
        self,
        relationship_name: CollectionObjectName,
        *,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> GetRelationshipToleranceScalarTypeResult: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Get Relationship Tolerance (Vector Type) {/* #get-relationship-tolerance-vector-type */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#get-relationship-tolerance-vector-type) · [gRPC Contract](/api/grpc/relationship-operations#get-relationship-tolerance-vector-type)

**[Admission Profiles](/docs/deployment/operation-admission):** `read-only`, `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def get_relationship_tolerance_vector_type(
        self,
        relationship_name: CollectionObjectName,
        *,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> GetRelationshipToleranceVectorTypeResult: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Get Relationship Type {/* #get-relationship-type */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#get-relationship-type) · [gRPC Contract](/api/grpc/relationship-operations#get-relationship-type)

**[Admission Profiles](/docs/deployment/operation-admission):** `read-only`, `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def get_relationship_type(
        self,
        relationship_name: CollectionObjectName,
        *,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> str: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Get Relationship Weighting {/* #get-relationship-weighting */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#get-relationship-weighting) · [gRPC Contract](/api/grpc/relationship-operations#get-relationship-weighting)

**[Admission Profiles](/docs/deployment/operation-admission):** `read-only`, `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def get_relationship_weighting(
        self,
        relationship_name: CollectionObjectName,
        *,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> float: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Make Pipe Fitting Relationship {/* #make-pipe-fitting-relationship */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#make-pipe-fitting-relationship) · [gRPC Contract](/api/grpc/relationship-operations#make-pipe-fitting-relationship)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def make_pipe_fitting_relationship(
        self,
        relationship_name: CollectionObjectName,
        pipe_1_object_name: CollectionObjectName,
        pipe_2_object_name: CollectionObjectName,
        *,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Make Pipe Relationship Cut {/* #make-pipe-relationship-cut */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#make-pipe-relationship-cut) · [gRPC Contract](/api/grpc/relationship-operations#make-pipe-relationship-cut)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def make_pipe_relationship_cut(
        self,
        relationship_name: CollectionObjectName,
        *,
        pipe_1_make_cut: bool = True,
        pipe_1_create_frame: bool = False,
        pipe_1_frame_name: CollectionObjectName,
        pipe_2_make_cut: bool = True,
        pipe_2_create_frame: bool = False,
        pipe_2_frame_name: CollectionObjectName,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Pipe Relationship Force Cut to Frame {/* #pipe-relationship-force-cut-to-frame */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#pipe-relationship-force-cut-to-frame) · [gRPC Contract](/api/grpc/relationship-operations#pipe-relationship-force-cut-to-frame)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def pipe_relationship_force_cut_to_frame(
        self,
        relationship_name: CollectionObjectName,
        *,
        pipe_1_force_cut_to_frame: bool = True,
        pipe_1_frame_name: CollectionObjectName,
        pipe_2_force_cut_to_frame: bool = True,
        pipe_2_frame_name: CollectionObjectName,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Set Geom Relationship Auto Measure Nominal Feature {/* #set-geom-relationship-auto-measure-nominal-feature */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#set-geom-relationship-auto-measure-nominal-feature) · [gRPC Contract](/api/grpc/relationship-operations#set-geom-relationship-auto-measure-nominal-feature)

**[Admission Profiles](/docs/deployment/operation-admission):** `device`, `full` · **Risk Flags:** `device_config` · **Duration Class:** `quick`

```python
async def set_geom_relationship_auto_measure_nominal_feature(
        self,
        relationship_name: CollectionObjectName,
        *,
        trap_clouds: bool = True,
        instrument_id: CollectionInstrumentId,
        measurement_mode: str = "",
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

Parameter and result notes:

| Member | Meaning |
| --- | --- |
| `trap_clouds` | False selects geometry. |

## Set Geom Relationship Auto Vectors Nominal (AVN) {/* #set-geom-relationship-auto-vectors-nominal-avn */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#set-geom-relationship-auto-vectors-nominal-avn) · [gRPC Contract](/api/grpc/relationship-operations#set-geom-relationship-auto-vectors-nominal-avn)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def set_geom_relationship_auto_vectors_nominal_avn(
        self,
        relationship_name: CollectionObjectName,
        *,
        create_auto_vectors_avn: bool = False,
        points_type: PointFilterInputType = PointFilterInputType.CARDINAL_POINTS,
        use_vector_group_custom_prefix: bool = False,
        vector_group_custom_prefix: str = "",
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Set Geom Relationship Cardinal Points {/* #set-geom-relationship-cardinal-points */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#set-geom-relationship-cardinal-points) · [gRPC Contract](/api/grpc/relationship-operations#set-geom-relationship-cardinal-points)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def set_geom_relationship_cardinal_points(
        self,
        relationship_name: CollectionObjectName,
        *,
        create_cardinal_pts_when_fitting: bool = True,
        prefix_cardinal_pts_name_with_rel_name: bool = True,
        cardinal_pts_group_name: str = "GR-Cardinal Pts",
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Set Geom Relationship Criteria {/* #set-geom-relationship-criteria */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#set-geom-relationship-criteria) · [gRPC Contract](/api/grpc/relationship-operations#set-geom-relationship-criteria)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def set_geom_relationship_criteria(
        self,
        relationship_name: CollectionObjectName,
        *,
        criteria: str = "",
        show_in_report: bool = True,
        tolerance_options: ToleranceScalarOptions = ToleranceScalarOptions.DEFAULT,
        optimization_delta_weight: float = 0.000000,
        optimization_out_of_tolerance_weight: float = 0.000000,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Set Geom Relationship Measured Geometry {/* #set-geom-relationship-measured-geometry */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#set-geom-relationship-measured-geometry) · [gRPC Contract](/api/grpc/relationship-operations#set-geom-relationship-measured-geometry)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def set_geom_relationship_measured_geometry(
        self,
        relationship_name: CollectionObjectName,
        measured_geometry: CollectionObjectName,
        *,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Set Geom Relationship Nominal Avg Point {/* #set-geom-relationship-nominal-avg-point */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#set-geom-relationship-nominal-avg-point) · [gRPC Contract](/api/grpc/relationship-operations#set-geom-relationship-nominal-avg-point)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def set_geom_relationship_nominal_avg_point(
        self,
        relationship_name: CollectionObjectName,
        *,
        compare_to_nominal: bool = True,
        nominal_average_point: PointName,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Set Geom Relationship Nominal Geometry {/* #set-geom-relationship-nominal-geometry */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#set-geom-relationship-nominal-geometry) · [gRPC Contract](/api/grpc/relationship-operations#set-geom-relationship-nominal-geometry)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def set_geom_relationship_nominal_geometry(
        self,
        relationship_name: CollectionObjectName,
        *,
        compare_to_nominal: bool = True,
        nominal_geometry: CollectionObjectName,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Set Geom Relationship Projection Plane {/* #set-geom-relationship-projection-plane */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#set-geom-relationship-projection-plane) · [gRPC Contract](/api/grpc/relationship-operations#set-geom-relationship-projection-plane)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def set_geom_relationship_projection_plane(
        self,
        relationship_name: CollectionObjectName,
        *,
        project_to_plane: bool = True,
        projection_plane_name: CollectionObjectName,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Set Object to Object Direction Relationship Fit Constraints {/* #set-object-to-object-direction-relationship-fit-constraints */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#set-object-to-object-direction-relationship-fit-constraints) · [gRPC Contract](/api/grpc/relationship-operations#set-object-to-object-direction-relationship-fit-constraints)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def set_object_to_object_direction_relationship_fit_constraints(
        self,
        relationship_name: CollectionObjectName,
        *,
        angle_between_vectors_fit_constraints: FitConstraintScalarOptions = FitConstraintScalarOptions.DEFAULT,
        mutual_perpendicular_length_fit_constraints: FitConstraintScalarOptions = FitConstraintScalarOptions.DEFAULT,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Set Object to Object Direction Relationship Tolerances {/* #set-object-to-object-direction-relationship-tolerances */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#set-object-to-object-direction-relationship-tolerances) · [gRPC Contract](/api/grpc/relationship-operations#set-object-to-object-direction-relationship-tolerances)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def set_object_to_object_direction_relationship_tolerances(
        self,
        relationship_name: CollectionItemName,
        angle_between_vectors_tolerances: ToleranceScalarOptions,
        mutual_perpendicular_length_tolerances: ToleranceScalarOptions,
        *,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Set Pipe Relationship Segment Properties {/* #set-pipe-relationship-segment-properties */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#set-pipe-relationship-segment-properties) · [gRPC Contract](/api/grpc/relationship-operations#set-pipe-relationship-segment-properties)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def set_pipe_relationship_segment_properties(
        self,
        relationship_name: CollectionObjectName,
        *,
        pipe_1_inner_diameter: float = 0.000000,
        pipe_1_outer_diameter: float = 0.000000,
        pipe_1_cut_begin: float = 0.000000,
        pipe_1_cut_end: float = 0.000000,
        pipe_2_inner_diameter: float = 0.000000,
        pipe_2_outer_diameter: float = 0.000000,
        pipe_2_cut_begin: float = 0.000000,
        pipe_2_cut_end: float = 0.000000,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Set Pipe Relationship Weights {/* #set-pipe-relationship-weights */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#set-pipe-relationship-weights) · [gRPC Contract](/api/grpc/relationship-operations#set-pipe-relationship-weights)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def set_pipe_relationship_weights(
        self,
        relationship_name: CollectionObjectName,
        *,
        overall_weight: float = 1.000000,
        axis_offset: float = 2.000000,
        axis_alignment: float = 1.000000,
        center_pull: float = 0.100000,
        out_of_material_weight: float = 10.000000,
        out_of_material_offset: float = 1.000000,
        constrain_region_at_od: bool = False,
        constrain_id_od_overlap: bool = False,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Set Relationship Auto Vectors Fit (AVF) {/* #set-relationship-auto-vectors-fit-avf */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#set-relationship-auto-vectors-fit-avf) · [gRPC Contract](/api/grpc/relationship-operations#set-relationship-auto-vectors-fit-avf)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def set_relationship_auto_vectors_fit_avf(
        self,
        relationship_name: CollectionObjectName,
        *,
        create_auto_vectors_avf: bool = False,
        use_vector_group_custom_prefix: bool = False,
        vector_group_custom_prefix: str = "",
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Set Relationship Auto Vectors Group Default Prefix {/* #set-relationship-auto-vectors-group-default-prefix */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#set-relationship-auto-vectors-group-default-prefix) · [gRPC Contract](/api/grpc/relationship-operations#set-relationship-auto-vectors-group-default-prefix)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def set_relationship_auto_vectors_group_default_prefix(
        self,
        *,
        geom_rel_avn_vg_default_prefix: str = "GR-AVN-",
        geom_rel_avf_vg_default_prefix: str = "GR-AVF-",
        non_geom_rel_vg_default_prefix: str = "Auto Vectors: ",
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Set Relationship Desired Meas Count {/* #set-relationship-desired-meas-count */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#set-relationship-desired-meas-count) · [gRPC Contract](/api/grpc/relationship-operations#set-relationship-desired-meas-count)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def set_relationship_desired_meas_count(
        self,
        relationship_name: CollectionObjectName,
        *,
        desired_measurement_count: int = 0,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Set Relationship Dormant Status {/* #set-relationship-dormant-status */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#set-relationship-dormant-status) · [gRPC Contract](/api/grpc/relationship-operations#set-relationship-dormant-status)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def set_relationship_dormant_status(
        self,
        relationships: Iterable[CollectionItemName],
        *,
        dormant_status: bool = False,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Set Relationship Fit Constraints (Scalar Type) {/* #set-relationship-fit-constraints-scalar-type */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#set-relationship-fit-constraints-scalar-type) · [gRPC Contract](/api/grpc/relationship-operations#set-relationship-fit-constraints-scalar-type)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def set_relationship_fit_constraints_scalar_type(
        self,
        relationship_name: CollectionObjectName,
        *,
        fit_constraint_options: FitConstraintScalarOptions = FitConstraintScalarOptions.DEFAULT,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Set Relationship Orientation Fit Constraints (Vector Type) {/* #set-relationship-orientation-fit-constraints-vector-type */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#set-relationship-orientation-fit-constraints-vector-type) · [gRPC Contract](/api/grpc/relationship-operations#set-relationship-orientation-fit-constraints-vector-type)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def set_relationship_orientation_fit_constraints_vector_type(
        self,
        relationship_name: CollectionObjectName,
        orientation_vector_constraint: ToleranceVectorOptions,
        *,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Set Relationship Outlier Rejection (Scalar Type) {/* #set-relationship-outlier-rejection-scalar-type */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#set-relationship-outlier-rejection-scalar-type) · [gRPC Contract](/api/grpc/relationship-operations#set-relationship-outlier-rejection-scalar-type)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def set_relationship_outlier_rejection_scalar_type(
        self,
        relationship_name: CollectionObjectName,
        *,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Set Relationship Position Fit Constraints (Vector Type) {/* #set-relationship-position-fit-constraints-vector-type */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#set-relationship-position-fit-constraints-vector-type) · [gRPC Contract](/api/grpc/relationship-operations#set-relationship-position-fit-constraints-vector-type)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def set_relationship_position_fit_constraints_vector_type(
        self,
        relationship_name: CollectionObjectName,
        position_vector_constraint: ToleranceVectorOptions,
        *,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Set Relationship Projection Options {/* #set-relationship-projection-options */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#set-relationship-projection-options) · [gRPC Contract](/api/grpc/relationship-operations#set-relationship-projection-options)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def set_relationship_projection_options(
        self,
        relationship_name: CollectionObjectName,
        *,
        projection_options: ProjectionOptions = ProjectionOptions.DEFAULT,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Set Relationship Reporting Frame {/* #set-relationship-reporting-frame */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#set-relationship-reporting-frame) · [gRPC Contract](/api/grpc/relationship-operations#set-relationship-reporting-frame)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def set_relationship_reporting_frame(
        self,
        relationship_name: CollectionObjectName,
        reporting_frame: CollectionObjectName,
        *,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Set Relationship Sigmoidal Gap Fit Constraints {/* #set-relationship-sigmoidal-gap-fit-constraints */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#set-relationship-sigmoidal-gap-fit-constraints) · [gRPC Contract](/api/grpc/relationship-operations#set-relationship-sigmoidal-gap-fit-constraints)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def set_relationship_sigmoidal_gap_fit_constraints(
        self,
        relationship_name: CollectionObjectName,
        *,
        use_sigmoidal_gap_constraints: bool = True,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Set Relationship Sub Sampling Options {/* #set-relationship-sub-sampling-options */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#set-relationship-sub-sampling-options) · [gRPC Contract](/api/grpc/relationship-operations#set-relationship-sub-sampling-options)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def set_relationship_sub_sampling_options(
        self,
        relationship_name: CollectionObjectName,
        *,
        use_every_ith_point: bool = False,
        i_value: int = 20,
        use_no_more_than_n_points: bool = True,
        n_value: int = 10000,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Set Relationship Tolerance (Scalar Type) {/* #set-relationship-tolerance-scalar-type */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#set-relationship-tolerance-scalar-type) · [gRPC Contract](/api/grpc/relationship-operations#set-relationship-tolerance-scalar-type)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def set_relationship_tolerance_scalar_type(
        self,
        relationship_name: CollectionObjectName,
        *,
        tolerance_options: ToleranceScalarOptions = ToleranceScalarOptions.DEFAULT,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Set Relationship Tolerance (Vector Type) {/* #set-relationship-tolerance-vector-type */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#set-relationship-tolerance-vector-type) · [gRPC Contract](/api/grpc/relationship-operations#set-relationship-tolerance-vector-type)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def set_relationship_tolerance_vector_type(
        self,
        relationship_name: CollectionObjectName,
        vector_tolerance: ToleranceVectorOptions,
        *,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Set Relationship Voxel Cloud Display {/* #set-relationship-voxel-cloud-display */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#set-relationship-voxel-cloud-display) · [gRPC Contract](/api/grpc/relationship-operations#set-relationship-voxel-cloud-display)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def set_relationship_voxel_cloud_display(
        self,
        relationship_name: CollectionObjectName,
        *,
        enable_voxel_cloud_display: bool = True,
        voxel_size: float = -1.000000,
        min_pts_count_per_voxel: int = 3,
        voxel_rendering_diameter: float = 125.000000,
        surface_analysis_mode: SurfaceAnalysisMode = SurfaceAnalysisMode.RELATIONSHIP,
        colorization_options: ColorizationOptions = ColorizationOptions.DEFAULT,
        show_color_bar_in_view: bool = False,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

Parameter and result notes:

| Member | Meaning |
| --- | --- |
| `voxel_size` | -1.0 selects automatic detection. |
| `voxel_rendering_diameter` | -1.0 selects fast rendering. |

## Set Relationship Weighting {/* #set-relationship-weighting */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#set-relationship-weighting) · [gRPC Contract](/api/grpc/relationship-operations#set-relationship-weighting)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def set_relationship_weighting(
        self,
        relationship_name: CollectionObjectName,
        *,
        weight: float = 0.000000,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Set Relationship Weights Normalized {/* #set-relationship-weights-normalized */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#set-relationship-weights-normalized) · [gRPC Contract](/api/grpc/relationship-operations#set-relationship-weights-normalized)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def set_relationship_weights_normalized(
        self,
        collection_name: CollectionName,
        *,
        pick_weighting_mode: RelWeightingMode = RelWeightingMode.NORMALIZE_EQUATION_COUNT,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Generate Geometry Relationship Summary {/* #generate-geometry-relationship-summary */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#generate-geometry-relationship-summary) · [gRPC Contract](/api/grpc/relationship-operations#generate-geometry-relationship-summary)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def generate_geometry_relationship_summary(
        self,
        relationship_ref_list: Iterable[CollectionItemName],
        *,
        summary_table_name: str = "Geometry Relationship Summary",
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Edit Geometry Relationship Point List {/* #edit-geometry-relationship-point-list */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#edit-geometry-relationship-point-list) · [gRPC Contract](/api/grpc/relationship-operations#edit-geometry-relationship-point-list)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full`, each only with the [interactive opt-in](/docs/deployment/operation-admission#interactive-operations) · **Risk Flags:** `interactive_ui` · **Duration Class:** `interactive`

```python
async def edit_geometry_relationship_point_list(
        self,
        relationship_name: CollectionItemName,
        *,
        point_edit_mode: GeometryRelationshipPointEditMode = GeometryRelationshipPointEditMode.POINT_LIST,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Filter Geometry Relationship Outlier Cloud Points {/* #filter-geometry-relationship-outlier-cloud-points */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#filter-geometry-relationship-outlier-cloud-points) · [gRPC Contract](/api/grpc/relationship-operations#filter-geometry-relationship-outlier-cloud-points)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** `destructive` · **Duration Class:** `quick`

```python
async def filter_geometry_relationship_outlier_cloud_points(
        self,
        relationship_name: CollectionItemName,
        *,
        sigma_threshold: float = 3.0,
        modify_existing_input_clouds: bool = False,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> GeometryRelationshipOutlierFilterMetrics: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Relationship Watch Window Template {/* #relationship-watch-window-template */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#relationship-watch-window-template) · [gRPC Contract](/api/grpc/relationship-operations#relationship-watch-window-template)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def relationship_watch_window_template(
        self,
        watch_window_template_name: CollectionObjectName,
        options: RelationshipWatchWindowTemplateOptions,
        *,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

Parameter and result notes:

| Member | Meaning |
| --- | --- |
| `show_deviation_x` | MP qualifier: Rx. |
| `show_deviation_y` | MP qualifier: Ry. |
| `show_deviation_z` | MP qualifier: Rz. |

## Make Point to Point Relationship {/* #make-point-to-point-relationship */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#make-point-to-point-relationship) · [gRPC Contract](/api/grpc/relationship-operations#make-point-to-point-relationship)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def make_point_to_point_relationship(
        self,
        relationship_name: CollectionItemName,
        first_point_name: PointName,
        second_point_name: PointName,
        tolerance: ToleranceVectorOptions,
        constraint: ToleranceVectorOptions,
        *,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Make Frame to Frame Relationship {/* #make-frame-to-frame-relationship */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#make-frame-to-frame-relationship) · [gRPC Contract](/api/grpc/relationship-operations#make-frame-to-frame-relationship)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def make_frame_to_frame_relationship(
        self,
        relationship_name: CollectionItemName,
        first_frame_name: CollectionObjectName,
        second_frame_name: CollectionObjectName,
        orientation_tolerance: ToleranceScalarOptions,
        position_tolerance: ToleranceVectorOptions,
        *,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Make Points to Objects Relationship {/* #make-points-to-objects-relationship */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#make-points-to-objects-relationship) · [gRPC Contract](/api/grpc/relationship-operations#make-points-to-objects-relationship)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def make_points_to_objects_relationship(
        self,
        relationship_name: CollectionItemName,
        points_in_relationship: Iterable[PointName],
        objects_in_relationship: Iterable[CollectionObjectName],
        projection_options: ProjectionOptions,
        *,
        auto_update_a_vector_group: bool = False,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Make Points to Points Relationship {/* #make-points-to-points-relationship */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#make-points-to-points-relationship) · [gRPC Contract](/api/grpc/relationship-operations#make-points-to-points-relationship)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def make_points_to_points_relationship(
        self,
        relationship_name: CollectionItemName,
        nominal_points: Iterable[PointName],
        measured_points: Iterable[PointName],
        *,
        auto_update_a_vector_group: bool = False,
        tolerance: ToleranceVectorOptions,
        constraint: ToleranceVectorOptions,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Make Groups to Objects Relationship {/* #make-groups-to-objects-relationship */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#make-groups-to-objects-relationship) · [gRPC Contract](/api/grpc/relationship-operations#make-groups-to-objects-relationship)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def make_groups_to_objects_relationship(
        self,
        relationship_name: CollectionItemName,
        point_groups_in_relationship: Iterable[CollectionObjectName],
        objects_in_relationship: Iterable[CollectionObjectName],
        projection_options: ProjectionOptions,
        *,
        auto_update_a_vector_group: bool = False,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Make Object to Object Direction Relationship {/* #make-object-to-object-direction-relationship */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#make-object-to-object-direction-relationship) · [gRPC Contract](/api/grpc/relationship-operations#make-object-to-object-direction-relationship)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def make_object_to_object_direction_relationship(
        self,
        relationship_name: CollectionItemName,
        first_object_in_relationship: CollectionObjectName,
        second_object_in_relationship: CollectionObjectName,
        *,
        nominal_angle: float = 0.0,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Make Point Clouds to Objects Relationship {/* #make-point-clouds-to-objects-relationship */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#make-point-clouds-to-objects-relationship) · [gRPC Contract](/api/grpc/relationship-operations#make-point-clouds-to-objects-relationship)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def make_point_clouds_to_objects_relationship(
        self,
        relationship_name: CollectionItemName,
        point_clouds_in_relationship: Iterable[CollectionObjectName],
        objects_in_relationship: Iterable[CollectionObjectName],
        projection_options: ProjectionOptions,
        *,
        auto_update_a_vector_group: bool = False,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Make Group to Group Relationship {/* #make-group-to-group-relationship */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#make-group-to-group-relationship) · [gRPC Contract](/api/grpc/relationship-operations#make-group-to-group-relationship)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def make_group_to_group_relationship(
        self,
        relationship_name: CollectionItemName,
        first_group_name: CollectionObjectName,
        second_group_name: CollectionObjectName,
        *,
        auto_update_a_vector_group: bool = False,
        tolerance: ToleranceVectorOptions,
        constraint: ToleranceVectorOptions,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Make Group to Nominal Group Relationship {/* #make-group-to-nominal-group-relationship */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#make-group-to-nominal-group-relationship) · [gRPC Contract](/api/grpc/relationship-operations#make-group-to-nominal-group-relationship)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

A request that sets `display_closest_point_watch_window` to true also needs the [interactive opt-in](/docs/deployment/operation-admission#interactive-operations), because SpatialAnalyzer then opens operator UI.

```python
async def make_group_to_nominal_group_relationship(
        self,
        relationship_name: CollectionItemName,
        nominal_group_name: CollectionObjectName,
        measured_group_name: CollectionObjectName,
        *,
        auto_update_a_vector_group: bool = False,
        use_closest_point: bool = True,
        display_closest_point_watch_window: bool = False,
        use_view_zooming_with_proximity: bool = False,
        ignore_points_beyond_threshold: bool = False,
        proximity_threshold: float = 0.01,
        tolerance: ToleranceVectorOptions,
        constraint: ToleranceVectorOptions,
        fit_weight: float = 1.0,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Make Average Point Relationship {/* #make-average-point-relationship */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#make-average-point-relationship) · [gRPC Contract](/api/grpc/relationship-operations#make-average-point-relationship)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def make_average_point_relationship(
        self,
        relationship_name: CollectionItemName,
        points_in_relationship: Iterable[PointName],
        *,
        average_point_name: PointName | None = None,
        nominal_point_name: PointName | None = None,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Make Geometry Fit Only Relationship {/* #make-geometry-fit-only-relationship */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#make-geometry-fit-only-relationship) · [gRPC Contract](/api/grpc/relationship-operations#make-geometry-fit-only-relationship)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def make_geometry_fit_only_relationship(
        self,
        relationship_name: CollectionItemName,
        point_groups_to_fit: Iterable[CollectionObjectName],
        geometry_type: GeometryType,
        *,
        resulting_object_name: CollectionObjectName | None = None,
        fit_profile_name: str | None = None,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Make Geometry Fit and Compare to Nominal Relationship {/* #make-geometry-fit-and-compare-to-nominal-relationship */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#make-geometry-fit-and-compare-to-nominal-relationship) · [gRPC Contract](/api/grpc/relationship-operations#make-geometry-fit-and-compare-to-nominal-relationship)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def make_geometry_fit_and_compare_to_nominal_relationship(
        self,
        relationship_name: CollectionItemName,
        nominal_geometry: CollectionObjectName,
        point_groups_to_fit: Iterable[CollectionObjectName],
        *,
        resulting_object_name: CollectionObjectName | None = None,
        fit_profile_name: str | None = None,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Make Geometry Compare Only Relationship {/* #make-geometry-compare-only-relationship */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#make-geometry-compare-only-relationship) · [gRPC Contract](/api/grpc/relationship-operations#make-geometry-compare-only-relationship)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def make_geometry_compare_only_relationship(
        self,
        relationship_name: CollectionItemName,
        nominal_geometry: CollectionObjectName,
        measured_geometry: CollectionObjectName,
        *,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Make Dynamic Point Relationship {/* #make-dynamic-point-relationship */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#make-dynamic-point-relationship) · [gRPC Contract](/api/grpc/relationship-operations#make-dynamic-point-relationship)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def make_dynamic_point_relationship(
        self,
        relationship_name: CollectionItemName,
        first_reference_geometry: CollectionObjectName,
        second_reference_geometry: CollectionObjectName,
        third_reference_geometry: CollectionObjectName,
        *,
        construction_mode: DynamicPointMode,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Make Dynamic Line Relationship {/* #make-dynamic-line-relationship */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#make-dynamic-line-relationship) · [gRPC Contract](/api/grpc/relationship-operations#make-dynamic-line-relationship)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def make_dynamic_line_relationship(
        self,
        relationship_name: CollectionItemName,
        first_reference_geometry: CollectionObjectName,
        second_reference_geometry: CollectionObjectName,
        *,
        construction_mode: DynamicLineMode,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Make Dynamic Plane Relationship {/* #make-dynamic-plane-relationship */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#make-dynamic-plane-relationship) · [gRPC Contract](/api/grpc/relationship-operations#make-dynamic-plane-relationship)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def make_dynamic_plane_relationship(
        self,
        relationship_name: CollectionItemName,
        first_reference_geometry: CollectionObjectName,
        second_reference_geometry: CollectionObjectName,
        *,
        construction_mode: DynamicPlaneMode,
        offset_plane_offset: float = 0.0,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Make Dynamic Circle Relationship {/* #make-dynamic-circle-relationship */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#make-dynamic-circle-relationship) · [gRPC Contract](/api/grpc/relationship-operations#make-dynamic-circle-relationship)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def make_dynamic_circle_relationship(
        self,
        relationship_name: CollectionItemName,
        first_reference_geometry: CollectionObjectName,
        second_reference_geometry: CollectionObjectName,
        *,
        construction_mode: DynamicCircleMode,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Make Dynamic Ellipse Relationship {/* #make-dynamic-ellipse-relationship */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#make-dynamic-ellipse-relationship) · [gRPC Contract](/api/grpc/relationship-operations#make-dynamic-ellipse-relationship)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def make_dynamic_ellipse_relationship(
        self,
        relationship_name: CollectionItemName,
        first_reference_geometry: CollectionObjectName,
        second_reference_geometry: CollectionObjectName,
        *,
        construction_mode: DynamicEllipseMode,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Make Vector Group To Vector Group Relationship {/* #make-vector-group-to-vector-group-relationship */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#make-vector-group-to-vector-group-relationship) · [gRPC Contract](/api/grpc/relationship-operations#make-vector-group-to-vector-group-relationship)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def make_vector_group_to_vector_group_relationship(
        self,
        new_vg_to_vg_relationship: CollectionItemName,
        reference_vector_group: CollectionObjectName,
        corresponding_vector_group: CollectionObjectName,
        *,
        set_opposing_vector_group_polarity: bool = True,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Set Vector Group To Vector Group Cylindrical Zone {/* #set-vector-group-to-vector-group-cylindrical-zone */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#set-vector-group-to-vector-group-cylindrical-zone) · [gRPC Contract](/api/grpc/relationship-operations#set-vector-group-to-vector-group-cylindrical-zone)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def set_vector_group_to_vector_group_cylindrical_zone(
        self,
        vg_to_vg_relationship: CollectionItemName,
        *,
        radial_offset: float = 1.0,
        minimum_axial_offset: float = -10.0,
        maximum_axial_offset: float = 10.0,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Set Vector Group To Vector Group Fit Weights {/* #set-vector-group-to-vector-group-fit-weights */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#set-vector-group-to-vector-group-fit-weights) · [gRPC Contract](/api/grpc/relationship-operations#set-vector-group-to-vector-group-fit-weights)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def set_vector_group_to_vector_group_fit_weights(
        self,
        vg_to_vg_relationship: CollectionItemName,
        *,
        minimum_gap: float = 0.0,
        minimum_gap_fit_weight: float = 10.0,
        maximum_gap: float = 0.0,
        maximum_gap_fit_weight: float = 10.0,
        nominal_gap: float = 0.0,
        nominal_gap_fit_weight: float = 1.0,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Set Vector Group To Vector Group Fit Gradient Factor {/* #set-vector-group-to-vector-group-fit-gradient-factor */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#set-vector-group-to-vector-group-fit-gradient-factor) · [gRPC Contract](/api/grpc/relationship-operations#set-vector-group-to-vector-group-fit-gradient-factor)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def set_vector_group_to_vector_group_fit_gradient_factor(
        self,
        vg_to_vg_relationship: CollectionItemName,
        *,
        fit_gradient_factor: float = 50.0,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Set Vector Group To Vector Group Relative Polarity {/* #set-vector-group-to-vector-group-relative-polarity */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#set-vector-group-to-vector-group-relative-polarity) · [gRPC Contract](/api/grpc/relationship-operations#set-vector-group-to-vector-group-relative-polarity)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def set_vector_group_to_vector_group_relative_polarity(
        self,
        vg_to_vg_relationship: CollectionItemName,
        *,
        set_opposing_vector_group_polarity: bool = True,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Delete Relationship {/* #delete-relationship */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#delete-relationship) · [gRPC Contract](/api/grpc/relationship-operations#delete-relationship)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** `destructive` · **Duration Class:** `quick`

```python
async def delete_relationship(
        self,
        relationship_name: CollectionItemName,
        *,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Set Optimization Search Options {/* #set-optimization-search-options */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#set-optimization-search-options) · [gRPC Contract](/api/grpc/relationship-operations#set-optimization-search-options)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def set_optimization_search_options(
        self,
        *,
        max_number_of_step_size_reduction: int = 5,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Set Optimization Perturbation Parameters {/* #set-optimization-perturbation-parameters */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#set-optimization-perturbation-parameters) · [gRPC Contract](/api/grpc/relationship-operations#set-optimization-perturbation-parameters)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def set_optimization_perturbation_parameters(
        self,
        *,
        length_perturbation: float = 0.0001,
        angular_perturbation: float = 0.0001,
        damping: float = 1.0,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Do Relationship Fit {/* #do-relationship-fit */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#do-relationship-fit) · [gRPC Contract](/api/grpc/relationship-operations#do-relationship-fit)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `long_running`

A request that sets `use_fit_dialog` to true also needs the [interactive opt-in](/docs/deployment/operation-admission#interactive-operations), because SpatialAnalyzer then opens operator UI.

```python
async def do_relationship_fit(
        self,
        collection_containing_relationships: str,
        objects_to_move: Iterable[CollectionObjectName],
        instruments_to_move: Iterable[CollectionInstrumentId],
        *,
        solver_mode: SolverMode = SolverMode.GAUSS_NEWTON,
        motion_to_allow: FitDofOptions,
        enable_randomized_start: bool = False,
        use_fit_dialog: bool = False,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> RelationshipFitResult: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Move Collections by Minimizing Relationships {/* #move-collections-by-minimizing-relationships */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#move-collections-by-minimizing-relationships) · [gRPC Contract](/api/grpc/relationship-operations#move-collections-by-minimizing-relationships)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `long_running`

A request that sets `use_fit_dialog` to true also needs the [interactive opt-in](/docs/deployment/operation-admission#interactive-operations), because SpatialAnalyzer then opens operator UI.

```python
async def move_collections_by_minimizing_relationships(
        self,
        collections_to_move: Iterable[str],
        relationships_to_minimize: Iterable[CollectionItemName],
        *,
        solver_mode: SolverMode = SolverMode.GAUSS_NEWTON,
        motion_to_allow: FitDofOptions,
        use_fit_dialog: bool = False,
        convergence_threshold: float = 0.0,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Get General Relationship Statistics {/* #get-general-relationship-statistics */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#get-general-relationship-statistics) · [gRPC Contract](/api/grpc/relationship-operations#get-general-relationship-statistics)

**[Admission Profiles](/docs/deployment/operation-admission):** `read-only`, `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def get_general_relationship_statistics(
        self,
        relationship_name: CollectionItemName,
        *,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> GeneralRelationshipStatistics: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Get Points to Objects Relationship Statistics {/* #get-points-to-objects-relationship-statistics */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#get-points-to-objects-relationship-statistics) · [gRPC Contract](/api/grpc/relationship-operations#get-points-to-objects-relationship-statistics)

**[Admission Profiles](/docs/deployment/operation-admission):** `read-only`, `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def get_points_to_objects_relationship_statistics(
        self,
        relationship_name: CollectionItemName,
        *,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> PointsToObjectsRelationshipStatistics: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Start/Stop Relationship Trapping {/* #startstop-relationship-trapping */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#startstop-relationship-trapping) · [gRPC Contract](/api/grpc/relationship-operations#startstop-relationship-trapping)

**[Admission Profiles](/docs/deployment/operation-admission):** none; an exclusive workflow, which no profile, flag, or override admits · **Risk Flags:** `device_session` · **Duration Class:** `long_running`

```python
async def start_stop_relationship_trapping(
        self,
        relationship_name: CollectionItemName,
        instrument_id: CollectionInstrumentId,
        *,
        start_trapping: bool = False,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Get Point to Point Relationship Statistics {/* #get-point-to-point-relationship-statistics */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#get-point-to-point-relationship-statistics) · [gRPC Contract](/api/grpc/relationship-operations#get-point-to-point-relationship-statistics)

**[Admission Profiles](/docs/deployment/operation-admission):** `read-only`, `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def get_point_to_point_relationship_statistics(
        self,
        relationship_name: CollectionItemName,
        *,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> PointToPointRelationshipStatistics: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Set Group To Nominal Group View Zooming {/* #set-group-to-nominal-group-view-zooming */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#set-group-to-nominal-group-view-zooming) · [gRPC Contract](/api/grpc/relationship-operations#set-group-to-nominal-group-view-zooming)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def set_group_to_nominal_group_view_zooming(
        self,
        relationship_name: CollectionItemName,
        *,
        use_closest_point: bool = True,
        show_closest_point_watch_window: bool = False,
        use_view_zooming: bool = True,
        ignore_points_beyond_threshold: bool = True,
        proximity_threshold: float = 0.01,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Set Relationship Associated Data {/* #set-relationship-associated-data */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#set-relationship-associated-data) · [gRPC Contract](/api/grpc/relationship-operations#set-relationship-associated-data)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def set_relationship_associated_data(
        self,
        relationship_name: CollectionItemName,
        individual_points: Iterable[PointName] | None = None,
        point_groups: Iterable[CollectionObjectName] | None = None,
        point_clouds: Iterable[CollectionObjectName] | None = None,
        objects: Iterable[CollectionObjectName] | None = None,
        *,
        ignore_empty_arguments: bool = True,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

**New in Python 0.5.2.** The client can omit individual lists. Server 0.13.0
requires all four lists. Each supplied list must contain at least one item.
With a compatible 0.5.x client on Server 0.13.0, use the original positional order, as in
`await client.set_relationship_associated_data(relationship, [point], [group], [cloud], [obj])`.

With Server 0.14.0, you can supply just the point groups.
The client call is `await client.set_relationship_associated_data(relationship, point_groups=[group])`.
Supply at least one list. Leave out unused arguments or pass `None`.
An empty list is sent and fails validation. `ignore_empty_arguments` defaults to `True` and accepts `False`.
Neither value changes list validation. The server skips each omitted setter.
Whether SpatialAnalyzer keeps or clears the corresponding associations
has not been verified.

## Get Relationship Associated Data {/* #get-relationship-associated-data */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#get-relationship-associated-data) · [gRPC Contract](/api/grpc/relationship-operations#get-relationship-associated-data)

**[Admission Profiles](/docs/deployment/operation-admission):** `read-only`, `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def get_relationship_associated_data(
        self,
        relationship_name: CollectionItemName,
        *,
        allow_partial_results: Literal[False] | None = None,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> RelationshipAssociatedData: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

**Python 0.6.0 with Server 0.14.0.** This read is strict.
If the only failure after the step completes is a list getter refusal, the
call raises `BriosaOperationError` with kind
`OperationFailureKind.OUTPUT_RETRIEVAL_FAILURE`. A refusal does not show that
the list is empty.

If the worker reports a per-call SDK getter fault, the failure kind is
`OperationFailureKind.SDK_CALL_FAULTED` even if another getter refuses its
output. If the worker stops before replying, completion can be unknown. Check
the returned replay guidance and the current application state. Never retry
automatically.

```python
data = await client.get_relationship_associated_data(relationship)
for point in data.individual_points:
    print(point.collection_name, point.group_name, point.target_name)
print(len(data.point_groups), "point groups")
```

**Reading the available outputs.** The keyword-only `allow_partial_results` argument affects only this call.
Omitting it, `None` and `False` keep the strict read and its return type.
Passing `True` selects the first overload below. A value typed as `bool`
can select either result. Python 0.5.3 for Server 0.13.1 has no such keyword.

See the [gRPC contract](/api/grpc/relationship-operations#get-relationship-associated-data)
for the licensed observations on this target. The client examples use
controlled replies.

```python
async def get_relationship_associated_data(
        self,
        relationship_name: CollectionItemName,
        *,
        allow_partial_results: Literal[True],
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> RelationshipAssociatedDataRead: ...

async def get_relationship_associated_data(
        self,
        relationship_name: CollectionItemName,
        *,
        allow_partial_results: bool | None,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> RelationshipAssociatedData | RelationshipAssociatedDataRead: ...
```

The two reads are alternatives. Call one of them. Never repeat a read to
recover a list. Pass `True` only when the relationship type and the
individual points are useful without the other three lists.

```python
data = await client.get_relationship_associated_data(
    relationship, allow_partial_results=True
)
for point in data.individual_points:
    print(point.target_name)
if data.point_groups is None:
    for row in data.output_retrievals:
        print(row.field_name, row.state, row.diagnostic_code)
else:
    print(len(data.point_groups), "point groups")
```

`RelationshipAssociatedDataRead` holds the same five values and
`output_retrievals`. Its `point_groups`, `point_clouds` and `objects`
are `None` when the list was not delivered. An empty tuple means
SpatialAnalyzer returned no entries, also after MP code 4.
`output_retrievals` has one row per output in MP order. The fields are
`relationship_type`, `individual_points`, `point_groups`,
`point_clouds` and `objects`. A retrieved output has state
`OutputRetrievalState.RETRIEVED`. An undelivered list has state
`OutputRetrievalState.FAILED` with the diagnostic code
`sdk-output-getter-refused`.

The client accepts an incomplete result only after MP code 2. The
relationship type must be nonblank and `individual_points` must contain at
least one point. Every point must have a nonblank target name. The points
come in the order returned with duplicates kept. All three other getters
must refuse. A single refusal, a malformed output, a getter fault or a
refusal after MP code 4 still fails.

On Server 0.14.0, discovery reports `fixture_pending` for the whole operation,
including strict reads. A filter that keeps only
operations with no recorded gap omits both read modes. Admission is unchanged.

This client rejects Server 0.13.1 and earlier before sending
the operation. On a raw binary gRPC request, an older server can ignore
the option and return the strict failure. The client sends no second request.

[Released Source](https://github.com/spatialanalyzer/briosa-py/tree/v0.6.0/targets/2026.1.0529.7)

## Set Points to Points Relationship Associated Data {/* #set-points-to-points-relationship-associated-data */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#set-points-to-points-relationship-associated-data) · [gRPC Contract](/api/grpc/relationship-operations#set-points-to-points-relationship-associated-data)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def set_points_to_points_relationship_associated_data(
        self,
        relationship_name: CollectionItemName,
        nominal_points: Iterable[PointName],
        actual_points: Iterable[PointName],
        *,
        ignore_empty_arguments: bool = True,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Get Points to Points Relationship Associated Data {/* #get-points-to-points-relationship-associated-data */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#get-points-to-points-relationship-associated-data) · [gRPC Contract](/api/grpc/relationship-operations#get-points-to-points-relationship-associated-data)

**[Admission Profiles](/docs/deployment/operation-admission):** `read-only`, `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def get_points_to_points_relationship_associated_data(
        self,
        relationship_name: CollectionItemName,
        *,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> PointsToPointsRelationshipAssociatedData: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Auto Filter Clouds to Nominal Geometry 3D {/* #auto-filter-clouds-to-nominal-geometry-3d */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#auto-filter-clouds-to-nominal-geometry-3d) · [gRPC Contract](/api/grpc/relationship-operations#auto-filter-clouds-to-nominal-geometry-3d)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def auto_filter_clouds_to_nominal_geometry_3d(
        self,
        auto_filter_target_relationships: Iterable[CollectionItemName],
        clouds: Iterable[CollectionObjectName],
        *,
        cloud_thinning_settings: CloudThinningOptions | None = None,
        filter_proximity_settings_3d: FilterProximitySettings,
        use_feature_specific_filter_settings: bool = False,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Auto Filter Clouds to Nominal Geometry 2D {/* #auto-filter-clouds-to-nominal-geometry-2d */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#auto-filter-clouds-to-nominal-geometry-2d) · [gRPC Contract](/api/grpc/relationship-operations#auto-filter-clouds-to-nominal-geometry-2d)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def auto_filter_clouds_to_nominal_geometry_2d(
        self,
        auto_filter_target_relationships: Iterable[CollectionItemName],
        clouds: Iterable[CollectionObjectName],
        *,
        cloud_thinning_settings: CloudThinningOptions | None = None,
        filter_proximity_settings_2d: FilterProximitySettings,
        geometry_extraction_tolerance: float = 0.01,
        use_feature_specific_filter_settings: bool = False,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Auto Filter Points to Nominal Geometry 3D {/* #auto-filter-points-to-nominal-geometry-3d */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#auto-filter-points-to-nominal-geometry-3d) · [gRPC Contract](/api/grpc/relationship-operations#auto-filter-points-to-nominal-geometry-3d)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def auto_filter_points_to_nominal_geometry_3d(
        self,
        auto_filter_target_relationships: Iterable[CollectionItemName],
        points: Iterable[PointName],
        filter_proximity_settings_3d: FilterProximitySettings,
        *,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Auto Filter Points/Groups/Clouds to Surface Faces {/* #auto-filter-pointsgroupsclouds-to-surface-faces */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#auto-filter-pointsgroupsclouds-to-surface-faces) · [gRPC Contract](/api/grpc/relationship-operations#auto-filter-pointsgroupsclouds-to-surface-faces)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `long_running`

```python
async def auto_filter_points_groups_clouds_to_surface_faces(
        self,
        surfaces: Iterable[CollectionObjectName],
        *,
        points: Iterable[PointName],
        groups: Iterable[CollectionObjectName],
        clouds: Iterable[CollectionObjectName],
        surface_offset: float = 0.1,
        edge_offset: float = 0.1,
        offset_direction: OffsetDirectionType,
        enforce_max_points_per_face_in_output: bool = False,
        max_points_per_face: int = 0,
        cloud_thinning_settings: CloudThinningOptions | None = None,
        output_cloud_base_name: str = "InspAutoFilteredCloud",
        use_face_ids_for_suffix: bool = True,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Extract Geometry From Point Clouds {/* #extract-geometry-from-point-clouds */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#extract-geometry-from-point-clouds) · [gRPC Contract](/api/grpc/relationship-operations#extract-geometry-from-point-clouds)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def extract_geometry_from_point_clouds(
        self,
        relationship_name: CollectionItemName,
        cloud_name: CollectionObjectName,
        seed_points: Iterable[PointName],
        *,
        geometry_type: GeometryType,
        bounding_points: Iterable[PointName] | None = None,
        tolerance: float = 0.1,
        reverse_normal: bool = False,
        planar_point_count: int = 1000,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

**New in Python 0.5.2.** Server 0.13.0 requires a nonempty `bounding_points` list.
To omit the boundary, leave out the argument or pass `None`. Server 0.14.0
allows this omission, as did 0.13.1 with its matching clients.

For example, `await client.extract_geometry_from_point_clouds(relationship, cloud, [seed], geometry_type=geometry_type)`
sends no boundary. Always supply nonempty `seed_points` and the keyword-only `geometry_type` argument.
A supplied boundary must contain at least one point.

## Create Points to Objects Map {/* #create-points-to-objects-map */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#create-points-to-objects-map) · [gRPC Contract](/api/grpc/relationship-operations#create-points-to-objects-map)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def create_points_to_objects_map(
        self,
        points_to_objects_map_name: str,
        objects: Iterable[CollectionObjectName],
        *,
        points: Iterable[PointName],
        groups: Iterable[CollectionObjectName],
        proximity_tolerance: float = 0.0,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Get Objects From Points to Objects Map (Point List) {/* #get-objects-from-points-to-objects-map-point-list */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#get-objects-from-points-to-objects-map-point-list) · [gRPC Contract](/api/grpc/relationship-operations#get-objects-from-points-to-objects-map-point-list)

**[Admission Profiles](/docs/deployment/operation-admission):** `read-only`, `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def get_objects_from_points_to_objects_map_point_list(
        self,
        points_to_objects_map_name: str,
        points: Iterable[PointName],
        *,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> tuple[CollectionObjectName, ...]: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Compute Geometry Relationship Uncertainties {/* #compute-geometry-relationship-uncertainties */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#compute-geometry-relationship-uncertainties) · [gRPC Contract](/api/grpc/relationship-operations#compute-geometry-relationship-uncertainties)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

A request that sets `display_results` to true also needs the [interactive opt-in](/docs/deployment/operation-admission#interactive-operations), because SpatialAnalyzer then opens operator UI.

```python
async def compute_geometry_relationship_uncertainties(
        self,
        relationship_name: CollectionItemName,
        *,
        display_results: bool = False,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Make Cloud to Swatch Relationship {/* #make-cloud-to-swatch-relationship */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#make-cloud-to-swatch-relationship) · [gRPC Contract](/api/grpc/relationship-operations#make-cloud-to-swatch-relationship)

**[Admission Profiles](/docs/deployment/operation-admission):** `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def make_cloud_to_swatch_relationship(
        self,
        relationship_name: CollectionItemName,
        input_cloud_name: CollectionObjectName,
        surface_face_list: str,
        reference_point: PointName,
        cardinal_point_group_name: CollectionObjectName,
        *,
        maximum_radial_offset: float = 0.125,
        minimum_axial_offset: float = -0.125,
        maximum_axial_offset: float = 0.125,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> None: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Get Geom Relationship Criteria Name List {/* #get-geom-relationship-criteria-name-list */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#get-geom-relationship-criteria-name-list) · [gRPC Contract](/api/grpc/relationship-operations#get-geom-relationship-criteria-name-list)

**[Admission Profiles](/docs/deployment/operation-admission):** `read-only`, `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def get_geom_relationship_criteria_name_list(
        self,
        relationship_name: CollectionItemName,
        *,
        include_all_criteria: bool = False,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> tuple[str, ...]: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Get Relationship Status {/* #get-relationship-status */}

[MP Catalog](/mp-command-catalog/commands/relationship-operations#get-relationship-status) · [gRPC Contract](/api/grpc/relationship-operations#get-relationship-status)

**[Admission Profiles](/docs/deployment/operation-admission):** `read-only`, `standard`, `device`, `full` · **Risk Flags:** none · **Duration Class:** `quick`

```python
async def get_relationship_status(
        self,
        relationship_name: CollectionItemName,
        *,
        on_mp_completion: MpCompletionObserver | None = None,
    ) -> RelationshipStatusFlags: ...
```

The signature records required inputs and language defaults. The gRPC contract records exact MP argument and output bindings.

## Relationship Types {/* #relationship-types */}

Use the exact operation entries above and [MP Value Types](./value-types.md). This retained grouping anchor preserves existing bookmarks.

## Dynamic Relationship Types {/* #dynamic-relationship-types */}

Use the exact operation entries above and [MP Value Types](./value-types.md). This retained grouping anchor preserves existing bookmarks.

## Relationship Fit and Statistics Types {/* #relationship-fit-and-statistics-types */}

Use the exact operation entries above and [MP Value Types](./value-types.md). This retained grouping anchor preserves existing bookmarks.

## Associated-Data and Auto-Filter Types {/* #associated-data-and-auto-filter-types */}

Use the exact operation entries above and [MP Value Types](./value-types.md). This retained grouping anchor preserves existing bookmarks.

## Final Reconciled Subgroup Types {/* #final-reconciled-subgroup-types */}

Use the exact operation entries above and [MP Value Types](./value-types.md). This retained grouping anchor preserves existing bookmarks.

[Released Source](https://github.com/spatialanalyzer/briosa-py/tree/v0.6.0/targets/2026.1.0529.7)
