---
title: Briosa for Python API
sidebar_label: Briosa for Python API
description: Use the asynchronous Briosa Python client to automate SpatialAnalyzer. Reference client lifecycle, MP commands, typed results, and error handling.
slug: /
---

# Briosa for Python API

[SA 2026.1.0529.7](/api/python) · [SA 2024.1.0508.5](/api/python/sa-2024.1.0508.5)

This section follows the public API of the Briosa Python client library. Use it
to look up asynchronous client lifecycle, operation methods, result types,
exceptions, timeouts, and cancellation behavior.

This is the **0.7.0** client reference for **SA 2026.1.0529.7**.
Use the [SA 2024 reference](/api/python/sa-2024.1.0508.5) for the other released exact target. Arguments, choices, and command availability can differ.

Use Python 3.10 or later and a separate environment for each target.
Both packages import as `briosa`.

```shell
python -m pip install briosa-2026-1-0529-7==0.7.0
```

:::note[Local Connections]

The Python client launches Briosa only on the same Windows machine as
SpatialAnalyzer. Secure remote connections are
[planned for a future release](https://github.com/spatialanalyzer/briosa/issues/156).

:::

Start with the [`BriosaClient` lifecycle](/api/python/lifecycle) to understand
default startup, explicit SDK and SA control, command admission, recovery,
stop, restart, and cleanup.

For task-oriented examples, start with
[Run your first MP command](/docs/getting-started/first-request). For the
underlying service contract, use the [gRPC API Reference](/api/grpc).

[View the Python client repository](https://github.com/spatialanalyzer/briosa-py)

## MP Commands

Browse **MP Commands** in the sidebar for operation signatures, defaults,
result types, and links to the corresponding gRPC contract and MP catalog.
The catalog's Current status describes server availability. Client package
versions and runtime validation are separate claims.

Clients 0.6.0 and 0.7.0 require Server 0.14.0 for the same exact SA target.
Client 0.7.0 needs compatibility 4.1 or a later revision of 4. Clients
0.5.0 through 0.5.3 work with Servers 0.10.0, 0.10.1, 0.10.2, 0.11.0, 0.12.0,
0.13.0 and 0.13.1, and Client 0.4.0 works with Server 0.9.x. Before launch, the
client checks that the installation matches the exact SA target and declares
support for this client.

Every MP method takes the keyword-only `on_mp_completion`
observer, which reports a [partial success](./lifecycle.md#mp-completion)
without changing the return value. The
[lifecycle overview](./lifecycle.md#server-snapshot-and-capabilities) also
covers capability discovery and the [operation errors](./lifecycle.md#operation-errors).

See [Release Status](/docs/releases) for product availability and validation limits.

## Upgrading from Client 0.6.0 to 0.7.0

**Client 0.7.0 requires Server 0.14.0 with compatibility 4.1 or a later
revision of 4 for the same exact SA target.** It checks the installation at
selection and the running server again at discovery. It rejects
`0.14.0-dev.2`, which declares 4.0, and Server 0.13.1 and earlier, even when
you pin a version or an executable path. Keep Client 0.6.0 for a server
that declares 4.0.
A local `0.14.0-dev.3` checkpoint declares 4.1 with only the TCP fixture
changes. A revision check cannot detect that, so use
`0.14.0-dev.4` or a later build of the final sources.
Python 3.10 or later is still required.

### Typed Item Inputs

Client 0.7.0 changes 95 inputs on 90 methods from `CollectionObjectName` to
[`CollectionItemName`](./value-types.md#collectionitemname).
`construct_tcp_fixture` also returns a `CollectionItemName`. The inputs name
relationships, events, dimensions, scale bars, charts, SA reports, report
templates, report items, the relationship watch window, calibration appliance
nodes and TCP fixtures. Method and parameter names, defaults and all other
inputs stay the same, and required inputs stay required.

```python
from briosa import CollectionItemName, ItemType

# Client 0.6.0 took object_name and object_type=ObjectType.ANY here.
relationship_type = await briosa.get_relationship_type(
    CollectionItemName(
        collection_name="Inspection",
        item_name="PlaneFit",
        item_type=ItemType.RELATIONSHIP,
    )
)
```

- Replace `object_name` with `item_name` and `object_type` with `item_type`.
  An object reference, an `ObjectType` or any other value in place of an
  `ItemType` raises `TypeError` before any call, even in a list whose other
  entries are items. A type checker also reports the changed parameter types.
- Choose `ItemType` by name and never convert a number. The protocol numbers
  differ, so object 17 is `PLANE` and item 17 is `ELLIPSE`.
- With `item_type=None`, the default, the type stays absent and the server uses
  `ANY`. `ItemType.ANY` sends it explicitly. `ItemType` has no zero member. No
  item type names the watch window, so use `ItemType.ANY` or omit `item_type`
  for `relationship_watch_window_properties` of `show_hide_relationship_watch`.
- `items_to_report` of `append_items_to_sa_report` and `geometry_relationships`
  of `briosa.instrument_operations.locate_instrument_best_fit_nominal_geometry`
  are ordered lists. They keep their order and repeated entries.
- `sa_report_template` of `make_new_sa_report` stays optional. Omit it to skip
  the template. `new_sa_report_name` stays required.
- Frames, point groups, pipes and other geometry stay `CollectionObjectName`.
  So do inputs that have not been confirmed as items, such as the node of
  `get_calibration_appliance_node_data`. Each method signature shows its type.

### Reusing a Returned TCP Fixture

A reference that one method returns can go straight into the next call.

:::warning[Changes the Job]

This example creates a TCP fixture and adds a nominal point to it. Both calls
change the open job, and construction carries a destructive risk flag. Check
admission and run it only on a disposable job.

:::

```python
from briosa import CollectionItemName, ItemType, Vector

fixture = await briosa.instrument_operations.construct_tcp_fixture(
    CollectionItemName(
        collection_name="Fixtures", item_name="Tool", item_type=ItemType.TCP_FIXTURE
    ),
    point_match_threshold=0.25,
)
await briosa.instrument_operations.add_nominal_point_to_tcp_fixture(
    fixture, "P1", Vector(x=0.0, y=0.0, z=0.0)
)
```

The returned name can differ from the requested one. If construction fails
after the MP step ran, the fixture may already exist. See
[Returned References and Completed Failures](./lifecycle.md#returned-references-and-completed-failures).
Inspect the job and never repeat construction, even after an upgrade or a
rollback.

Portable tests cover every changed input on both targets. No licensed run has
used them through this client.

## Upgrading from Client 0.5.3 to 0.6.0

**Client 0.6.0 requires Server 0.14.0 for the same exact SA target.** It
rejects Server 0.13.1 and earlier before launch, even when you pin a version
or an executable path. Keep Client 0.5.3 for applications that use Servers
0.10.0 through 0.13.1. The servers install side by side, and each client
selects one it supports. See
[Installation Selection and Discovery](./installation-selection.md).

The [package upgrade guide](https://github.com/spatialanalyzer/briosa-py/blob/v0.7.0/targets/2026.1.0529.7/README.md#client-060-and-server-0140)
summarizes the changes. Python 3.10 or later is still required.

Client 0.6.0 accepts compatibility 4.0 or a later revision of 4, so it
also works with Server 0.14.0 at 4.1. Its `CollectionObjectName` inputs
cannot name an event, a TCP fixture or another item-only type. Use Client
0.7.0 for those inputs.

### Explicit Values in Nested Inputs

Server 0.14.0 rejects a request before dispatch when a required member of a
nested value is missing. An explicit `0`, `False` or unit scale counts as
supplied.

| Value | Members to Supply |
| --- | --- |
| [`CollectionInstrumentId`](./value-types.md#collectioninstrumentid) and [`CollectionMachineId`](./value-types.md#collectionmachineid) | A nonblank collection name and the ID, on every entry in a list |
| [`Vector`](./value-types.md#vector) | All three coordinates |
| [`FilterProximitySettings`](./value-types.md#filterproximitysettings) | All six distances, all three modes and both flags |
| [`WorldTransform`](./value-types.md#worldtransform) | The transform and the scale factor, with `1.0` for unit scale |

If the server rejects one of these values, `failure.diagnostic_code` is
`request-validation-failed`. `OperationFailure` does not include the field path.
Optional arguments on MP methods remain optional.

### List Annotations

`RelationshipAssociatedData` and `PointsToPointsRelationshipAssociatedData` now
declare their collections as `list`, which is what Client 0.5.3 returned at
runtime. `get_geom_relationship_criteria_name_list`,
`get_objects_from_points_to_objects_map_point_list` and
`filter_clouds_to_vector_groups_resolve_clouds` also declare the lists they
already returned. Change matching `tuple` annotations to `list`, or use
`Sequence` if your code only reads the values. A result that holds lists cannot
be hashed.

### Relationship Reads with Unavailable Lists

[`get_relationship_associated_data`](./relationship-operations.md#get-relationship-associated-data)
still requires all five outputs by default. Pass `allow_partial_results=True`
to receive a `RelationshipAssociatedDataRead` with one retrieval record per
output. That call accepts a points-only result when SpatialAnalyzer refuses the
other three lists. Each refused list is `None`. A list that was retrieved empty
is `()`.

Server 0.14.0 reports `FIXTURE_PENDING` for this operation, including the strict
read. This status is part of the shipped discovery data. Admission is
unchanged. A filter that keeps only `NO_RECORDED_GAP` operations omits both
reads.

### Caller Restrictions and SDK Recovery

`PolicyDenialDetails` now identifies restrictions that a caller attached to
its own request. Client 0.5.3 reports their rule as `UNKNOWN`. See
[Caller Restrictions](./lifecycle.md#caller-restrictions).

When an SDK generation needs replacement, Server 0.14.0 refuses later calls
with `WORKER_REPLACEMENT` guidance. Server 0.13.1 reported `WAIT_FOR_READINESS`
with the same `sdk-recovery-required` code. Update code that waits after
this failure. See
[SDK Recovery and Earlier Calls](./lifecycle.md#sdk-recovery-and-earlier-calls).

## Changes in Client 0.5.3

Client 0.5.3 changes how Python reports startup, installation discovery
and SDK connection failures. Its MP methods and their inputs are the same as
in 0.5.2. If you are upgrading from 0.5.1 or earlier, the enum corrections
and input changes under [Changes in Client 0.5.2](#changes-in-client-052)
apply to you as well.

- **Early server exits.** The client watches the server it launches until it
  accepts the replies to `GetServerInfo` and `ListCapabilities`. If the client detects
  an exit during these checks, it raises `BriosaStartupError` with
  `server-configuration-invalid` for exit code 2,
  `server-endpoint-bind-failed` for exit code 3 and `server-process-exited`
  for any other code. If your code handles `server-process-exited`, handle
  the two new codes as well. See
  [Early Server Exits](./installation-selection.md#early-server-exits).
- **Path pins.** An `executable_path` pin always has `portable` scope. The client
  checks the executable first. A missing executable produces
  `server-installation-invalid`. If `allowed_scopes` excludes `portable`
  for an otherwise valid pin, the error explains the scope requirement and
  suggests `installation_id` for a store installation.
- **Discovery reports.** Elevated discovery reports
  `server-installation-unprotected` for a machine installation that fails
  the protection check. Discovery skips the Briosa Installer's own product
  in a package store. See
  [Startup Failures](./installation-selection.md#startup-failures).
- **SDK application errors.** When an SDK call finds no SpatialAnalyzer
  application, the error's `state` is derived from the failure. Read the
  application state again before acting on it. See
  [Application State on SDK Application Errors](./lifecycle.md#application-state-on-sdk-application-errors).

See the [release notes](https://github.com/spatialanalyzer/briosa-py/releases/tag/v0.5.3).

## Changes in Client 0.5.2

Review the [eight corrected enum choices](./value-types.md#enum-corrections-in-python-052)
before repeating an operation that used one of them. `get_gdt_options()`
returns the seven settings the server supplies. You can omit the report
template on Servers 0.13.0 and 0.13.1.

Omitted suffixes, picture scale and the two LR APDIS activation selectors
now leave their fields unset. To keep the former defaults, pass `""` for
`optional_group_name_suffix`, `point_suffix` and `calibration_name`,
`100` for `scale_image_percent` and `-1` for `calibration_id`. The calibration
changes apply only to `lr_apdis_activate_mcm_calibration`.

Server 0.13.1 lets you supply just one association list. Supply at least
one entry in every list you send. Server 0.13.0 requires all four lists.
For geometry extraction, Server 0.13.1 lets you omit the bounding points.
Server 0.13.0 requires them. Both require seed points. Clients 0.6.0 and
0.7.0 keep all of these omissions with Server 0.14.0.

If a completion observer raises an exception, the caller receives the original exception.
The command has completed. Check the outcome before deciding whether to
repeat the operation. See the [release notes](https://github.com/spatialanalyzer/briosa-py/releases/tag/v0.5.2).

## Changes in Client 0.5.1

Client 0.5.1 adds to 0.5.0 without changing its MP methods. With Server 0.10.1,
it reads what that server adds; with Server 0.10.0, each addition is `None` or
`UNKNOWN`.

- **Startup budget.** An omitted `startup_timeout` grows to the server's
  published startup allowance plus 20 seconds, never below two minutes. An
  explicit value is always used as given. See
  [Client Construction](./lifecycle.md#client-construction).
- **Server snapshot.** `lifecycle_bounds` reports the server's lifecycle wait
  allowances, and `configured_interaction_mode` the SpatialAnalyzer interaction
  mode the server is configured to set. See
  [Server Snapshot and Capabilities](./lifecycle.md#server-snapshot-and-capabilities).
- **Policy denials.** `OperationFailure.policy_denial`, and the same detail on
  denied capabilities, says which policy step denied a call. Each capability
  lists its reviewed `request_options`. None of it changes a failure's kind or
  a capability's admission.
- **Python 3.10.** On Python 3.10, you can catch a startup-budget expiry as
  either `BriosaStartupError` or `asyncio.TimeoutError`. Calling `stop()`
  during a hung startup now closes the client’s resources on the first call.

The fields 0.5.1 added stay out of `repr()`, equality, and hashing, but
`dataclasses.fields()`, `astuple()`, and `asdict()` include them. The README of
each target lists the known edge-case differences from 0.5.0:
[SA 2026.1.0529.7](https://github.com/spatialanalyzer/briosa-py/blob/v0.5.1/targets/2026.1.0529.7/README.md#new-in-051-server-0101).

## Exact Target

This section covers **SA 2026.1.0529.7**. Select [SA 2024.1.0508.5](/api/python/sa-2024.1.0508.5) for its released signatures and types.

## Selection and Value Types

See [Installation Selection and Discovery](./installation-selection.md) for server selection, and [MP Value Types](./value-types.md) for exact-target public values.
