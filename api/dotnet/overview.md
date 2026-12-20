---
title: Briosa for .NET API
sidebar_label: Briosa for .NET API
description: Use the Briosa .NET client to automate SpatialAnalyzer from C#. Reference client lifecycle, MP commands, typed results, and error handling.
slug: /
---

# Briosa for .NET API

[SA 2026.1.0529.7](/api/dotnet) · [SA 2024.1.0508.5](/api/dotnet/sa-2024.1.0508.5)

This section follows the public API of the Briosa .NET client library. Use it
to look up client lifecycle, operation methods, result types, exceptions,
timeouts, and cancellation behavior from C# and other .NET languages.

This is the **0.8.0** client reference for **SA 2026.1.0529.7**.
Use the [SA 2024 reference](/api/dotnet/sa-2024.1.0508.5) for the other released exact target. Arguments, choices, and command availability can differ.

Use .NET 10 on Windows x64 with a separately installed, running and licensed
copy of SpatialAnalyzer. Reference one exact-target package per project. Both
packages use the `Briosa` namespace.

```shell
dotnet add package Briosa.2026.1.0529.7 --version 0.8.0
```

:::note[Local Connections]

The .NET client launches Briosa only on the same Windows machine as
SpatialAnalyzer. Secure remote connections are
[planned for a future release](https://github.com/spatialanalyzer/briosa/issues/156).

:::

Start with the [`BriosaClient` lifecycle](/api/dotnet/lifecycle) to understand
default startup, explicit SDK and SA control, command admission, recovery,
stop, restart, and cleanup.

For task-oriented examples, start with
[Run your first MP command](/docs/getting-started/first-request). For the
underlying service contract, use the [gRPC API Reference](/api/grpc).

[View the .NET client repository](https://github.com/spatialanalyzer/briosa-dotnet)

## Upgrading from Client 0.7.0 to 0.8.0

**Client 0.8.0 requires Server 0.14.0 with compatibility 4.1 or a later
revision of 4 for the same exact SA target.** It checks the installation before
launch and the running server again at discovery. It rejects
`0.14.0-dev.2`, which declares 4.0, and Server 0.13.1 and earlier, even when
you pin a version or an executable path. Keep Client 0.7.0 for a server
that declares 4.0.
A local `0.14.0-dev.3` checkpoint declares 4.1 with only the TCP fixture
changes. A revision check cannot detect that, so use
`0.14.0-dev.4` or a later build of the final sources.

### Typed Item Inputs

Client 0.8.0 changes 95 inputs on 90 methods from `CollectionObjectName` to
[`CollectionItemName`](./value-types.md#collectionitemname).
`ConstructTcpFixtureAsync` also returns a `CollectionItemName`. The inputs name
relationships, events, dimensions, scale bars, charts, SA reports, report
templates, report items, the relationship watch window, calibration appliance
nodes and TCP fixtures. Method names, parameter names, parameter order,
defaults and all other inputs stay the same, and required inputs stay required.
No overload takes the old type, so the compiler reports every call to update.
Rebuild each application and library that calls these methods.

```csharp
// Client 0.7.0 took ObjectName and ObjectType = ObjectType.Any here.
string relationshipType = await briosa.GetRelationshipTypeAsync(new CollectionItemName
{
    CollectionName = "Inspection",
    ItemName = "PlaneFit",
    ItemType = ItemType.Relationship,
});
```

- Choose `ItemType` by name and never cast an `ObjectType`. The numbers differ.
  `ObjectType.Plane` is 17, `ItemType.Plane` is 26 and item 17 is `Ellipse`. A
  cast compiles and can name the wrong type.
- Leave `ItemType` unset to let the server use `Any`. `ItemType.Any` sends
  `Any` explicitly. Zero or another value outside the enum throws
  `ArgumentOutOfRangeException` before anything is sent.
- `ShowHideRelationshipWatchAsync` takes `ItemType.Relationship` for
  `relationshipName`. Neither target defines an item type for the watch window,
  so use `ItemType.Any` or leave the type unset for
  `relationshipWatchWindowProperties`.
- `itemsToReport` on `AppendItemsToSaReportAsync` and `geometryRelationships`
  on `InstrumentOperations.LocateInstrumentBestFitNominalGeometryAsync` are
  ordered lists. The client sends the entries in order and keeps duplicates and
  each entry's type.
- `saReportTemplate` on `MakeNewSaReportAsync` stays optional. Omit it to skip
  the template. `newSaReportName` stays required.
- Geometry inputs of the same methods keep `CollectionObjectName`. So do inputs
  that have not been confirmed as items, such as the node of
  `GetCalibrationApplianceNodeDataAsync`. The signature shows which type each
  method takes.

### Reusing a Returned TCP Fixture

A reference that one method returns can go straight into the next call.

:::warning[Changes the Job]

This example creates a TCP fixture and adds a nominal point to it. Both calls
change the open job, and construction carries a destructive risk flag. Check
admission and run it only on a disposable job.

:::

```csharp
CollectionItemName fixture =
    await briosa.InstrumentOperations.ConstructTcpFixtureAsync(
        new CollectionItemName
        {
            CollectionName = "Fixtures",
            ItemName = "Tool",
            ItemType = ItemType.TcpFixture,
        },
        pointMatchThreshold: 0.25);

await briosa.InstrumentOperations.AddNominalPointToTcpFixtureAsync(
    fixture, "P1", new Vector(0, 0, 0));
```

The returned name can differ from the requested one. If construction fails
after the MP step ran, the fixture may already exist. See
[Returned References and Completed Failures](./lifecycle.md#returned-references-and-completed-failures).
Inspect the job and never repeat construction, even after an upgrade or a
rollback.

Portable tests send every changed input over gRPC to a local test peer and
compare the bytes. No licensed check of these inputs has run from this client
on either target.

## Upgrading from Client 0.6.0 to 0.7.0

**Client 0.7.0 requires Server 0.14.0 for the same exact SA target.** It
rejects Server 0.13.1 and earlier before launch, even when you pin a version
or an executable path. Keep Client 0.6.0 for applications that use Server
0.13.1. The servers install side by side, and each client selects one it
supports. See [Installation Selection and Discovery](./installation-selection.md).

Client 0.7.0 accepts compatibility 4.0 or a later revision of 4, so it
also works with Server 0.14.0 at 4.1. Its `CollectionObjectName` inputs
cannot name an event, a TCP fixture or another item-only type. Use Client
0.8.0 for those inputs.

Rebuild applications and libraries against the new package, then review the
changes below. The
[package upgrade guide](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/README.md#moving-to-client-070)
also covers local package testing.

### Required Machine IDs

[`CollectionMachineId.MachineId`](./value-types.md#collectionmachineid) is now
a required `int`. Set it even when the ID is zero.

```csharp
var machine = new CollectionMachineId { CollectionName = "Robots", MachineId = 0 };
```

Omitting the ID from an object initializer fails to compile with `CS9035`.
The default `System.Text.Json` reader throws `JsonException` when the property
is missing. An application compiled against 0.6.0 can still send zero for an
ID it never set, so rebuild it. Check stored JSON and objects created through
reflection as well, because the compiler cannot check either one.

### Explicit Values in Nested Inputs

Server 0.14.0 rejects a request before dispatch when a required member of a
nested value is missing. An explicit zero, `false` or unit scale counts as
supplied.

| Value | Members to Supply |
| --- | --- |
| [`CollectionInstrumentId`](./value-types.md#collectioninstrumentid) and [`CollectionMachineId`](./value-types.md#collectionmachineid) | A nonblank collection name and the ID, on every entry in a list |
| [`Vector`](./value-types.md#vector) | All three coordinates |
| [`FilterProximitySettings`](./value-types.md#filterproximitysettings) | All six distances, all three modes and both flags |
| [`WorldTransform`](./value-types.md#worldtransform) | The transform and the scale factor, with `1` for unit scale |

Optional method arguments remain optional. Each method page lists its defaults.

### Relationship Reads with Unavailable Lists

[`GetRelationshipAssociatedDataAsync`](./relationship-operations.md#get-relationship-associated-data)
still requires all five outputs. The new
`GetRelationshipAssociatedDataWithRetrievalsAsync` returns one retrieval record
per output and takes a required `allowPartialResults` argument for that call.
Pass `true` to accept a points-only result when SpatialAnalyzer refuses the
other three lists. Each refused list is `null`. A list that was retrieved
empty is an empty collection.

Server 0.14.0 reports `FixturePending` for this operation, including the strict
read. This status is part of the shipped discovery data. Admission is
unchanged. A filter that keeps only `NoRecordedGap` operations omits both
reads.

### Caller Restrictions and SDK Recovery

`PolicyDenialDetails` now identifies restrictions that a caller attached to
its own request. Client 0.6.0 reports their rule as `Unknown`. See
[Caller Restrictions](./installation-selection.md#caller-restrictions).

When an SDK generation needs replacement, Server 0.14.0 refuses later calls
with `WorkerReplacement` guidance. Server 0.13.1 reported `WaitForReadiness`
with the same `sdk-recovery-required` code. Update code that waits after
this failure. See
[SDK Recovery and Earlier Calls](./lifecycle.md#sdk-recovery-and-earlier-calls).

## Upgrading from Client 0.5.2 to 0.6.0

Clients 0.7.0 and 0.8.0 keep these changes. Review them when you move from
0.5.2 or earlier.

**Rebuild every application and library that calls `CreatePictureCalloutAsync`
or `LrApdisActivateMcmCalibrationAsync`.** The parameters `scaleImagePercent`
and `calibrationId` changed from `int` to `int?`. Either call can throw
`MissingMethodException` in an old binary, even if you passed an integer.
Change the corresponding delegate parameters to `int?` or use a forwarding
lambda. A custom delegate supplies its own optional defaults. Set those
defaults to `null` for any of the five inputs you want to omit.

### Optional Arguments

After you recompile a direct call, omitting any of these arguments or passing
`null` leaves its request field unset. Pass the old value explicitly to keep
sending it.

| Method | Argument | Value Sent on Omission in 0.5.2 |
| --- | --- | --- |
| `ConstructPointGroupsFromVectorGroupsAsync` | `optionalGroupNameSuffix` | `""` |
| `ConstructPointsAtIntersectionOfPrincipalObjectAxesAndSurfacesAsync` | `pointSuffix` | `""` |
| `CreatePictureCalloutAsync` | `scaleImagePercent` | `100` |
| `LrApdisActivateMcmCalibrationAsync` | `calibrationName` | `""` |
| `LrApdisActivateMcmCalibrationAsync` | `calibrationId` | `-1` |

The two suffix methods keep their binary signatures. Existing callers keep
sending the compiled-in `""` for an omitted suffix until you rebuild them.
The calibration selectors are independent. If you previously passed just
a name, add `calibrationId: -1` to keep sending the same pair. For either
integer parameter, `default` now omits the field. Both `0` and `default(int)`
send zero.

### Required Vector Coordinates

Supply all three coordinates with `new Vector(0, 1, 2)` or
`new Vector { X = 0, Y = 1, Z = 2 }`. A bare `new Vector()`, a bare
target-typed `new()` and partial initializers no longer compile. `Vector`
no longer satisfies `where T : new()`. Let generic factories accept a
`Func<T>` that creates a complete vector.

Include `X`, `Y` and `Z` in JSON, even when zero. With default .NET 10
`System.Text.Json` settings, a missing coordinate throws `JsonException`
during deserialization. This also affects applications built against 0.5.2
that load 0.6.0 without rebuilding.

### Server Requirements and Licensed Checks

Client 0.6.0 works with Servers 0.10.0 through 0.13.1 for the same exact SA
target. Starting with Server 0.10.0, omitting any of the five inputs above leaves
the corresponding MP argument unset.
Servers 0.13.1 and 0.14.0 let you omit relationship lists in
`SetRelationshipAssociatedDataAsync` or `boundingPoints` in
`ExtractGeometryFromPointCloudsAsync`. Supply at least one nonempty
relationship list for the first method and seed points for the second.

Client tests checked which fields the requests contained. Licensed checks
called the server directly on SA 2026.1.0529.7. Both suffix operations
returned MP code 2 (success) with the suffix omitted and with `""`. Group
names matched after removing source prefixes, and point names matched
across different groups. Full name equality and nonempty suffixes remain
unverified. Licensed checks have yet to compare omitted scale with 100
percent or test either calibration selector on Nikon hardware.

See the [.NET 0.6.0 release notes](https://github.com/spatialanalyzer/briosa-dotnet/releases/tag/v0.6.0)
and the [package upgrade guide](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/targets/2026.1.0529.7/README.md#breaking-changes-in-060).

## Server 0.10 and Client 0.5 Compatibility {/* #contract-major-3 */}

Clients 0.5.0 through 0.6.0 work with Servers 0.10.0, 0.10.1, 0.10.2,
0.11.0, 0.12.0, 0.13.0 and 0.13.1 for the same exact SA target. They cannot
use Server 0.14.0, which requires Client 0.7.0 or later. Client 0.4.0
works with Server 0.9.x. Before launch, each 0.5.x or 0.6.0 client
checks that the installation matches the exact SA target and declares support
for this client, and rejects Server 0.9.x and earlier. Keep client 0.4.0 for
applications that must run against Server 0.9.x. The two clients and servers
install side by side. Client 0.5.0 added an optional `onMpCompletion`
observer to MP methods and removed nine operations. Several inputs became required or
optional. See the
[Server 0.10 and Client 0.5 migration guide](/docs/server-0-10-and-client-0-5-migration)
and the
[client 0.5.0 migration notes](https://github.com/spatialanalyzer/briosa-dotnet/blob/1202f690bb97508e2523909d045bdb8aecc188cb/docs/contract-major-3-migration.md)
for every change.

## Changes in Client 0.5.2

You can omit `saReportTemplate` from `MakeNewSaReportAsync` on Servers 0.10.0 through 0.13.1.
This change preserved the compiled signature of `MakeNewSaReportAsync`.

Server 0.13.1 lets you supply just one association list. Supply at least
one entry in every list you send. Server 0.13.0 requires all four lists.
For geometry extraction, Server 0.13.1 lets you omit the bounding points.
Server 0.13.0 requires them. Both require seed points. Clients 0.7.0 and
0.8.0 keep all of these omissions with Server 0.14.0.

If a completion observer throws, the caller receives the original exception.
The command has completed. Check the outcome before deciding whether to
repeat the operation. See the [release notes](https://github.com/spatialanalyzer/briosa-dotnet/releases/tag/v0.5.2).

## Changes in Client 0.5.1

Client 0.5.1 adds to 0.5.0 without changing its MP methods. With Server 0.10.1,
it reads what that server adds. With Server 0.10.0, each addition reports that
the server sent nothing.

- **Startup budget.** When `BriosaStartOptions.StartupTimeout` is left unset,
  the budget grows to the server's published startup allowance plus 20 seconds,
  never below two minutes. A timeout you set is always used as given. See
  [Client Construction](./lifecycle.md#client-construction).
- **Server snapshot.** `LifecycleBounds` reports the server's lifecycle wait
  allowances, and `ConfiguredInteractionMode` the SpatialAnalyzer interaction
  mode the server is configured to set. See
  [Server Snapshot and Admission](./installation-selection.md#server-snapshot-and-admission).
- **Policy denials.** `BriosaOperationException.PolicyDenial`, and the same
  detail on denied capabilities, says which policy step denied a call. Each
  capability lists its reviewed `RequestOptions`. None of it changes a
  failure's kind or a capability's admission.

The [.NET 0.5.1 release notes](https://github.com/spatialanalyzer/briosa-dotnet/releases/tag/v0.5.1)
and the [README](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.5.1/README.md#051-for-server-010x)
describe three failure-case fixes since 0.5.0 and the
members that reflection-based serializers now see.

## MP Commands

Browse **MP Commands** in the sidebar for operation signatures, defaults,
result types, and links to the corresponding gRPC contract and MP catalog.
The catalog's Current status describes server availability. Client package
versions and runtime validation are separate claims.

See [Release Status](/docs/releases) for product availability and validation limits.

## Exact Target

This section covers **SA 2026.1.0529.7**. Select [SA 2024.1.0508.5](/api/dotnet/sa-2024.1.0508.5) for its released signatures and types.

## Selection and Value Types

See [Installation Selection and Discovery](./installation-selection.md) for server selection and the capability snapshot, [MP Command Outcomes](./lifecycle.md#mp-command-outcomes) for MP completion and typed failures, and [MP Value Types](./value-types.md) for exact-target public values.
