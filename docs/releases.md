---
title: Release Status
description: Released Briosa products, client package availability, and remaining validation before v1.0.
---

# Release Status

Briosa continues to ship **v0.x releases** while validation and product adoption
progress. These releases include working implementations; a v0.x version does
not mean that every documented API is only a proposal.

## Available Products

| Product | Released Version | Availability |
| --- | --- | --- |
| Briosa Server, Control Center, and CLI/MCP | [0.14.0](https://github.com/spatialanalyzer/briosa/releases/tag/v0.14.0) | Windows x64 packages and gRPC protocols for SpatialAnalyzer (SA) 2024.1.0508.5 and 2026.1.0529.7. See [Server 0.14.0](#server-0140) for upgrade steps, [earlier client packages](#packages-for-earlier-clients) and [validation by target](#validation-of-server-0140). |
| Briosa Installer | [0.4.2](https://github.com/spatialanalyzer/briosa-installer/releases/tag/v0.4.2) | [Windows x64 setup and portable ZIP](/install) on GitHub and [Briosa Downloads](https://briosa.dev/downloads). |
| .NET client | [0.8.0](https://github.com/spatialanalyzer/briosa-dotnet/releases/tag/v0.8.0) | NuGet · [SA 2024](https://www.nuget.org/packages/Briosa.2024.1.0508.5/0.8.0), [SA 2026](https://www.nuget.org/packages/Briosa.2026.1.0529.7/0.8.0). Update calls to [item references](#use-item-references) and rebuild. |
| Python client | [0.7.0](https://github.com/spatialanalyzer/briosa-py/releases/tag/v0.7.0) | PyPI · [SA 2024](https://pypi.org/project/briosa-2024-1-0508-5/0.7.0/), [SA 2026](https://pypi.org/project/briosa-2026-1-0529-7/0.7.0/). Update calls to [item references](#use-item-references). |
| JavaScript/TypeScript client | [0.8.0](https://github.com/spatialanalyzer/briosa-js/releases/tag/v0.8.0) | npm · [SA 2024](https://www.npmjs.com/package/@spatialanalyzer/briosa-2024.1.0508.5/v/0.8.0), [SA 2026](https://www.npmjs.com/package/@spatialanalyzer/briosa-2026.1.0529.7/v/0.8.0). Update calls to [item references](#use-item-references). Check your Node.js version before upgrading from 0.5.3. See [JavaScript Module Loading](#javascript-module-loading). |

Use [Install Briosa](/install) to obtain the released Windows products and
[Install the Exact-Target Client](/docs/getting-started/run-the-server#install-the-exact-target-client)
for registry installation commands. A separately installed and licensed
SpatialAnalyzer environment remains required for Measurement Plan (MP)
execution. Connections remain local and use loopback.

The package name identifies the SA target. The package version identifies
the client release. Current clients require Server 0.14.0 for the same
target, as do .NET and JavaScript/TypeScript **0.7.0** and Python **0.6.0**.

The following older clients work with Servers **0.10.0**,
**0.10.1**, **0.10.2**, **0.11.0**, **0.12.0**, **0.13.0** and **0.13.1**.

- .NET **0.5.0** through **0.5.2** and **0.6.0**
- Python **0.5.0** through **0.5.3**
- JavaScript/TypeScript **0.5.0** through **0.5.3** and **0.6.0**

Clients 0.5.1 and 0.5.2 in all three languages, Python and
JavaScript/TypeScript 0.5.3, and .NET and JavaScript/TypeScript 0.6.0 use
protocol checkpoint `0.10.1-dev.1`,
whose protobuf files are identical to the Server 0.10.1 release; client 0.5.0's
generation artifact is pinned to the frozen Server 0.10.0 protocol. Client
0.4.0 works with Server 0.9.x only. Keep
[Server 0.9.2](https://github.com/spatialanalyzer/briosa/releases/tag/v0.9.2)
installed until its applications migrate. Direct gRPC from the published
protocol artifact is also supported. C# uses `using Briosa;`, Python uses
`import briosa`, and JavaScript uses the npm alias `briosa`. Use separate
environments or applications for different targets.
See [installation selection and migration](/docs/deployment/installation-selection).

## Server 0.14.0

**Upgrade the server and client together.** Both SpatialAnalyzer targets,
`2024.1.0508.5` and `2026.1.0529.7`, use the same version pairings.

| Server | Compatibility | .NET | Python | JavaScript/TypeScript |
| --- | --- | --- | --- | --- |
| 0.14.0 | 4.1 | 0.8.0 | 0.7.0 | 0.8.0 |
| 0.14.0 | 4.1 | 0.7.0 | 0.6.0 | 0.7.0 |
| [0.13.1](#server-0131) | 3.3 | 0.6.0 | 0.5.3 | 0.6.0 |

Server 0.14.0 declares compatibility 4.1 on both targets. .NET and
JavaScript/TypeScript 0.8.0 and Python 0.7.0 send
[item references](#use-item-references) and require 4.1 or a later 4.x
revision. They reject a development build that declares 4.0, such as
`0.14.0-dev.2`. For source builds, use `0.14.0-dev.4` or later. The local
`0.14.0-dev.3` checkpoint reported 4.1 with only the TCP fixture changes.

.NET and JavaScript/TypeScript 0.7.0 and Python 0.6.0 send object references
and accept 4.0 or a later 4.x revision. An object reference cannot carry the
type of an event, a TCP fixture or another item-only type.

When a Protobuf reply splits a message field across several occurrences,
JavaScript/TypeScript 0.8.0 merges them. Client 0.7.0 could lose points,
list entries or error details from such a reply.

A Python application on Server 0.13.1 needs Python 0.5.3 to follow these
instructions. Python 0.6.0 and 0.7.0 filter out that server before launch,
even with a path or version pin. The same compatibility check applies to .NET
and JavaScript/TypeScript. Keep existing installations until each application
has migrated. Prerelease builds still require explicit opt-in.

### Install the Matching Packages

1. In [Briosa Installer](/install), select 0.14.0 for the exact SA release you
   use. The signed public catalog includes 0.13.1 and 0.14.0 on both targets.
   GitHub releases have a separate publication step, and a mirror can lag
   behind the public catalog.
2. For a manual installation, download the Windows x64 ZIP and matching
   `.zip.sha256` from the [0.14.0 release](https://github.com/spatialanalyzer/briosa/releases/tag/v0.14.0).
   Verify the checksum and [extract to a new folder](/docs/deployment/windows).
   Keep the server, worker, Control Center and `Briosa.Cli.exe` together.
   Clients do not find that folder automatically.
   [Select the extracted ZIP](/docs/deployment/installation-selection#select-an-extracted-zip)
   by its absolute path in each application.
3. Update any path overrides and your MCP host configuration. Review settings
   before moving them. Use the [matching client installation command](/docs/getting-started/run-the-server#install-the-exact-target-client)
   or generate gRPC bindings from the [target's protocol archive](/docs/deployment/protocol-artifacts).
   Rebuild .NET applications and libraries. Check the target and compatibility
   reported by `GetServerInfo` before using an existing endpoint.

### Packages for Earlier Clients

Keep an earlier client until its application is ready to change. Match the
package to your exact SA release.

| Client | Servers | Packages |
| --- | --- | --- |
| .NET [0.7.0](https://github.com/spatialanalyzer/briosa-dotnet/releases/tag/v0.7.0) | 0.14.0 | NuGet · [SA 2024](https://www.nuget.org/packages/Briosa.2024.1.0508.5/0.7.0), [SA 2026](https://www.nuget.org/packages/Briosa.2026.1.0529.7/0.7.0) |
| Python [0.6.0](https://github.com/spatialanalyzer/briosa-py/releases/tag/v0.6.0) | 0.14.0 | PyPI · [SA 2024](https://pypi.org/project/briosa-2024-1-0508-5/0.6.0/), [SA 2026](https://pypi.org/project/briosa-2026-1-0529-7/0.6.0/) |
| JavaScript/TypeScript [0.7.0](https://github.com/spatialanalyzer/briosa-js/releases/tag/v0.7.0) | 0.14.0 | npm · [SA 2024](https://www.npmjs.com/package/@spatialanalyzer/briosa-2024.1.0508.5/v/0.7.0), [SA 2026](https://www.npmjs.com/package/@spatialanalyzer/briosa-2026.1.0529.7/v/0.7.0) |
| .NET [0.6.0](https://github.com/spatialanalyzer/briosa-dotnet/releases/tag/v0.6.0) | 0.10.0 through 0.13.1 | NuGet · [SA 2024](https://www.nuget.org/packages/Briosa.2024.1.0508.5/0.6.0), [SA 2026](https://www.nuget.org/packages/Briosa.2026.1.0529.7/0.6.0) |
| Python [0.5.3](https://github.com/spatialanalyzer/briosa-py/releases/tag/v0.5.3) | 0.10.0 through 0.13.1 | PyPI · [SA 2024](https://pypi.org/project/briosa-2024-1-0508-5/0.5.3/), [SA 2026](https://pypi.org/project/briosa-2026-1-0529-7/0.5.3/) |
| JavaScript/TypeScript [0.6.0](https://github.com/spatialanalyzer/briosa-js/releases/tag/v0.6.0) | 0.10.0 through 0.13.1 | npm · [SA 2024](https://www.npmjs.com/package/@spatialanalyzer/briosa-2024.1.0508.5/v/0.6.0), [SA 2026](https://www.npmjs.com/package/@spatialanalyzer/briosa-2026.1.0529.7/v/0.6.0) |

### Check Required Values Before Dispatch

Earlier servers could supply zero, false or unit scale for missing members.
When you supply a value, include every required member.

| Value | Required Members |
| --- | --- |
| `Vector` | Supply `x`, `y` and `z`, including zero coordinates. |
| `CollectionInstrumentId` or `CollectionMachineId` | Include a nonblank collection name and the numeric ID for each entry. An explicit zero counts. |
| `FilterProximitySettings` | Supply six distances, three supported modes and both flags. Include false flags. |
| `WorldTransform` | Include the transform and `scale_factor`. Set it to `1.0` for unit scale. |

In C#, supply `CollectionMachineId.MachineId` in code and in serialized
input. JavaScript checks machine references before sending a request.
Optional outer arguments remain optional. A missing required member that
reaches the server returns `InvalidArgument`, `REQUIRED` and `NotStarted`.
Direct gRPC callers can read `request_validation.field_path` on a field error.
The language clients do not expose this field. If the path is
`instruments.instrument_id`, check every entry in the list.

### Use Item References

Server 0.14.0 adds a `CollectionItemName` field beside 95 inputs on 90
operations. These inputs name dimensions, events, relationships, SA reports,
report templates, report items, charts, scale bars, calibration appliance
nodes, the relationship watch window and TCP fixtures. See the field map for
[SA 2024](https://github.com/spatialanalyzer/briosa/blob/v0.14.0/targets/2024.1.0508.5/docs/operations/typed-item-inputs.md#field-map)
or [SA 2026](https://github.com/spatialanalyzer/briosa/blob/v0.14.0/targets/2026.1.0529.7/docs/operations/typed-item-inputs.md#field-map).

.NET and JavaScript/TypeScript 0.8.0 and Python 0.7.0 replace these 95 inputs
and the `ConstructTcpFixture` result with `CollectionItemName`. Method and
argument names stay the same. In each affected call, replace the object name
and object type with an item name and item type. Rebuild .NET applications.

Choose the item type by name. Never cast an object type number. On each
target, `Plane` is object 17 and item 26, and item 17 is `Ellipse`. Omitting
the item type selects `Any`. Explicit `ITEM_TYPE_UNSPECIFIED` fails validation.

Check these report and instrument inputs when you update.

| Operation | Input | Reference in These Clients |
| --- | --- | --- |
| `AppendItemsToSaReport` | `items_to_report` | List of items |
| `LocateInstrumentBestFitNominalGeometry` | `geometry_relationships` | List of items |
| `DefineReportTemplate` | `report_template_name` | Object, unchanged |
| `DefineReportTemplate` | `items_to_report` | List of objects, unchanged |
| `MakeNewSaReport` | `sa_report_template` | Optional item. Omit it to skip the template. |

See the item reference guides for
[.NET](https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.8.0/docs/item-reference-migration.md),
[JavaScript/TypeScript](https://github.com/spatialanalyzer/briosa-js/blob/v0.8.0/docs/item-reference-migration.md),
[Python on SA 2024](https://github.com/spatialanalyzer/briosa-py/blob/v0.7.0/targets/2024.1.0508.5/README.md#item-references-after-client-060)
and [Python on SA 2026](https://github.com/spatialanalyzer/briosa-py/blob/v0.7.0/targets/2026.1.0529.7/README.md#item-references-after-client-060)
for every changed method.

.NET and JavaScript/TypeScript 0.7.0 and Python 0.6.0 keep object references
for these 95 inputs. They work with Server 0.14.0 for every value an object
reference can express.

If you call gRPC directly, follow these rules.

- Send one of the two fields for each required input. Sending both fails before
  dispatch, even when the names agree.
- Omit both template fields of `MakeNewSaReport` to skip the template. The
  new report name stays required.
- List entries keep their order and their own types.

A TCP fixture is an item with no object type. Send
`requested_tcp_fixture_item` to `ConstructTcpFixture` and read
`resulting_tcp_fixture_item` from the result. Pass that returned item to
`AddNominalPointToTcpFixture`, `CalculateTcpFixtureUncertainties` and
`GetLastSolvedTcpFixtureUncertaintyCovarianceMatrix`. Its name can differ
from the requested one. Construction changes the job and carries a
destructive risk flag. Check admission before you call it.

A request with `requested_tcp_fixture` can return `resulting_tcp_fixture`
when the actual type has an object equivalent. If the SDK returns an
item-only type such as `TCP Fixture` after the step completes, the server
returns `DATA_LOSS` with `result-mapping-failed`. A missing type causes
`DATA_LOSS` during retrieval with either encoding. Both failures report
`COMPLETED` and `DO_NOT_REPLAY`. The fixture may already exist. Inspect the
job and never repeat the construction, even after you upgrade.

A client can also reject a successful reply that omits the fixture details.
It raises `BriosaProtocolException` in .NET or `BriosaProtocolError` in
Python and JavaScript/TypeScript. The fixture may already exist here too.
Never repeat any completed operation that changes the job to recover a
result, even after an upgrade or a [rollback](#roll-back-without-replaying-work).

Portable tests cover the item fields and the TCP fixture path. Licensed
checks remain open on SA `2024.1.0508.5` and SA `2026.1.0529.7`. See the TCP
fixture guide for
[SA 2024](https://github.com/spatialanalyzer/briosa/blob/v0.14.0/targets/2024.1.0508.5/docs/operations/tcp-fixtures.md)
or [SA 2026](https://github.com/spatialanalyzer/briosa/blob/v0.14.0/targets/2026.1.0529.7/docs/operations/tcp-fixtures.md).

### Check the Reason for a Refusal

Check [caller restrictions and server policy](/docs/deployment/operation-admission)
separately. In JavaScript/TypeScript, a caller restriction sets `callerRule`
while `rule` stays `'unknown'`. When a worker has retired, inspect the SDK
state and the [guidance for the refused call](/docs/concepts/execution-outcomes).
`NOT_STARTED` and `MAY_REPLAY` apply only to that refusal. Keep any earlier
`STARTED_OUTCOME_UNKNOWN` record. Never automatically repeat the interrupted
operation.

Control Center continues checking a server it started after a temporary
status pipe timeout. It keeps the original startup deadline and reports the
exit reason if the server refuses to start.

### Choose Whether to Accept Partial Relationship Data

[Get Relationship Associated Data](/mp-command-catalog/commands/relationship-operations#get-relationship-associated-data)
keeps its strict default. Set `allow_partial_results` to `true` on a single
read only if the application can use the available outputs. With MP code 2,
a retrieved type and individual points, the point group, point cloud and
object getters can each report a refusal. Check all five retrieval rows.
A refused list is unavailable. Only a retrieved list with zero entries is
known to be empty. Other incomplete results still fail.

[Separate licensed checks](https://github.com/spatialanalyzer/briosa/issues/616)
on SA `2024.1.0508.5` and `2026.1.0529.7` confirmed this case with
Server `0.14.0-dev.2`. On each release, generated gRPC, the packaged CLI
and MCP each read one fresh plane fit. The CLI and MCP warned about the
unavailable lists. Each result covers only that target, fixture and
development package.
The operation remains `FIXTURE_PENDING` in discovery.

### Radial Projection

For `ConstructPointsAtProjectionOnSurfacesRadialFromWcfAxis`, keep
using the same X, Y and Z choices. Server 0.14.0 sends the corresponding
unsigned names to the SDK. Parallel projection is unchanged.

[Separate checks](https://github.com/spatialanalyzer/briosa/issues/614)
on SA `2024.1.0508.5` and `2026.1.0529.7` verified the destination for each
unsigned axis using the 0.14.0-dev.2 worker. The harness changed the
axis argument before sending each command. The corrected public RPC
has portable tests with a recording SDK and still needs a licensed check.

The earlier signed X trials used the worker from the 0.13.1 package
directly. Both outcomes remain unknown. Inspect the job before deciding
how to proceed. Never repeat an interrupted projection to recover the
result, even after upgrading.

### Roll Back Without Replaying Work

Rolling back a client or server leaves every earlier change in the job. A
call with an unknown outcome keeps that outcome. Inspect the job before you
continue. Never repeat a completed or uncertain operation to recover its
result.

To return to object references on Server 0.14.0, install .NET or
JavaScript/TypeScript 0.7.0 or Python 0.6.0. Restore the application build
made for that client.

To return to Server 0.13.1, keep the same exact SA release and follow these
steps.

1. Stop workflows that need an item-only type such as Event or TCP Fixture.
2. Restore the server, worker, CLI and MCP server together from one 0.13.1
   package.
3. Install .NET or JavaScript/TypeScript 0.6.0 or Python 0.5.3 from
   [Packages for Earlier Clients](#packages-for-earlier-clients). Restore the
   application build made for it. Direct gRPC callers restore their earlier
   request fields.
4. Update version pins, server paths, any `Briosa:Worker:ExecutablePath`
   override and the `Briosa.Cli.exe` path in your MCP host.
5. Check that `GetServerInfo` reports your exact target and compatibility 3.3
   before you send work.

### Validation of Server 0.14.0

On December 19, 2026, each signed Windows package was checked on its exact
SA release ([briosa#619](https://github.com/spatialanalyzer/briosa/issues/619)).

| Check | SA 2024.1.0508.5 | SA 2026.1.0529.7 |
| --- | --- | --- |
| `Silent` interaction mode sweep in a new job | 57 of 57 steps passed | 57 of 57 steps passed |
| Final variable read in the sweep | Expected collection, object name and `Plane` type | Expected collection, object name and `Plane` type |
| .NET 0.7.0, Python 0.6.0 and JavaScript/TypeScript 0.7.0 | Passed | Passed |
| CLI and MCP server from the package | Passed with MP code 2 | Passed with MP code 2 |

In each client session, the activated SDK and connected application matched
the exact release.

Licensed checks remain open on both targets for the following cases.

- .NET and JavaScript/TypeScript 0.8.0 and Python 0.7.0
- The corrected [radial projection](#radial-projection) RPC
- Item inputs and TCP fixtures
- Partial relationship reads from the signed packages
- Operations that need particular hardware or fixtures

See [Lifecycle Control for Agents](/docs/deployment/agent-lifecycle-control#current-validation-status)
for the lifecycle checks on each target.

See [Installation Selection](/docs/deployment/installation-selection) for
path and version pins and the
[changes since Server 0.13.1](https://github.com/spatialanalyzer/briosa/compare/v0.13.1...v0.14.0).

## Server 0.13.1

Server [0.13.1](https://github.com/spatialanalyzer/briosa/releases/tag/v0.13.1)
shipped on December 14, 2026 (UTC) for both exact SpatialAnalyzer targets (`2024.1.0508.5`
and `2026.1.0529.7`). It corrects several operation results and inputs,
reports startup failures with exit codes and updates recovery reporting in
the CLI, the MCP server and Control Center. Choose the Windows x64 server
package that matches your installed SpatialAnalyzer release. A matching
SpatialAnalyzer installation and license remain required for SDK operations.

Server 0.13.1 works with all published 0.5.x clients and with the .NET and
JavaScript/TypeScript 0.6.0 clients for the matching exact target. If you
keep 0.13.1, use .NET 0.6.0, Python 0.5.3, or JavaScript/TypeScript 0.6.0 on
a [supported Node.js version](#javascript-module-loading). The Server 0.13.1
release checks covered Python clients through 0.5.2 and predate the 0.6.0
clients. Applications on client 0.4.0 keep using
[Server 0.9.2](https://github.com/spatialanalyzer/briosa/releases/tag/v0.9.2).

The RPCs, messages, fields and enum values are unchanged, so the earlier
[Server 0.12.0 gRPC API reference](#documentation-versions) also covers Server 0.13.1.
Bindings generated for Servers 0.10.2 through 0.13.0 keep working. Only
comments changed in the `.proto` files, which gives
`descriptor/briosa.protoset` a new checksum on each target. Update any build
that pins the 0.13.0 descriptor checksum. The shared reference marks changes
in behavior by server version, including which lists you can omit in
[relationship updates](#optional-inputs).

Keep `Briosa.Server.exe` and `Briosa.Worker.exe` from the same package. A
0.13.1 server needs the 0.13.1 worker, so update any
`Briosa:Worker:ExecutablePath` override along with pinned server versions,
executable paths and AI host paths to `Briosa.Cli.exe`.

The signed public catalog includes Installer 0.4.2 and Server 0.13.1 for
SA `2024.1.0508.5` and `2026.1.0529.7`. [Choose the matching server](/install#install-a-briosa-server)
in Briosa Installer. For a manual installation, download the Windows x64 ZIP
for your exact SA release from the
[Server 0.13.1 release assets](https://github.com/spatialanalyzer/briosa/releases/tag/v0.13.1)
and verify its SHA-256 checksum.

Review any edits to `appsettings.json` and reapply the settings you need in
the new package. Enter fallback values again in **Connection setup**.
Control Center stores them separately for each package directory.

### Corrected Results and Inputs

These changes apply to both targets unless stated.

- **Single-object selection.** `MakeCollectionObjectNameRuntimeSelect` now
  returns the selected object's own type with either a specific type filter
  or `ANY` ([briosa#543](https://github.com/spatialanalyzer/briosa/issues/543)).
  A missing or unrecognized type still fails the read. A failed read does not
  run the step again, and a new call asks the operator to select again. See
  the selection guide for
  [SA 2024](https://github.com/spatialanalyzer/briosa/blob/v0.13.1/targets/2024.1.0508.5/docs/operations/runtime-selected-object-name.md)
  or
  [SA 2026](https://github.com/spatialanalyzer/briosa/blob/v0.13.1/targets/2026.1.0529.7/docs/operations/runtime-selected-object-name.md).
- **ZXZ and ZYZ Euler angles.** `DecomposeTransformIntoDoublesEulerZxz` and
  `DecomposeTransformIntoDoublesEulerZyz` now check that the three angles
  rebuild the input rotation
  ([briosa#554](https://github.com/spatialanalyzer/briosa/issues/554)). In
  licensed checks on each target, the SDK returned the first Z angle in place
  of the second. When that happens, Briosa derives the second Z angle from the
  input matrix and checks all nine rotation entries. Supply the matrix at
  full precision. Rounding it to four decimal places can leave the calculated
  rotation outside the `1e-5` tolerance. If the rotation cannot be verified,
  the call fails with `DataLoss` and `result-mapping-failed` and returns no
  angles and no translation. The step has completed, so do not repeat it.
  Server 0.13.0 and earlier returned the SDK's angles unchanged. Recheck any
  second Z angle obtained from those servers. The other Euler operations are
  unchanged.
- **Highlight Objects and Highlight Relationships.** `HighlightObjects` and
  `HighlightRelationships` can now clear every highlight of their kind
  ([briosa#555](https://github.com/spatialanalyzer/briosa/issues/555)). In
  licensed checks on each target, the earlier clear-all request was refused
  before execution and the highlights stayed visible.

  | Names | Flag | Effect |
  | --- | --- | --- |
  | One or more | `true` | Highlights the named items |
  | One or more | `false` or omitted | Removes only the named highlights |
  | None | `false` or omitted | Sends the flag alone to clear all highlights of that kind |
  | None | `true` | Sends an empty list to the SDK, which can refuse it |

  The flag is `high_light_objects` or `high_light_relationships`
  (`highLightObjects` and `highLightRelationships` in .NET and JavaScript).
  All three first-party clients leave it false unless you set it, so pass
  `true` to highlight named items. An empty list with `true` has no verified
  effect. `HighlightPoint` is unchanged.
- **Relationship and extraction lists.** `SetRelationshipAssociatedData`
  accepts a request that omits up to three of its four lists
  ([briosa#556](https://github.com/spatialanalyzer/briosa/issues/556)). On SA
  2026 only, `ExtractGeometryFromPointClouds` accepts omitted bounding points
  ([briosa#557](https://github.com/spatialanalyzer/briosa/issues/557)). See
  [Optional Inputs](#optional-inputs) for what each client can send.
- **General mesh sizes.** When `GenerateGeneralMesh` omits them,
  `maximum_triangle_size` is 0.05 and `smallest_hole_diameter` is 0.25
  ([briosa#552](https://github.com/spatialanalyzer/briosa/issues/552)). An
  explicit zero keeps the old input. Servers 0.12.0 and 0.13.0 sent zero
  for each omitted size. The clients already supply 0.05 and 0.25 in
  .NET 0.5.2 and 0.6.0, Python 0.5.2 and 0.5.3, and JavaScript 0.5.3 and
  0.6.0. Supply `json_file` as an external path. An embedded JSON file
  now fails before dispatch.
- **Explicit type choices.** Item lists and geometric tolerancing references
  send the item or object type you choose
  ([briosa#550](https://github.com/spatialanalyzer/briosa/issues/550)).
  Servers 0.12.0 and 0.13.0 sent `ITEM_TYPE_ANY` for every entry in the
  affected item lists. Check the type on each entry before upgrading.
- **Relationship text defaults.** Omitted relationship text inputs no longer
  send the word `Empty`
  ([briosa#553](https://github.com/spatialanalyzer/briosa/issues/553)). On SA
  2026 only, omitting `non_geom_rel_vg_default_prefix` in
  `SetRelationshipAutoVectorsGroupDefaultPrefix` sends `Auto Vectors:`
  followed by one space. To keep the previous spelling, supply
  `Auto Vectors:` explicitly without a trailing space.
- **Display defaults.** Omitted relationship watch window colors are blue
  text on a white background with red highlighting. An omitted ellipsoid
  color is magenta
  ([briosa#560](https://github.com/spatialanalyzer/briosa/issues/560)).
  Servers 0.12.0 and 0.13.0 used red for every omitted color in these
  two operations.
- **Reference checks.** The server rejects ambiguous joined names and blank
  delete names before dispatch
  ([briosa#558](https://github.com/spatialanalyzer/briosa/issues/558)). In
  reference lists and embedded report destinations, a name component must
  not contain `::` or begin or end with a colon. A single interior colon is
  allowed. For `GetDatumMeasurements` and `SetDatumMeasurements`, omit
  `datum.item_type` to select `ITEM_TYPE_ANY`. An explicit
  `ITEM_TYPE_UNSPECIFIED` (0) still fails with `InvalidArgument` and
  `SUPPORTED_CHOICE`. Server 0.13.1 also checks that the supplied `ItemType`
  name, without the enum prefix, appears in `ObjectType`. For a plane, send
  `ITEM_TYPE_PLANE` (26). The numeric value of `OBJECT_TYPE_PLANE` is 17
  and selects `ITEM_TYPE_ELLIPSE` here. `ITEM_TYPE_EVENT` now fails with
  `InvalidArgument` before dispatch.
- **Output diagnostics.** Selected operations now report full field paths
  ([briosa#559](https://github.com/spatialanalyzer/briosa/issues/559)).
  For example, `FilterGeometryRelationshipOutlierCloudPoints` now reports
  `metrics.first_pass_minimum_error` for that output.
  `GetRelationshipAssociatedData` still reports `point_groups` for its
  point group list.

### Startup and Recovery

- **Startup exit codes.** `Briosa.Server.exe` exits with code 2 for invalid
  configuration and code 3 when it cannot bind its endpoint
  ([briosa#564](https://github.com/spatialanalyzer/briosa/issues/564)). It
  writes one line to standard error without the configured value. Use a
  decimal integer from 1 to 1024 for `Briosa__Worker__MaxRetainedWorkMiB` and
  a single level name for each logging filter. See
  [Startup Refusals](/docs/deployment/windows#startup-refusals).
- **Control Center.** Lifecycle actions stay tied to the server and SDK
  generation you reviewed
  ([briosa#567](https://github.com/spatialanalyzer/briosa/issues/567)).
  Control Center refreshes status after an interrupted request. A timeout
  leaves completion uncertain. A fallback version in **Connection setup**
  needs four numeric components
  ([briosa#568](https://github.com/spatialanalyzer/briosa/issues/568)).
- **Abandoned requests.** A request abandoned before the worker takes it
  releases its queue slot and reserved bytes
  ([briosa#562](https://github.com/spatialanalyzer/briosa/issues/562)).
  Cancelling an operation that is already running still does not prove that
  execution stopped. Never automatically repeat a call whose outcome is
  unknown.
- **Recovery diagnostics.** CLI and MCP failures keep the server's watchdog
  and readiness codes
  ([briosa#565](https://github.com/spatialanalyzer/briosa/issues/565)). A
  request refused with `sdk-recovery-required` did not start
  ([briosa#563](https://github.com/spatialanalyzer/briosa/issues/563)). Check
  the interrupted call's disposition separately, because its outcome can
  still be unknown. Then inspect the SDK state. If recovery is available, the
  lifecycle owner must request recovery for that generation. Waiting alone
  cannot restore it. Follow operator intervention guidance whenever it
  applies. Server 0.13.0 could report `worker-not-ready` or
  `worker-execution-queue-closed` for the refused request. Server 0.13.1
  uses the new code when recovery is available for that request's SDK
  generation.
- **CLI and MCP input errors.** CLI input errors keep positions in the
  original file
  ([briosa#566](https://github.com/spatialanalyzer/briosa/issues/566)). MCP
  reports the field path without positions. Both operation searches accept 1
  to 200 Unicode code points.

### Known Limits in Server 0.13.1

- **Get Relationship Associated Data can report incomplete outputs**
  ([briosa#556](https://github.com/spatialanalyzer/briosa/issues/556)).
  On a fresh plane fit on each target, the worker retrieved the relationship
  type and individual points, but the other three list getters refused.
  For this pattern, `GetRelationshipAssociatedData` returns `DataLoss` with
  `sdk-output-retrieval-failed`, the `Completed` disposition and a retrieval
  state for each output. There is no partial result. A refusal does not
  establish that the list was empty. A per-call SDK getter fault reported by
  the worker takes precedence over a refusal. If the worker exits before
  replying, completion can be unknown. Do not repeat a completed call to
  recover missing lists.
- **Omitted relationship lists have no confirmed effect on existing
  associations.** Briosa skips the setter for each omitted list. The licensed
  checks did not establish whether SpatialAnalyzer preserves or clears the
  corresponding associations. SpatialAnalyzer can still reject a combination
  that the relationship does not support.
- **Left-handed frame copies and radial projection**
  ([briosa#551](https://github.com/spatialanalyzer/briosa/issues/551)).
  `ConstructFrameCopyAndMakeLeftHanded` now sends unsigned axis names.
  Separate checks used four points on [SA 2024.1.0508.5](https://github.com/spatialanalyzer/briosa/issues/607#issuecomment-7721197759)
  and [SA 2026.1.0529.7](https://github.com/spatialanalyzer/briosa/issues/607#issuecomment-7720144313).
  On each fixture, all three copies returned MP code 2. Each reversed only
  the requested coordinate and preserved the origin.
  On both targets, the first shipped positive X radial trial stopped
  with an unknown outcome. Neither 0.13.1 trial reached an unsigned name.
  An axis error dialog appeared while the 2026 call was pending and
  during recovery on 2024. Do not repeat the call to recover a result.
  See the [later unsigned checks](#radial-projection).
- **Frame-set import and export keep their layout choices**
  ([briosa#558](https://github.com/spatialanalyzer/briosa/issues/558)). On SA
  2026, one import stopped with unknown completion and was never repeated.
  On SA 2024, the import was left out of the checks. Neither target
  established that other layouts can be rejected safely.

### Validation of Server 0.13.1

The licensed checks for this release used a pre-release build
([briosa#573](https://github.com/spatialanalyzer/briosa/issues/573)). On each
target, both selection filters returned the correct plane and its type. That
check covered one plane and did not cover the list selector. The checks also
confirmed the second Z angle calculation and, at the worker level, the
sequence that clears both visible highlights for each highlight operation.
Portable tests ran the revised public RPCs against a simulated SDK. The
revised Euler and highlight RPCs still need a licensed check on each target.
On each target, a later frame check used the published Server 0.13.1
package. The separate radial check used its worker directly. Neither
check exercised the CLI or MCP.

The [release workflow](https://github.com/spatialanalyzer/briosa/actions/runs/49251458364)
checked 13 published client packages per target. Ten 0.5.x packages each
passed 16 scenarios against the simulator. Three 0.4.0 packages rejected
the server before launch. The 0.5.3 Python wheels were checked separately
under [Package Verification](#package-verification).

## Client and Installer Updates

These releases followed Server 0.13.0. The .NET and JavaScript/TypeScript
0.6.0 clients followed Server 0.13.1. The client packages cover both
SA 2024.1.0508.5 and SA 2026.1.0529.7. Dates below are in UTC.
.NET 0.6.0 reached NuGet and JavaScript/TypeScript 0.6.0 reached npm on
December 15, 2026.

- [.NET 0.6.0](https://github.com/spatialanalyzer/briosa-dotnet/releases/tag/v0.6.0)
  follows 0.5.2. **Rebuild every application and library before upgrading.**
  Two method signatures changed, five optional arguments stay unset when you
  omit them and `Vector` requires all three coordinates. See
  [Breaking Changes in .NET 0.6.0](#breaking-changes-in-net-060).
- [JavaScript/TypeScript 0.6.0](https://github.com/spatialanalyzer/briosa-js/releases/tag/v0.6.0)
  follows 0.5.3 and keeps its fixes. **Check your Node.js version before
  upgrading.** The supported Node.js range is narrower. CommonJS applications
  can call `require('briosa')`. You can omit report templates, unused
  relationship lists and, on SA 2026 only, bounding points. See
  [JavaScript Module Loading](#javascript-module-loading) and
  [Optional Inputs](#optional-inputs).
- [JavaScript/TypeScript 0.5.3](https://github.com/spatialanalyzer/briosa-js/releases/tag/v0.5.3)
  shipped on December 13, 2026. It adds 65 frozen enum objects, including
  `FrameAxis`. The startup timeout now includes Windows discovery. The client
  checks deadlines, 32-bit integers and vector elements before sending a
  request. Cancelling a call while it waits for admission prevents dispatch.
- [.NET 0.5.2](https://github.com/spatialanalyzer/briosa-dotnet/releases/tag/v0.5.2)
  shipped on December 14, 2026. Application lookup errors reflect the state
  the server reports. Existing compiled calls still bind to the same methods.
  Both .NET and JavaScript now distinguish unprotected installations from
  changed files. See [startup diagnostics](/docs/deployment/diagnostics).
- [Python 0.5.2](https://github.com/spatialanalyzer/briosa-py/releases/tag/v0.5.2)
  shipped on December 14, 2026. **Review earlier results that used the
  [eight affected enum choices](#python-enum-corrections).** The client also
  returns all seven settings from `client.gdt_operations.get_gdt_options()`. Missing
  `distance_between_mode` and `evaluation_method` values are `None`. A failed
  `async with` entry cleans up the session it started.
- [Python 0.5.3](https://github.com/spatialanalyzer/briosa-py/releases/tag/v0.5.3)
  reached PyPI on December 14, 2026. It keeps the operations, inputs and
  enum corrections of 0.5.2. If the client detects an exit during the
  initial server checks, the diagnostic now follows the exit code. Elevated
  discovery reports unprotected machine installations. Store scans skip
  the Briosa Installer's own product.
  SDK application errors carry a state derived from the failure. See
  [Python Startup and Discovery Diagnostics](#python-startup-and-discovery-diagnostics).
- [Briosa Installer 0.4.2](https://github.com/spatialanalyzer/briosa-installer/releases/tag/v0.4.2)
  shipped on December 14, 2026. It preserves saved package sources during
  incomplete edits, handles interrupted transfers and isolates damaged
  receipts during recovery. [Download the setup or portable ZIP](/install)
  and its checksum from GitHub. Existing installations using the public
  source can also get 0.4.2 through **Settings → Installer updates**.

In .NET 0.5.2 and 0.6.0, Python 0.5.2 and 0.5.3, and JavaScript/TypeScript
0.5.3 and 0.6.0, an exception from an MP completion observer reaches the
caller unchanged. The command has already completed. Check
[execution outcomes](/docs/concepts/execution-outcomes) before taking
further action. Do not repeat a command to recover its outputs.

### Breaking Changes in .NET 0.6.0

[.NET 0.6.0](https://github.com/spatialanalyzer/briosa-dotnet/releases/tag/v0.6.0)
follows 0.5.2 with the same changes on both targets. **Rebuild every
application and library before upgrading.** Use .NET 10 and install one
package per project.

| SpatialAnalyzer | NuGet Package | Install Command |
| --- | --- | --- |
| 2024.1.0508.5 | [Briosa.2024.1.0508.5](https://www.nuget.org/packages/Briosa.2024.1.0508.5/0.6.0) | `dotnet add package Briosa.2024.1.0508.5 --version 0.6.0` |
| 2026.1.0529.7 | [Briosa.2026.1.0529.7](https://www.nuget.org/packages/Briosa.2026.1.0529.7/0.6.0) | `dotnet add package Briosa.2026.1.0529.7 --version 0.6.0` |

Both packages keep the `Briosa` namespace and work with Servers 0.10.0
through 0.13.1 for the matching target.

**Changed signatures.** `scaleImagePercent` in `CreatePictureCalloutAsync`
and `calibrationId` in `LrApdisActivateMcmCalibrationAsync` change from
`int` to `int?`. A binary compiled against 0.5.2 can throw
`MissingMethodException` when it calls either method with 0.6.0 loaded,
even when the call passes an integer. Recompiling binds the call to the new
signature.

**Custom delegates.** If you assign either method to a delegate, change the
delegate's matching parameter to `int?` or forward the call through a
lambda. A call through a custom delegate uses the optional defaults that
the delegate declares. Change those defaults to `null` as well to omit the
fields.

**Prior defaults.** After you recompile a direct call, omitting one of
these arguments or passing `null` leaves its field out of the request. Pass
the 0.5.2 value explicitly to keep sending it.

| Method | Argument | Value Sent on Omission by 0.5.2 |
| --- | --- | --- |
| `ConstructPointGroupsFromVectorGroupsAsync` | `optionalGroupNameSuffix` | `""` |
| `ConstructPointsAtIntersectionOfPrincipalObjectAxesAndSurfacesAsync` | `pointSuffix` | `""` |
| `CreatePictureCalloutAsync` | `scaleImagePercent` | `100` |
| `LrApdisActivateMcmCalibrationAsync` | `calibrationName` | `""` |
| `LrApdisActivateMcmCalibrationAsync` | `calibrationId` | `-1` |

Explicit values are sent as supplied, including `""`, `0` and `-1`. For the
two integer arguments, the C# literal `default` now omits the field. Pass
`0` or `default(int)` to send zero. The calibration name and ID are
independent. A call that passes only a name now omits the ID. Pass
`calibrationId: -1` with the name to send the pair that 0.5.2 sent. The two
suffix methods keep their compiled signatures. A binary compiled against
0.5.2 that omitted a suffix keeps sending the empty string until you
recompile it.

Servers 0.10.0 through 0.13.1 accept each of these five arguments when it
is omitted and leave the matching MP argument unset. Omitted relationship
lists need Server 0.13.1 on both targets. Omitted bounding points need
Server 0.13.1 and exist in the SA 2026.1.0529.7 package only. See
[Optional Inputs](#optional-inputs).

**Vector.** `Vector` requires `X`, `Y` and `Z`. Use `new Vector(x, y, z)`
or an initializer that sets all three. A bare `new Vector()`, a bare
target-typed `new()` and a partial initializer fail to compile. `Vector` no
longer satisfies a `where T : new()` constraint. Change such a factory to
accept a `Func<T>` that builds a complete `Vector`.

**JSON.** Include every coordinate in JSON, including zeros. With the
default .NET 10 `System.Text.Json` settings, reading a `Vector` with a
missing coordinate throws `JsonException`. The check runs when the JSON is
read, so an application compiled against 0.5.2 gets the same exception once
it loads 0.6.0.

**Limits of evidence.** The client's own tests ran without SpatialAnalyzer
and confirmed which fields each call sends. Licensed checks called the
server directly on SA `2024.1.0508.5` and SA `2026.1.0529.7`. On each
target, both suffix operations returned MP code 2 with the suffix left
unset and with `""` supplied. Those checks covered no nonempty suffix and
did not establish identical full names. The picture scale and both
calibration selectors remain unverified on each target. A calibration check
needs Nikon Metrology Laser Radar hardware. Pass `scaleImagePercent: 100`,
or the calibration name and ID your application sent before, when you need
the request that 0.5.2 produced.

### Optional Inputs

Server **0.13.1** lets you omit some lists that Server 0.13.0 and earlier
compatible servers require. The .NET 0.5.2 and 0.6.0, Python 0.5.2 and
0.5.3 and JavaScript/TypeScript 0.6.0 signatures allow these omissions.
JavaScript/TypeScript 0.5.3 requires every input in this table.

| MP Command | Input You Can Omit | Servers That Accept the Omission | What to Supply |
| --- | --- | --- | --- |
| Make New SA Report | The template in `MakeNewSaReportAsync`, `make_new_sa_report` or `makeNewSaReport` | 0.10.0 through 0.13.1 on both targets | The report name. |
| Set Relationship Associated Data | Up to three of the four lists of individual points, point groups, point clouds and objects | 0.13.1 on both targets | The relationship name and at least one nonempty list. |
| Extract Geometry From Point Clouds (SA 2026 only) | The bounding points | 0.13.1 | The relationship and cloud names, geometry type and a nonempty list of seed points. Omit the bounding points to extract without a boundary. |

To omit one of these inputs, leave out its argument, pass `null` in .NET
0.5.2 or 0.6.0 or pass `None` in Python 0.5.2 or 0.5.3. In
JavaScript/TypeScript 0.6.0, leave out the property or pass `undefined`.
Passing `null` there raises a local `TypeError` and sends nothing. An empty
collection sends an explicit empty list. The server rejects it even when
**Ignore Empty Arguments?** is enabled for a relationship update. A
relationship update with no lists fails before dispatch. Direct gRPC
callers leave the list unset, as the
[input migration guide](https://github.com/spatialanalyzer/briosa/blob/v0.13.1/docs/development/argument-defaults-migration.md#relationship-lists)
describes. Briosa skips the SDK setter for each omitted list. See
[Known Limits in Server 0.13.1](#known-limits-in-server-0131) for what
remains unconfirmed about existing associations.

With Server 0.13.0 or an earlier compatible server, keep supplying all four
relationship lists and the SA 2026 bounding points from every client.

In JavaScript/TypeScript 0.6.0, the optional properties on both targets are
`saReportTemplate` in `makeNewSaReport` and `individualPoints`,
`pointGroups`, `pointClouds` and `objects` in
`setRelationshipAssociatedData`. The SA 2026.1.0529.7 package also makes
`boundingPoints` optional in `extractGeometryFromPointClouds`. The SA
2024.1.0508.5 package has no such operation. For example,
`makeNewSaReport(client, { newSaReportName })` requests a report without a
template. Calls that supply every input keep sending the same values.
TypeScript code that reads these properties must check for `undefined`.
Widen wrappers and test doubles that implement the public functions to
accept the optional properties.

SpatialAnalyzer can still reject a relationship update that the server
accepts. In licensed checks on a plane-fit relationship on each target,
individual points, point groups and point clouds each succeeded alone with
MP code 2. Objects alone, point groups with objects and all four lists
together returned MP code 3. On SA 2024.1.0508.5, three lists sent without
the individual points or without the point groups also returned MP code 3.
Those two cases did not run on SA 2026.1.0529.7. These checks ran at the
worker level and predate the 0.6.0 clients.

Python 0.5.2 and 0.5.3 also leave the following inputs unset if you omit them
or pass `None`. To keep the 0.5.1 behavior, pass the old values explicitly.

| Python Method | Argument | Former Value |
| --- | --- | --- |
| `client.construction_operations.construct_point_groups_from_vector_groups` | `optional_group_name_suffix` | `""` |
| `client.construction_operations.construct_points_at_intersection_of_principal_object_axes_and_surfaces` | `point_suffix` | `""` |
| `client.construction_operations.create_picture_callout` | `scale_image_percent` | `100` |
| `client.instrument_operations.lr_apdis_activate_mcm_calibration` | `calibration_name`, `calibration_id` | `""`, `-1` respectively |

.NET 0.6.0 leaves the same five inputs unset when you omit them or pass
`null`. .NET 0.5.2 sent the former values. See
[Breaking Changes in .NET 0.6.0](#breaking-changes-in-net-060). Servers
0.10.0 through 0.13.1 accept each of these omissions on both targets.

In licensed checks on each target, both suffix operations returned MP code
2 with the suffix left unset and with `""` supplied.
The effects of omitting the picture scale and calibration selectors still
need verification with SpatialAnalyzer.

### Python Enum Corrections

Python 0.5.0 and 0.5.1 could silently send a different choice on either SA target.
Python 0.5.2 corrected these choices and 0.5.3 keeps the corrections.
Upgrade to 0.5.3 and check the results of earlier calls using these choices
before deciding whether to repeat an operation.

| Python Enum | Affected Choices | Value Sent by 0.5.0 and 0.5.1 |
| --- | --- | --- |
| `ExportVectorNameFormat` | `GROUP_VECTOR`, `VECTOR` | `COLLECTION_GROUP_VECTOR` |
| `ExportTargetNameFormat` | `GROUP_TARGET`, `TARGET` | `COLLECTION_GROUP_TARGET` |
| `ObjectType` and `ItemType` | `SURFACE` in each | `POLY_SURFACE` |
| `AsciiFileFormat` | `TRANSFORMATION_MATRIX_TIMESTAMP` | `FRAME_NAME_TRANSFORMATION_MATRIX_TIMESTAMP` |
| `SystemString` | `TIME` | `DATE_AND_TIME` |

For example, a call with `ObjectType.SURFACE` in 0.5.1 requested
`POLY_SURFACE`. Passing that same argument in 0.5.2 or 0.5.3 requests
`SURFACE`.
Use the enum class declared for the argument. A member of a different enum
now raises `TypeError` before dispatch even when the names match.

### Python Startup and Discovery Diagnostics

Python 0.5.3 changes how the client reports startup, discovery and SDK
application failures on both SA targets. The operations and their inputs
match 0.5.2.

**Early exit of a launched server.** After launching a server, the client
calls `GetServerInfo` and `ListCapabilities`. If the client detects an exit
before accepting both replies, it sets `BriosaStartupError.diagnostic_code`
from the exit code.

| Exit Code | Diagnostic Code |
| --- | --- |
| `2` | `server-configuration-invalid` |
| `3` | `server-endpoint-bind-failed` |
| Any other, or unavailable | `server-process-exited` |

Python 0.5.0 through 0.5.2 report `server-process-exited` for every early
exit they detect. Code that handles that value should handle the two new
codes as well. The diagnostic names the cause only. It carries no setting,
path, port or server error output.

Server 0.13.1 exits with 2 for invalid configuration and with 3 when it
cannot bind its endpoint. Servers 0.10.0 through 0.13.0 use 2 only for
invalid logging or telemetry settings and never use 3, so a busy port
can produce `server-process-exited` with those servers. One cause of exit code
2 on Server 0.13.0 is a single size limit in `BriosaLoggingOptions` that
conflicts with the other limit in the server's own configuration.

**A port held by another program.** Python 0.5.2 checked for an exit only
between discovery attempts. When another program held the chosen port and
never answered, the client could report `startup-timeout` after its own
server had exited. Python 0.5.3 watches the process while waiting and
checks again before accepting the replies. If it detects an exit, it reports
that exit even if a listener answered. If the process keeps running and
nothing answers, the client still reports `startup-timeout` when the startup
budget expires.

**After the first replies.** Exit-code reporting ends once the client
accepts both replies. A transport failure in a later step, such as starting
the SDK, can raise `BriosaTransportError`.

**Executable path pins.** An `executable_path` pin always has the `portable`
scope, even for a file inside a package store. The client checks the
executable before it applies `allowed_scopes`. A pin whose executable is
missing fails with `server-installation-invalid` and no scope guidance. A
valid pin that `allowed_scopes` excludes fails with
`server-installation-incompatible`. The 0.5.3 message explains the scope
requirement, suggests `installation_id` for a store installation and
contains no path. Add `"portable"` to `allowed_scopes` to keep a path pin.
Excluding a scope during automatic discovery produces no diagnostic by
itself.

**Installation protection.** Elevated automatic discovery applies the
protection check to machine installations. A path pin bypasses it. An
`installation_id` pin keeps its store scope and, in elevated discovery, the
check. In 0.5.3, each otherwise valid installation that fails the check gets
`server-installation-unprotected` in the discovery report. If the check
alone excludes every candidate, discovery and startup report that code.
Python 0.5.2 dropped those installations without a diagnostic and reported
`server-distribution-not-found` at startup in that case. If discovery finds no
candidates and detects a missing required file or invalid server metadata,
the selection code is `server-installation-invalid`. A damaged
executable can pass discovery. If Windows refuses to launch it, `start()`
reports `server-process-start-failed`. An empty search with no errors still
reports `server-distribution-not-found`.

**The Installer's own product.** A package store can also hold the Briosa
Installer's own product. Python 0.5.3 recognizes it by its receipt and skips
it. Python 0.5.2 reported it as `server-installation-invalid`. A store that
holds the Installer and no server now reports
`server-distribution-not-found`. A server product whose executable is
missing is still invalid.

**Application state on SDK application errors.** When an SDK lifecycle call
fails with `APPLICATION_NOT_FOUND` or `APPLICATION_AMBIGUOUS`,
`BriosaSpatialAnalyzerError.state` now comes from the failure kind. Its
`application_state` is `NOT_RUNNING` or `AMBIGUOUS` respectively, with
`NONE` ownership and no application generation. The client sets
`state.state_revision` to `0` and `state.diagnostic_code` to `None`, so read
the diagnostic from the exception's own `diagnostic_code`. Python 0.5.2
attached its last known application state when it had one. That state could
still show a running application and a generation that had gone away. Call
`get_spatial_analyzer_state()` for a fresh reading before acting. Of these
two kinds, Servers 0.13.0 and 0.13.1 report only `APPLICATION_NOT_FOUND`
from Connect and Reconnect.

### JavaScript Module Loading

[JavaScript/TypeScript 0.6.0](https://github.com/spatialanalyzer/briosa-js/releases/tag/v0.6.0)
follows 0.5.3 on both targets. **Check your Node.js version before
upgrading.** Install one package per project. Each command saves the exact
version under the alias `briosa`.

| SpatialAnalyzer | npm Package | Install Command |
| --- | --- | --- |
| 2024.1.0508.5 | [@spatialanalyzer/briosa-2024.1.0508.5](https://www.npmjs.com/package/@spatialanalyzer/briosa-2024.1.0508.5/v/0.6.0) | `npm install --save-exact briosa@npm:@spatialanalyzer/briosa-2024.1.0508.5@0.6.0` |
| 2026.1.0529.7 | [@spatialanalyzer/briosa-2026.1.0529.7](https://www.npmjs.com/package/@spatialanalyzer/briosa-2026.1.0529.7/v/0.6.0) | `npm install --save-exact briosa@npm:@spatialanalyzer/briosa-2026.1.0529.7@0.6.0` |

Both packages work with Servers 0.10.0 through 0.13.1 for the matching
target.

**Node.js.** Both 0.6.0 packages declare
`^20.19.0 || ^22.13.0 || >=23.5.0 <27`. That covers 20.19 or later in 20.x,
22.13 or later in 22.x, 23.5 or later in 23.x and 24.x through 26.x. It
leaves out Node.js 21.x, 22.0 through 22.12, 23.0 through 23.4 and 27 or
later, all of which 0.5.3 accepts with its `>=20.19.0` range. In checks
with these packages, Node.js 21.0.0 and 22.0.0 rejected `require('briosa')`
and Node.js 22.12.0 and 23.0.0 loaded it with an experimental warning. On
an excluded version, `npm install` prints an `EBADENGINE` warning and still
installs 0.6.0. With npm's `engine-strict` setting enabled, the install
stops with an `EBADENGINE` error. Stay on 0.5.3 until you can move to a
supported version.

**Module loading.** In 0.6.0, synchronous `require('briosa')`, static
imports and `await import('briosa')` all load the same ES module build.
Existing ES module imports need no change. Clients 0.5.0 through 0.5.3
support ES module imports only. From CommonJS they need
`await import('briosa')` inside an async function, and their
`require('briosa')` fails with `ERR_PACKAGE_PATH_NOT_EXPORTED`. For
TypeScript with those clients, set `module` and `moduleResolution` to
`NodeNext` to preserve the dynamic import.

**TypeScript with 0.6.0.** In a CommonJS file with TypeScript 6.0.3, use
`import briosa = require('briosa')` with `module` set to `NodeNext` or
`CommonJS`. This also works with `verbatimModuleSyntax` enabled. A static
value import in a CommonJS file needs that flag off in those modes. With
TypeScript 5.6.3 and `NodeNext`, keep `await import('briosa')` and add
`with { 'resolution-mode': 'import' }` to type-only imports from CommonJS.
The `@bufbuild/protobuf` 2.13.0 declarations use generic typed arrays.
Upgrade to TypeScript 6.0.3 to check those declarations, or set
`skipLibCheck` to `true` on 5.6.3. In an ES module file,
`import { createBriosaClient } from 'briosa'` works as before.

Versions 0.5.3 and 0.6.0 keep the 16 MiB HTTP/2 receive window introduced
in 0.5.2.
This reduces the risk that a call gets no reply after a large response.
[Issue #450](https://github.com/spatialanalyzer/briosa/issues/450) remains
open. Server 0.13.1 still includes ASP.NET Core 10.0.15 on both targets.
Concurrent responses share the connection window.
If a reply is missing, [check the outcome](/docs/concepts/execution-outcomes)
before taking further action. Never replay the command automatically.

### Package Verification

The client package checks covered both targets without SpatialAnalyzer.

- [NuGet](https://github.com/spatialanalyzer/briosa-dotnet/actions/runs/49400339617) signatures
  verified for both .NET 0.6.0 packages. Clean .NET 10 projects restored
  both packages. The assemblies and package contents matched the published
  revision and the build artifacts after accounting for the registry signature.
- The [npm](https://github.com/spatialanalyzer/briosa-js/actions/runs/49405480644)
  tarballs for JavaScript/TypeScript 0.6.0 matched the publishing artifacts
  byte for byte. Clean installs on Node.js 24.21.0 loaded both packages with
  static and dynamic `import` and CommonJS `require`.
- Each of the four 0.6.0 packages passed 16 scenarios against both the
  Server 0.13.0 and Server 0.13.1 simulators for its target. All four
  rejected Server 0.9.2 before launch. These
  [128 passes and four rejections](https://github.com/spatialanalyzer/briosa/issues/612#issuecomment-7720235501)
  were separate from the Server 0.13.1 release checks.

- [NuGet](https://github.com/spatialanalyzer/briosa-dotnet/releases/tag/v0.5.2) signatures
  verified for both .NET 0.5.2 packages. Separate .NET 10 projects restored
  the packages and checked the assembly, target, version, source revision and selected
  method parameters.
- [PyPI](https://github.com/spatialanalyzer/briosa-py/releases/tag/v0.5.2) wheel and
  source distribution hashes for Python 0.5.2 matched the publishing
  artifacts. Both wheels
  installed in separate Python 3.12 environments and passed `pip check`.
  Enum checks covered 427 values on SA 2024 and 432 on SA 2026, including
  the eight corrections on each.
- The Python 0.5.3 wheel and source distribution hashes on PyPI matched the
  publishing artifacts for
  [SA 2024](https://pypi.org/project/briosa-2024-1-0508-5/0.5.3/) and
  [SA 2026](https://pypi.org/project/briosa-2026-1-0529-7/0.5.3/). Both
  wheels installed from PyPI in separate Python 3.12 environments and
  passed `pip check`. Enum
  checks covered the same 427 and 432 values, including the eight
  corrections on each. Before publication, each wheel passed 15 scenarios
  against the published Server 0.10.0 client conformance package with a
  simulated SDK and rejected Server 0.9.2 before launch. With a pre-release
  Server 0.13.1 build on each target, the client reported
  `server-endpoint-bind-failed`
  while another program held the port without answering. The Server 0.13.1
  release checks did not include Python 0.5.3. In separate checks, each
  published wheel passed all 16 scenarios against both the Server 0.13.0
  and Server 0.13.1 simulators for its target.
- [npm](https://github.com/spatialanalyzer/briosa-js/releases/tag/v0.5.3) tarballs
  for JavaScript/TypeScript 0.5.3
  matched the publishing artifacts byte for byte. Clean installs with
  `--engine-strict` on Node.js 22.12.0 and 24.0.0 loaded both packages
  via ES modules and CommonJS dynamic import without starting a server.

The [Server 0.13.0 release checks](#server-0130) predate these updates.
At that time, the latest packages were
[.NET 0.5.1](https://github.com/spatialanalyzer/briosa-dotnet/releases/tag/v0.5.1)
([SA 2024](https://www.nuget.org/packages/Briosa.2024.1.0508.5/0.5.1),
[SA 2026](https://www.nuget.org/packages/Briosa.2026.1.0529.7/0.5.1)),
[Python 0.5.1](https://github.com/spatialanalyzer/briosa-py/releases/tag/v0.5.1)
([SA 2024](https://pypi.org/project/briosa-2024-1-0508-5/0.5.1/),
[SA 2026](https://pypi.org/project/briosa-2026-1-0529-7/0.5.1/)),
[JavaScript/TypeScript 0.5.2](https://github.com/spatialanalyzer/briosa-js/releases/tag/v0.5.2)
([SA 2024](https://www.npmjs.com/package/@spatialanalyzer/briosa-2024.1.0508.5/v/0.5.2),
[SA 2026](https://www.npmjs.com/package/@spatialanalyzer/briosa-2026.1.0529.7/v/0.5.2))
and [Installer 0.4.1](https://github.com/spatialanalyzer/briosa-installer/releases/tag/v0.4.1)
with .NET 10.0.15. The [0.4.1 setup](https://github.com/spatialanalyzer/briosa-installer/releases/download/v0.4.1/briosa-installer-0.4.1-win-x64-setup.exe)
and its [matching checksum](https://github.com/spatialanalyzer/briosa-installer/releases/download/v0.4.1/briosa-installer-0.4.1-win-x64-setup.exe.sha256)
remain available.

## Server 0.13.0

Server [0.13.0](https://github.com/spatialanalyzer/briosa/releases/tag/v0.13.0),
released on December 8, 2026 from commit
[`68c98963`](https://github.com/spatialanalyzer/briosa/commit/68c989637d67d1380ccfd9dfb9f2f20db96216d6)
for both exact SpatialAnalyzer targets (`2024.1.0508.5` and `2026.1.0529.7`),
adds `Briosa.Cli.exe` and its local Model Context Protocol (MCP) server to the
SA `2024.1.0508.5` Windows x64 package, makes caller-cancellation reporting
consistent on CLI and MCP lifecycle commands, declares long-path awareness on
the five Briosa executables, and builds protocol descriptors at start-up in
`Briosa.Server.exe` and `Briosa.Cli.exe mcp`. Choose the Windows x64 server
package that matches your installed SpatialAnalyzer release.

Server 0.13.0 works unchanged with the published **0.5.0** and **0.5.1**
clients for .NET, JavaScript/TypeScript, and Python, and with
**JavaScript/TypeScript client 0.5.2** (recommended at the time),
for the matching exact target. No new client release and no new Briosa
Installer release accompany Server 0.13.0. Clients 0.4.0 and earlier do not
work with Server 0.13.0 (published 0.4.0 clients reject it before launch); keep
[Server 0.9.2](https://github.com/spatialanalyzer/briosa/releases/tag/v0.9.2)
installed for applications using client 0.4.0.

- **`Briosa.Cli.exe` and local MCP server in the SA `2024.1.0508.5` package.**
  Server 0.13.0 is the first release whose SA `2024.1.0508.5` Windows x64
  package ships `Briosa.Cli.exe` beside `Briosa.Server.exe` on the bundled .NET
  `10.0.15` runtime ([briosa#498](https://github.com/spatialanalyzer/briosa/issues/498),
  CLI parity scope of [briosa#447](https://github.com/spatialanalyzer/briosa/issues/447)),
  providing the JSON CLI, the local stdio MCP server with six read-only tools
  by default (8 with `--allow application-lifecycle`, 11 with `--allow
  sdk-lifecycle`, and 13 with both grants), and per-request gRPC timings in
  `data.grpc_requests`. Compared with SA `2026.1.0529.7` (1,018 registered
  operations: 184 `read_only`, 17 `read_only_restricted`, 645 `mutating`, 172
  `excluded`), SA `2024.1.0508.5` registers 987 operations (180 `read_only`, 17
  `read_only_restricted`, 630 `mutating`, 160 `excluded`) and omits `Enhanced
  Cloud`. **Validation notice:** on SA `2024.1.0508.5`, `Briosa.Cli.exe`, its
  MCP server, and all lifecycle commands have been tested against fake servers
  and packaged fake workers/applications only; no licensed run on SA
  `2024.1.0508.5` has been made
  ([briosa#534](https://github.com/spatialanalyzer/briosa/issues/534)), and
  licensed checks on SA `2026.1.0529.7` do not carry over. See
  [Briosa CLI and MCP Server](/docs/deployment/cli-and-mcp),
  [Lifecycle Control for Agents](/docs/deployment/agent-lifecycle-control), and
  the SA `2024.1.0508.5` target guides
  ([CLI guide](https://github.com/spatialanalyzer/briosa/blob/v0.13.0/targets/2024.1.0508.5/docs/operations/briosa-cli.md),
  [MCP server guide](https://github.com/spatialanalyzer/briosa/blob/v0.13.0/targets/2024.1.0508.5/docs/operations/briosa-mcp.md),
  [Windows package guide](https://github.com/spatialanalyzer/briosa/blob/v0.13.0/targets/2024.1.0508.5/docs/operations/windows-package.md#briosa-cli-and-mcp-server)).
- **Consistent caller cancellation on CLI and MCP lifecycle commands (both
  targets).** `Briosa.Cli.exe` reports caller cancellation consistently across
  SDK and application lifecycle commands
  ([briosa#523](https://github.com/spatialanalyzer/briosa/issues/523)): after
  transport hand-off on a bare gRPC status (no typed lifecycle error and no
  malformed error trailer), it reports `lifecycle_outcome_unknown` (CLI exit `16`)
  with `failure.diagnostic_code` `"transport-cancelled"` unless the CLI blocked
  a resend, in which case it reports `"request-resend-blocked"`, while keeping
  the client-observed gRPC status in `transport.status` and
  `data.grpc_requests`. Caller cancellation during a lifecycle state read
  before any change is sent (including `lifecycle status` /
  `briosa_lifecycle_status`; Launch and Close perform no prerequisite state
  read before sending) reports `rejected_locally` (CLI exit `3`, source `cli`,
  `client-cancelled-before-send`). If an MCP host cancels either tool call, it
  receives no tool response. The MCP server writes the outcome and diagnostic
  code to standard error. How a cancelled command is reported follows
  the version of `Briosa.Cli.exe` in use, not the version of the server it
  connects to.
- **Long-path awareness on the five Briosa executables (both targets).**
  `Briosa.Server.exe`, `Briosa.Worker.exe`, `Briosa.Cli.exe`,
  `Briosa.ControlCenter.exe`, and `desktop/Briosa.ControlCenter.App.exe`
  declare `longPathAware=true` in their application manifests
  ([briosa#519](https://github.com/spatialanalyzer/briosa/issues/519)); both
  packaged copies of Microsoft's bundled `createdump.exe` do not. Where Windows
  long paths are enabled (`LongPathsEnabled` set to `1`), this resolves the
  Server 0.12.0 issue where the .NET host wrote extra error lines naming the
  package directory to standard error when `Briosa.Cli.deps.json` reached 260
  characters. Keep the extracted package directory path at **175 characters or
  fewer**; deeper directories remain unsupported.
- **Protocol descriptors built at start-up (both targets).**
  `Briosa.Server.exe` and `Briosa.Cli.exe mcp` build all 25 generated
  `Briosa.Protocol` file descriptors on one thread before serving, preventing a
  concurrent first-request static cache race in `Google.Protobuf` `3.36.2`
  ([briosa#537](https://github.com/spatialanalyzer/briosa/issues/537),
  [protocolbuffers/protobuf#29696](https://github.com/protocolbuffers/protobuf/issues/29696);
  seen in CI tests [briosa#533](https://github.com/spatialanalyzer/briosa/issues/533),
  never observed in a running server). One-shot CLI commands and
  `Briosa.Server.exe diagnostics` keep building descriptors on demand and are
  unaffected. A descriptor build error fails closed before creating the web
  host (`Briosa.Server.exe`, naming the failing type) or opening standard input
  (`Briosa.Cli.exe mcp`, writing `briosa-cli mcp: internal_error
  (mcp-server-failed)` to standard error and exiting `1`). In unsigned
  before-and-after measurements on one Windows machine (SA `2026.1.0529.7`
  only, 15 alternating fresh-process runs per build), median start-up rose from
  **1,018 ms to 2,033 ms** (~1.0 s added) for `Briosa.Server.exe` (Desktop off,
  console logging off, to loopback listener) and from **223 ms to 1,140 ms**
  (~0.9 s added, moving work from the first catalog tool call to start-up) for
  `Briosa.Cli.exe mcp` (to `initialize` response). Separate signed `0.13.0`
  package acceptance checks on the same machine (five alternating fresh-process
  samples per target, measured with different boundaries and not subtracted
  from the unsigned run) recorded absolute medians of **2,046 ms** (server) and
  **1,138 ms** (`mcp`) on SA `2026.1.0529.7`, and **2,047 ms** (server) and
  **1,106 ms** (`mcp`) on SA `2024.1.0508.5`. Default startup timeouts in
  `0.5.x` clients (`120 s`) and Control Center (`20 s`) need no change, but
  review custom launch scripts or MCP hosts with short start-up timeouts around
  1 to 2 seconds.
- **Protocol, packaging, and upgrading.** Public `.proto` files and
  `descriptor/briosa.protoset` are byte-identical to Server 0.12.0 on both
  targets (`087741893e8b309d28f48f54d84d800edc77ae1b02c9a9cdaee7cd7649a0ea6e`
  for `2026.1.0529.7`;
  `954e17bf5d9f608b8d9ec70c11c4af73cecb615becbae923ed88838a8f0512a5` for
  `2024.1.0508.5`), so Server 0.13.0 uses the earlier
  [Server 0.12.0 gRPC API reference](#documentation-versions) unchanged. Bindings generated
  for Server 0.10.2, 0.11.0, or 0.12.0 continue to work with Server 0.13.0, and
  bindings for 0.10.0 or 0.10.1 remain compatible; keep a gRPC receive limit of
  at least 4 MiB. Both targets now share the same Windows package layout on
  bundled .NET `10.0.15`, with 875 entries in `files.sha256` (876 files total),
  16 signed first-party executables and DLLs (publisher **David Lucas**), and
  26 third-party notice components in `licenses/index.json` (SA `2024.1.0508.5`
  adds 9 files: `Briosa.Cli.exe`, `Briosa.Cli.dll`, `Briosa.Cli.deps.json`,
  `Briosa.Cli.runtimeconfig.json`, `ModelContextProtocol.Core.dll` `2.4.0`,
  `Microsoft.Extensions.AI.Abstractions.dll` `10.11.0`, and three notice texts).
  [Briosa Installer 0.4.1](https://github.com/spatialanalyzer/briosa-installer/releases/tag/v0.4.1)
  can install Server 0.13.0 side by side from the signed public
  catalog on [briosa.dev/downloads](https://briosa.dev/downloads).
  For manual installation, download the Windows x64 server ZIP from the
  [Server 0.13.0 release assets](https://github.com/spatialanalyzer/briosa/releases/tag/v0.13.0)
  and verify its SHA-256 checksum. On a fresh start, a `0.5.x` client with
  automatic selection picks Server 0.13.0 when it is the newest eligible
  installed server for its target; update any pinned server version, executable
  path, `Briosa:Worker:ExecutablePath` override, or AI host path to
  `Briosa.Cli.exe`, and use Control Center 0.13.0 with Server 0.13.0.

### Known Issues in Server 0.13.0

- **CLI and MCP server on SA `2024.1.0508.5` have not been run against a
  licensed SpatialAnalyzer installation**
  ([briosa#534](https://github.com/spatialanalyzer/briosa/issues/534)): All SA
  `2024.1.0508.5` CLI and MCP validation so far uses fakes only. Both licensed
  lifecycle runs
  ([SA `2024.1.0508.5` procedure](https://github.com/spatialanalyzer/briosa/blob/v0.13.0/targets/2024.1.0508.5/docs/testing/licensed-cli-lifecycle.md))
  await separate authorization.
- **Lifecycle generations restart with the server**
  ([briosa#524](https://github.com/spatialanalyzer/briosa/issues/524)): SDK and
  application generation numbers (and `state_revision`) start over when
  `Briosa.Server.exe` restarts, so a generation number saved before a restart
  can match a different worker or server-launched SpatialAnalyzer afterwards.
  Discard saved generations if the server restarts or continuity is uncertain,
  and run `Briosa.Cli.exe lifecycle status` (or reattach an invalid MCP session
  and call `briosa_lifecycle_status`) before choosing a change.
- **No server-level hold after a SpatialAnalyzer dialog blocks an operation**
  ([briosa#494](https://github.com/spatialanalyzer/briosa/issues/494)): Still
  open. After a watchdog timeout with an open SpatialAnalyzer dialog
  (`sa-modal-dialog-open`), a later fault or Stop can still leave the server
  accepting Start and Connect. Inspect the station and dismiss any open dialog
  before starting a replacement worker or continuing.
- **A call can occasionally receive no reply after a large response**
  ([briosa#450](https://github.com/spatialanalyzer/briosa/issues/450)): Still
  open on ASP.NET Core `10.0.15`. JavaScript/TypeScript client
  [0.5.2](https://github.com/spatialanalyzer/briosa-js/releases/tag/v0.5.2)
  introduced a larger receive window, retained in [0.5.3](#javascript-module-loading).
  `Briosa.Cli.exe` mitigates this with a larger HTTP/2 stream receive window
  and by invalidating an MCP session after an abandoned call; follow the
  existing do-not-replay guidance whenever a call ends without a reply. See
  [Known Issue](#known-issue-a-javascript-call-can-occasionally-receive-no-reply).
- **`ListCapabilities` ignores `briosa-caller-restriction`**
  ([briosa#463](https://github.com/spatialanalyzer/briosa/issues/463)): Still
  open. `DiscoveryService/ListCapabilities` reports admission under the
  server's own configuration only, so an operation listed as admitted can still
  be denied at call time when a call carries a caller restriction header.

### Validation of Server 0.13.0

The release workflow
([run 47940315253](https://github.com/spatialanalyzer/briosa/actions/runs/47940315253),
from commit `68c989637d67d1380ccfd9dfb9f2f20db96216d6`, with all 30 jobs
succeeding on attempt 1 and no job rerun) passed both targets' validation
(locked restore, protocol comparison with `v0.12.0`, build, and portable tests,
including 145 portable CLI/MCP lifecycle cancellation and timing cases per
target) and built each Windows, protocol, and client conformance archive twice
per target with matching hashes, comparing `descriptor/briosa.protoset` with
the protocol artifact, checking license notices (26 third-party components, 17
unique texts, and 829 payload associations on both targets), and running
packaged client scenarios with a fake worker plus packaged CLI and MCP
scenarios (`Test-CliScenarios.ps1`) on both targets. All 20 client
compatibility gate cases across both targets passed: 14 compatible cases
(published 0.5.0 and 0.5.1 clients for .NET, JavaScript/TypeScript, and Python,
plus JavaScript/TypeScript 0.5.2, including `large-result`) and 6 cases where
published 0.4.0 clients rejected the server before launch. In each final
Windows server ZIP, 16 first-party executables and DLLs (including
`Briosa.Cli.exe` and `Briosa.Cli.dll` in both targets) carry valid, timestamped
Authenticode signatures from publisher **David Lucas**; `files.sha256` verifies
875 files (876 total) per target, and the remaining 859 files matched the same
run's unsigned server ZIP by inventory and SHA-256.

Before publication, the signed draft packages passed every portable acceptance
check on their first attempt on both targets on Windows with signed Installer
0.4.1 in an isolated package store, without SpatialAnalyzer. For each target,
0.13.0 installed beside 0.12.0 and 0.9.2, all three verified, tampering was
detected (exit `6`) and repair restored the exact payload digest, and removing
0.13.0 left 0.12.0 and 0.9.2 unchanged. On each target, 10 of 10 published
client checks passed with all three versions installed and 10 of 10 passed after
0.13.0 was removed: the seven `0.5.x` clients selected 0.13.0 automatically,
accepted an explicit choice of 0.12.0, rejected the other target, and selected
0.12.0 after 0.13.0 was removed, while the three `0.4.0` clients selected 0.9.2
and rejected 0.12.0 and 0.13.0. Each signed 0.13.0 server reported version
`0.13.0` through `GetServerInfo` and non-empty `mp_step` on every capability
(797 by default and 1,018 with `include_denied` for `2026.1.0529.7`; 778 and
987 for `2024.1.0508.5`), passed match and mismatch fake runtime-identity
checks, passed `Test-CliScenarios.ps1` (36 passed checks, 0 skips, 10 of 10
packaged tests per target, observing lifecycle exit codes `13` and `14`; exit
codes `15` and `16` and lifecycle cancellation remain unit-test coverage),
passed the 260-character `Briosa.Cli.deps.json` check with `LongPathsEnabled`
set to `1` (long-path starts of `Briosa.Worker.exe` and Control Center were not
exercised; embedded manifests of all five Briosa executables were verified to
set `longPathAware=true` and both copies of `createdump.exe` did not). Across
both targets, three signed CLI/server pairs passed with a fake worker. CLI
0.13.0 worked with Server 0.12.0 on both SA 2024.1.0508.5 and SA 2026.1.0529.7.
CLI 0.12.0 also worked with Server 0.13.0 on SA 2026.1.0529.7. Separate
five-sample runs recorded the signed start-up medians for each target (`2,046
ms` server and `1,138 ms` `mcp` on SA `2026.1.0529.7`; `2,047 ms` server and
`1,106 ms` `mcp` on SA `2024.1.0508.5`). The Installer and
Control Center windows and real per-user registry (`HKCU`) registration were
not exercised.

**Licensed SpatialAnalyzer limits:** No licensed SpatialAnalyzer check has been
run against the signed Server `0.13.0` packages on either target. The December
4, 2026 single-station licensed CLI smoke and lifecycle checks on SA
`2026.1.0529.7` ran against signed Server `0.12.0`, not `0.13.0` (see
[Validation of Server 0.12.0](#validation-of-server-0120) and the
[December 4, 2026 record](https://github.com/spatialanalyzer/briosa/blob/v0.13.0/targets/2026.1.0529.7/docs/testing/evidence/cli-lifecycle-licensed-2026-12-04.md)).
On SA `2024.1.0508.5`, no licensed CLI or MCP lifecycle check has been run
([briosa#534](https://github.com/spatialanalyzer/briosa/issues/534)), and SA
`2026.1.0529.7` licensed observations do not carry over. The connected-SA
readiness probe remains **Provisional** on both targets, the release workflow
runs without licensed SpatialAnalyzer, and no licensed client-library run is
claimed.

## Server 0.12.0

Server [0.12.0](https://github.com/spatialanalyzer/briosa/releases/tag/v0.12.0),
released on December 4, 2026 from commit
[`4e443bec`](https://github.com/spatialanalyzer/briosa/commit/4e443becb0a5db2d510d198d5b6a902e76a6699a)
for both exact SpatialAnalyzer targets (`2024.1.0508.5` and `2026.1.0529.7`),
adds automatic runtime verification of the connected SpatialAnalyzer version on
both targets and adds lifecycle commands to `Briosa.Cli.exe` in the SA
`2026.1.0529.7` Windows x64 package. Choose the Windows x64 server package that
matches your installed SpatialAnalyzer release.

Server 0.12.0 works unchanged with the published **0.5.0** and **0.5.1**
clients for .NET, JavaScript/TypeScript, and Python, and with
**JavaScript/TypeScript client 0.5.2** (recommended at the time),
for the matching exact target. No new client release accompanies Server 0.12.0.
Clients 0.4.0 and earlier do not work with Server 0.12.0 (published 0.4.0
clients reject it before launch); keep
[Server 0.9.2](https://github.com/spatialanalyzer/briosa/releases/tag/v0.9.2)
installed for applications using client 0.4.0.

- **Automatic reading of the connected SpatialAnalyzer version (SA
  `2026.1.0529.7` and `2024.1.0508.5`).** After establishing that the activated
  Software Development Kit (SDK) version matches the target, the readiness probe
  during `ConnectToSpatialAnalyzer` runs `Make a System String` with `SA
  Version` (and no format string), parses the four-part release, and discards
  the raw text inside the worker without logging or publishing it
  ([briosa#476](https://github.com/spatialanalyzer/briosa/issues/476)). If the
  reading matches, you can leave the connected SpatialAnalyzer fields in Control
  Center **Connection setup** empty (and when the activated SDK version is also
  read at run time, Control Center reaches **Ready for commands** with both
  groups empty once the remaining readiness checks pass, including application
  of any configured interaction mode; if the server cannot read the activated
  SDK version and that fallback is left empty, Connect returns
  `runtime-identity-not-ready` even on a matching installation). `GetServerInfo` then reports
  `RUNTIME_IDENTITY_EVIDENCE_SOURCE_RUNTIME_VERIFICATION` and
  `CONNECTED_SPATIAL_ANALYZER_VERSION_STATE_VERIFIED_MATCH`. This reading stays
  **Provisional** on both targets until the vendor confirms the text format and
  its meaning.
- **Stricter mismatch refusal and recovery (behavior change from Server 0.11.0
  and earlier).** Runtime evidence takes precedence over any saved value. An
  environment that previously relied on a target-version saved attestation while
  a different SpatialAnalyzer release owned SDK communication is now refused:
  `ConnectToSpatialAnalyzer` returns `FAILED_PRECONDITION` (`IDENTITY_MISMATCH`)
  with diagnostic `runtime-identity-not-ready` and guidance
  `CORRECT_ENVIRONMENT`, the SDK stays attached, and an otherwise permitted MP
  call returns `UNAVAILABLE` before execution. **Recovery:** stop the SDK, make sure the
  matching SpatialAnalyzer release is the first eligible instance to open so it
  owns SDK communication, then start the SDK and connect again (the server can
  stay running).
- **Fallback when version text is unrecognized.** If the readiness probe
  completes with MP code `2` and retrieves text it cannot recognize, the server
  logs warning event `1204` (`ConnectedSaVersionUnrecognized`), discards the raw
  text inside the worker, and admits MP work only when a matching saved
  connected SpatialAnalyzer version and non-sensitive evidence reference are
  configured. **Recovery:** independently verify which running SpatialAnalyzer
  instance owns SDK communication; if it matches the target, stop the server,
  save the version and reference in Control Center **Connection setup** (or
  server configuration), restart the server, then start the SDK and connect. A
  probe failure or timeout closes admission and faults that SDK generation;
  saved version evidence cannot recover it. See
  [Windows Control Center](/docs/deployment/control-center#set-up-version-evidence),
  [Diagnostics and Recovery](/docs/deployment/diagnostics), and the target
  guides in the Briosa repository for SA `2026.1.0529.7`
  ([Control Center](https://github.com/spatialanalyzer/briosa/blob/v0.12.0/targets/2026.1.0529.7/docs/operations/control-center.md),
  [Windows package](https://github.com/spatialanalyzer/briosa/blob/v0.12.0/targets/2026.1.0529.7/docs/operations/windows-package.md),
  [Health and discovery](https://github.com/spatialanalyzer/briosa/blob/v0.12.0/targets/2026.1.0529.7/docs/operations/health-and-discovery.md))
  and SA `2024.1.0508.5`
  ([Control Center](https://github.com/spatialanalyzer/briosa/blob/v0.12.0/targets/2024.1.0508.5/docs/operations/control-center.md),
  [Windows package](https://github.com/spatialanalyzer/briosa/blob/v0.12.0/targets/2024.1.0508.5/docs/operations/windows-package.md),
  [Health and discovery](https://github.com/spatialanalyzer/briosa/blob/v0.12.0/targets/2024.1.0508.5/docs/operations/health-and-discovery.md)).
- **Lifecycle commands in `Briosa.Cli.exe` and the MCP server (SA
  `2026.1.0529.7` only).** `Briosa.Cli.exe` in the SA `2026.1.0529.7` package
  adds read-only lifecycle status by default (`lifecycle status` and a sixth
  default MCP tool, `briosa_lifecycle_status`, working with Server 0.10.0 or
  later) plus opt-in SDK and owned-application lifecycle controls gated behind
  `--allow sdk-lifecycle` and `--allow application-lifecycle` (working with
  Server 0.10.2 or later; the CLI still never starts or stops
  `Briosa.Server.exe`). **Validation status:** at release, the CLI lifecycle
  commands and their corresponding MCP tools had been tested only in portable
  tests (an in-process fake server and, for selected scenarios, the packaged
  Briosa server with a fake worker and a fake SpatialAnalyzer application); a
  December 4, 2026 single-station licensed SA `2026.1.0529.7` check
  subsequently passed `lifecycle status`, Start, Connect, Stop, and one
  read-only query through the CLI and MCP (against an already-open
  SpatialAnalyzer) and Launch and Close through the CLI, while Reconnect,
  Recover, Launch and Close over MCP, and failure/non-success cases remain
  covered only by portable tests (see the
  [December 4, 2026 record](https://github.com/spatialanalyzer/briosa/blob/main/targets/2026.1.0529.7/docs/testing/evidence/cli-lifecycle-licensed-2026-12-04.md)).
  The SA `2024.1.0508.5` package still does not include `Briosa.Cli.exe`
  ([briosa#447](https://github.com/spatialanalyzer/briosa/issues/447),
  [briosa#498](https://github.com/spatialanalyzer/briosa/issues/498)). See
  [Briosa CLI and MCP Server](/docs/deployment/cli-and-mcp),
  [Lifecycle Control for Agents](/docs/deployment/agent-lifecycle-control), the
  [CLI guide](https://github.com/spatialanalyzer/briosa/blob/v0.12.0/targets/2026.1.0529.7/docs/operations/briosa-cli.md),
  and the
  [MCP server guide](https://github.com/spatialanalyzer/briosa/blob/v0.12.0/targets/2026.1.0529.7/docs/operations/briosa-mcp.md).
- **Protocol, packaging, and upgrading.** All protobuf messages, fields, enums,
  and RPCs are unchanged from Servers 0.10.2 and 0.11.0; only two comment blocks
  in each target's `discovery.proto` changed, which updates the SHA-256 checksum
  of `descriptor/briosa.protoset` in both the server ZIP and protocol ZIP
  (`087741893e8b309d28f48f54d84d800edc77ae1b02c9a9cdaee7cd7649a0ea6e` for
  `2026.1.0529.7`;
  `954e17bf5d9f608b8d9ec70c11c4af73cecb615becbae923ed88838a8f0512a5` for
  `2024.1.0508.5`). Bindings generated for Server 0.10.2 or 0.11.0 continue to
  work with Server 0.12.0, and bindings for 0.10.0 or 0.10.1 remain compatible;
  keep a gRPC receive limit of at least 4 MiB.
  [Briosa Installer 0.4.1](https://github.com/spatialanalyzer/briosa-installer/releases/tag/v0.4.1)
  installs Server 0.12.0 side by side once it is published in the signed release
  catalog; until then, download the Windows x64 server ZIP directly from the
  [Server 0.12.0 release assets](https://github.com/spatialanalyzer/briosa/releases/tag/v0.12.0)
  and verify its SHA-256 checksum. On a fresh start, a 0.5.x client with
  automatic selection picks Server 0.12.0 when it is the newest eligible
  installed server for its target; update any pinned server version, executable
  path, or `Briosa:Worker:ExecutablePath` override (a 0.11.0 worker cannot
  handshake with a 0.12.0 server, or vice versa). Use Control Center 0.12.0 with
  Server 0.12.0. On SA `2026.1.0529.7`, update exact AI host paths to
  `Briosa.Cli.exe` from `0.11.0` to `0.12.0` to use the new CLI; scripts or
  monitors matching exact discovery or CLI output should note the runtime-verified
  connected-SA identity values, the updated `compatibility.revision` field value
  (`3`), the sixth default MCP tool (`briosa_lifecycle_status`), and the added
  CLI lifecycle help lines. Package layout, bundled .NET `10.0.15` runtime, and
  third-party notices are unchanged from Server 0.11.0.

### Known Issues in Server 0.12.0

- **No server-level hold after a SpatialAnalyzer dialog blocks an operation**
  ([briosa#494](https://github.com/spatialanalyzer/briosa/issues/494)): After a
  watchdog timeout with an open SpatialAnalyzer dialog (`sa-modal-dialog-open`),
  a later fault or Stop can still leave the server accepting Start and Connect.
  With the new CLI lifecycle commands, an agent could act on that state while
  the dialog still blocks SpatialAnalyzer. Inspect the station and dismiss any
  open dialog before starting a replacement worker or continuing.
- **A call can occasionally receive no reply after a large response**
  ([briosa#450](https://github.com/spatialanalyzer/briosa/issues/450)): Still
  open on ASP.NET Core `10.0.15`. JavaScript/TypeScript client
  [0.5.2](https://github.com/spatialanalyzer/briosa-js/releases/tag/v0.5.2)
  introduced a larger receive window, retained in [0.5.3](#javascript-module-loading).
  `Briosa.Cli.exe` mitigates this with a larger HTTP/2 stream receive window and
  by invalidating an MCP session after an abandoned call; follow the existing
  do-not-replay guidance whenever a call ends without a reply. See
  [Known Issue](#known-issue-a-javascript-call-can-occasionally-receive-no-reply).
- **`ListCapabilities` ignores `briosa-caller-restriction`**
  ([briosa#463](https://github.com/spatialanalyzer/briosa/issues/463)): Still
  open. `DiscoveryService/ListCapabilities` reports admission under the
  server's own configuration only, so an operation listed as admitted can still
  be denied at call time when a call carries a caller restriction header.
- **`Briosa.Cli.exe` prints extra error lines in a very deep folder**
  ([briosa#519](https://github.com/spatialanalyzer/briosa/issues/519)): With
  `Briosa.Cli.deps.json` at a 260-character path, the .NET host wrote two extra
  error lines naming the full path to standard error before the CLI's own line
  (JSON output and exit code were correct). Extract to a short path or install
  with Briosa Installer.

### Validation of Server 0.12.0

The release workflow
([run 47269723151](https://github.com/spatialanalyzer/briosa/actions/runs/47269723151),
from commit `4e443becb0a5db2d510d198d5b6a902e76a6699a`, with no job rerun)
passed both targets' validation (locked restore, protocol comparison with
`v0.11.0`, build, and portable tests) and built each Windows, protocol, and
client conformance archive twice per target with matching hashes, comparing
`descriptor/briosa.protoset` with the protocol artifact, checking license
notices (24 third-party components for `2024.1.0508.5`, 26 for `2026.1.0529.7`),
and running packaged client scenarios with a fake worker (plus packaged CLI and
MCP scenarios for `2026.1.0529.7`). All 20 client compatibility gate cases
across both targets passed: 14 compatible cases (published 0.5.0 and 0.5.1
clients for .NET, JavaScript/TypeScript, and Python, plus JavaScript/TypeScript
0.5.2) and 6 cases where published 0.4.0 clients rejected the server before
launch. In the final server ZIPs, 14 first-party executables and DLLs for
`2024.1.0508.5` and 16 for `2026.1.0529.7` (including `Briosa.Cli.exe` and
`Briosa.Cli.dll`) carry valid, timestamped Authenticode signatures;
`files.sha256` verifies 866 files for `2024.1.0508.5` and 875 for
`2026.1.0529.7`, and the remaining 852 and 859 files matched the same run's
unsigned server ZIP by inventory and SHA-256.

Before publication, the signed draft packages were checked on Windows on both
targets with the signed Installer 0.4.1 command line in an isolated package
store, without SpatialAnalyzer. For each target, 0.12.0 installed beside 0.11.0
and 0.9.2, all three verified, repair restored a deliberately altered file in
0.12.0, and removing 0.12.0 left 0.11.0 and 0.9.2 unchanged. With all three
installed, the published 0.5.0 and 0.5.1 clients and JavaScript/TypeScript
0.5.2 selected 0.12.0 automatically, accepted an explicit choice of 0.12.0 or
0.11.0, rejected 0.9.2 and the other target, and selected 0.11.0 after 0.12.0
was removed; the published 0.4.0 clients selected 0.9.2 and rejected 0.11.0 and
0.12.0. Each signed 0.12.0 server reported version `0.12.0` through
`GetServerInfo` and `mp_step` on every capability (797 by default and 1,018 with
`include_denied` for `2026.1.0529.7`; 778 and 987 for `2024.1.0508.5`). With a
fake worker and nothing saved for connected SA, each server reported a
runtime-verified match, became ready, and completed one read-only operation with
MP code `2`; when the fake worker returned the other target's release even with
a matching saved value, Connect was refused with `runtime-identity-not-ready`.
`targets/2026.1.0529.7/eng/Test-CliScenarios.ps1` passed against the signed
`2026.1.0529.7` ZIP with a fake worker and fake application, including the CLI
and MCP lifecycle sessions (exit codes 13 and 14 observed; 15 and 16 covered by
unit tests only). The Installer's window and per-user registry registration were
not exercised.

Prior local licensed checks on one installation per target exercised the
connected-SA version probe before this release: a November 29, 2026 SA
`2024.1.0508.5` format observation, a November 30, 2026 local Debug mixed-release
mismatch check on SA `2026.1.0529.7`, and unsigned packaged matching-station
checks verifying both versions at run time and reaching **Ready for commands**
with both **Connection setup** groups empty on December 1, 2026 (SA `2026.1.0529.7`) and December 2, 2026 (SA
`2024.1.0508.5`). On December 4, 2026, one authorized licensed smoke check
(`targets/2026.1.0529.7/eng/Test-LicensedCliSmoke.ps1`, from the release commit)
ran the signed `Briosa.Cli.exe` from the final `2026.1.0529.7` ZIP against the
signed Server 0.12.0 from the same ZIP connected to licensed SA `2026.1.0529.7`:
all 26 fixed steps passed in a single run (status/discovery, six read-only MP
operations with MP code `2`, and two refusals that never reached SA), with both
the activated SDK and connected SA reported as `2026.1.0529.7` read at run time
and exact matches (interaction mode left unchanged), and ran no lifecycle
command. Also on December 4, 2026, two licensed CLI lifecycle runs against the
same signed `2026.1.0529.7` package on one station passed (`lifecycle status`,
Start, Connect, one read-only MP query, and Stop against an already-open
SpatialAnalyzer through the CLI and MCP in Run A, and `lifecycle status`,
Launch minimized, Start, Connect, Stop, and Close through the CLI in Run B,
verifying both activated SDK and connected SA as `2026.1.0529.7` at run time
with no attestation; see the
[December 4, 2026 record](https://github.com/spatialanalyzer/briosa/blob/main/targets/2026.1.0529.7/docs/testing/evidence/cli-lifecycle-licensed-2026-12-04.md)).
**Ongoing limits:** for the CLI lifecycle commands and MCP tools, all licensed
observations returned `succeeded` (CLI exit code `0`), and Reconnect, Recover,
Launch and Close over MCP, other lifecycle outcomes and exit codes (`13` to
`16`), and the failure, dialog, contention, server-restart, and older-server
cases listed in that record remain covered only by portable tests (an
in-process fake server and, for selected scenarios, the packaged Briosa server
with a fake worker and a fake SpatialAnalyzer application);
the readiness probe remains **Provisional** on both targets; no licensed check
ran against the signed `2024.1.0508.5` package (and no mismatch was provoked on
SA `2024.1.0508.5`); the release workflow runs without licensed SpatialAnalyzer;
and no licensed client-library run is claimed.

## Server 0.11.0

Server [0.11.0](https://github.com/spatialanalyzer/briosa/releases/tag/v0.11.0),
released on November 30, 2026 from commit
[`e0f64975`](https://github.com/spatialanalyzer/briosa/commit/e0f64975ed676c9ed9bc5942fd04fc65103b8a73)
for both exact SpatialAnalyzer targets (`2024.1.0508.5` and `2026.1.0529.7`),
adds `Briosa.Cli.exe` to the SA `2026.1.0529.7` Windows x64 package. The
server, worker, and public protocol for both targets are unchanged from
[Server 0.10.2](#server-0102). Choose the Windows x64 server package that
matches your installed SpatialAnalyzer release.

Server 0.11.0 works unchanged with the published **0.5.0** and **0.5.1**
clients for .NET, JavaScript/TypeScript, and Python, and with
**JavaScript/TypeScript client 0.5.2** (recommended at the time),
for the matching exact target. No new client release accompanies Server 0.11.0.
Clients 0.4.0 and earlier do not work with Server 0.11.0 (published 0.4.0
clients reject it before launch); keep
[Server 0.9.2](https://github.com/spatialanalyzer/briosa/releases/tag/v0.9.2)
installed for applications using client 0.4.0.

- **Briosa CLI and local MCP server (SA `2026.1.0529.7`).** The SA
  `2026.1.0529.7` Windows package now includes `Briosa.Cli.exe` beside
  `Briosa.Server.exe` ([briosa#445](https://github.com/spatialanalyzer/briosa/issues/445)).
  It provides a JavaScript Object Notation (JSON) Command-Line Interface (CLI)
  for terminals and scripts and a local Model Context Protocol (MCP) server
  over standard input and output (stdio) (`Briosa.Cli.exe mcp`) with five
  read-only tools (`briosa_status`, `briosa_list_categories`,
  `briosa_search_operations`, `briosa_describe_operation`, and `briosa_query`)
  for an artificial intelligence (AI) host. It is read-only and attach-only: it
  never starts or stops a server, the Software Development Kit (SDK), or
  SpatialAnalyzer, connects only to a loopback address on the same computer,
  and runs only read-only MP operations, asking the server to refuse operations
  and request options classified as opening operator user interface (UI)
  dialogs. A permitted read-only operation can still open a SpatialAnalyzer
  dialog because of the state of the job—for example, a wildcard lookup that
  matches no objects can wait for someone to dismiss "No objects matched
  specified criteria." That matters for unattended scripts, so `status` warns
  when the server's configured
  [SpatialAnalyzer interaction mode](/docs/deployment/windows#spatialanalyzer-interaction-mode)
  is not `Silent`. It uses the package's bundled .NET runtime. See
  [Briosa CLI and MCP Server](/docs/deployment/cli-and-mcp) and the target
  guides in the Briosa repository
  ([CLI guide](https://github.com/spatialanalyzer/briosa/blob/v0.11.0/targets/2026.1.0529.7/docs/operations/briosa-cli.md),
  [MCP server guide](https://github.com/spatialanalyzer/briosa/blob/v0.11.0/targets/2026.1.0529.7/docs/operations/briosa-mcp.md),
  and [Windows package guide](https://github.com/spatialanalyzer/briosa/blob/v0.11.0/targets/2026.1.0529.7/docs/operations/windows-package.md#briosa-cli-and-mcp-server)).
  The SA `2024.1.0508.5` package does not include `Briosa.Cli.exe` yet; parity
  is tracked in [briosa#447](https://github.com/spatialanalyzer/briosa/issues/447).
- **Packaging and third-party notices.** In the SA `2026.1.0529.7` package,
  `Briosa.Cli.exe` and `Briosa.Cli.dll` carry Briosa's Authenticode signature,
  alongside two third-party assemblies used by the MCP server
  (`ModelContextProtocol.Core` `2.4.0`, Apache-2.0 with MIT-attributed
  `System.Net.ServerSentEvents` sources, and
  `Microsoft.Extensions.AI.Abstractions` `10.11.0`, MIT) listed in
  `licenses/index.json` and `licenses/README.md`. The two third-party
  assemblies are not signed by Briosa. Both targets remain on bundled .NET
  `10.0.15` and include `descriptor/briosa.protoset` unchanged from Server
  0.10.2.
- **Installation and upgrading.**
  [Briosa Installer 0.4.1](https://github.com/spatialanalyzer/briosa-installer/releases/tag/v0.4.1)
  installs Server 0.11.0 side by side once it is published in the signed
  release catalog; if 0.11.0 does not yet appear in your catalog, download the
  Windows x64 server ZIP directly from the
  [Server 0.11.0 release assets](https://github.com/spatialanalyzer/briosa/releases/tag/v0.11.0)
  and verify its SHA-256 checksum. On a fresh start, a 0.5.x client with
  automatic selection picks Server 0.11.0 when it is the newest eligible
  installed server for its target; applications that pin a server version or
  executable path keep their pin until updated (including
  `Briosa:Worker:ExecutablePath`, if set). Direct gRPC bindings generated for
  Server 0.10.2 work unchanged with Server 0.11.0, and bindings for 0.10.0 or
  0.10.1 remain compatible; keep a gRPC receive limit of at least 4 MiB. Always
  use the Control Center executable from the same package as the server
  (Control Center 0.10.0 shows **Status unavailable** for Server 0.10.1 and
  later).

### Known Issues in Server 0.11.0

- **A call can occasionally receive no reply after a large response**
  ([briosa#450](https://github.com/spatialanalyzer/briosa/issues/450)): Still
  open on ASP.NET Core `10.0.15`. JavaScript/TypeScript client
  [0.5.2](https://github.com/spatialanalyzer/briosa-js/releases/tag/v0.5.2)
  introduced a larger receive window, retained in [0.5.3](#javascript-module-loading).
  `Briosa.Cli.exe` mitigates this condition with a larger HTTP/2 stream receive
  window and by invalidating an MCP session after an abandoned call so later
  calls use a new connection; follow the existing do-not-replay guidance
  whenever a call ends without a reply. See
  [Known Issue](#known-issue-a-javascript-call-can-occasionally-receive-no-reply).
- **`ListCapabilities` ignores `briosa-caller-restriction`**
  ([briosa#463](https://github.com/spatialanalyzer/briosa/issues/463)): Still
  open. `DiscoveryService/ListCapabilities` reports admission under the
  server's own configuration only, so an operation listed as admitted can still
  be denied at call time when a call carries a caller restriction header.
- **The server is not ready until the connected SpatialAnalyzer version is
  confirmed** ([briosa#476](https://github.com/spatialanalyzer/briosa/issues/476)):
  Server 0.11.0 reads the activated SDK's version itself at run time, but it
  does not read the version of the connected SpatialAnalyzer application; an
  operator must confirm that version, and the server compares that supplied
  evidence with its exact target before reporting ready for MP calls. For a
  server launched by the Control Center, choose **Stop server**, open
  **Connection setup**, enter your exact SpatialAnalyzer version in **SA
  version** and a short non-sensitive note in **SA evidence reference**, and
  save; then choose **Start server**, **Start SDK**, and **Connect**, and wait
  for **Ready for commands**. Those saved settings apply only to servers
  launched by that Control Center and are stored per package location, so enter
  them again after installing a new server version. A server started by a client
  library or by hand needs the same evidence in its own configuration (see the
  [health and discovery guide](https://github.com/spatialanalyzer/briosa/blob/v0.11.0/targets/2026.1.0529.7/docs/operations/health-and-discovery.md#operator-attestation-when-runtime-evidence-is-unavailable)).
  Until that evidence is supplied, the server reports
  `runtime-identity-not-ready` and refuses MP calls, including those from
  `Briosa.Cli.exe`.

### Validation of Server 0.11.0

The release workflow
([run 46336324995](https://github.com/spatialanalyzer/briosa/actions/runs/46336324995),
from commit `e0f64975ed676c9ed9bc5942fd04fc65103b8a73`, with no job rerun)
passed both targets' validation (locked restore, protocol comparison with
`v0.10.2`, build, and portable tests) and built each Windows, protocol, and
client conformance archive twice per target with matching hashes, comparing
`descriptor/briosa.protoset` with the protocol artifact, checking license
notices (24 third-party components for `2024.1.0508.5`, 26 for `2026.1.0529.7`),
and running packaged client scenarios with a fake worker (plus packaged CLI and
MCP scenarios for `2026.1.0529.7`). All 20 client compatibility gate cases
across both targets passed: 14 compatible cases (published 0.5.0 and 0.5.1
clients for .NET, JavaScript/TypeScript, and Python, plus JavaScript/TypeScript
0.5.2) and 6 cases where published 0.4.0 clients rejected the server before
launch. In the final server ZIPs, 14 first-party executables and DLLs for
`2024.1.0508.5` and 16 for `2026.1.0529.7` (including `Briosa.Cli.exe` and
`Briosa.Cli.dll`) carry valid, timestamped Authenticode signatures;
`files.sha256` verifies 866 files for `2024.1.0508.5` and 875 for
`2026.1.0529.7`, and the remaining 852 and 859 files matched the same run's
pre-signing server ZIP by inventory and SHA-256, including
`descriptor/briosa.protoset` unchanged from Server 0.10.2.

Before publication, the signed draft packages were checked on Windows on both
targets with the signed Installer 0.4.1 command line in an isolated package
store, without SpatialAnalyzer. For each target, 0.11.0 installed beside 0.10.2
and 0.9.2, all three verified, repair restored a deliberately altered file in
0.11.0, and removing 0.11.0 left 0.10.2 and 0.9.2 unchanged. With all three
installed, the published 0.5.0 and 0.5.1 clients and JavaScript/TypeScript
0.5.2 selected 0.11.0 automatically, accepted an explicit choice of 0.11.0 or
0.10.2, rejected 0.9.2 and the other target, and selected 0.10.2 after 0.11.0
was removed; the published 0.4.0 clients selected 0.9.2 and rejected 0.10.2 and
0.11.0. Each 0.11.0 server started with its worker stopped and reported version
`0.11.0` through `GetServerInfo`, and `ListCapabilities` returned `mp_step` on
every capability (797 by default and 1,018 with `include_denied` for
`2026.1.0529.7`; 778 and 987 for `2024.1.0508.5`).
`targets/2026.1.0529.7/eng/Test-CliScenarios.ps1` passed all 19 scenario groups
against the signed `2026.1.0529.7` ZIP with a fake worker. The Installer's
window and per-user registry registration were not exercised.

On November 30, 2026, one authorized licensed smoke check
(`targets/2026.1.0529.7/eng/Test-LicensedCliSmoke.ps1`, from the release
commit) ran the signed `Briosa.Cli.exe` from the final `2026.1.0529.7` ZIP
against the signed Server 0.11.0 from the same ZIP, connected to a licensed
SpatialAnalyzer `2026.1.0529.7`. All 26 fixed steps passed in a single run with
no retries: status and discovery through both the CLI and the MCP server, six
read-only MP operations (three through the CLI and three through MCP, each with
MP code `2`), and two refusals that never reached SpatialAnalyzer (a mutating
operation rejected by the CLI and an operation outside the read-only tier
refused through MCP). In that run, the connected SpatialAnalyzer version was
confirmed by the operator (not read at run time) and the server's
SpatialAnalyzer interaction mode was left unchanged. Nothing else in Server
0.11.0 was run against a licensed SpatialAnalyzer installation: the release
workflow runs against no licensed SpatialAnalyzer, no licensed check ran for
`2024.1.0508.5` in this release, and no licensed client-library run is claimed.

## Server 0.10.2

Server [0.10.2](https://github.com/spatialanalyzer/briosa/releases/tag/v0.10.2),
released on November 28, 2026 from commit
[`5ca27a84`](https://github.com/spatialanalyzer/briosa/commit/5ca27a84ed7f80e7dd12cc0e6c0238e71090421e)
for both exact targets (`2024.1.0508.5` and `2026.1.0529.7`), is a compatible
update to Server 0.10.1. Choose the Windows x64 server package for your exact
installed SpatialAnalyzer release.

Server 0.10.2 works with the published 0.5.0 and 0.5.1 clients for .NET,
JavaScript/TypeScript, and Python, and with JavaScript/TypeScript client 0.5.2,
for the matching target. No new client release accompanies Server 0.10.2, and no
published first-party client exposes the three new features yet; published
clients ignore the new response and error fields. Clients older than 0.5.0 do
not work with Server 0.10.2, and the published 0.4.0 clients reject it before
launch; keep
[Server 0.9.2](https://github.com/spatialanalyzer/briosa/releases/tag/v0.9.2)
installed for applications that use client 0.4.0. JavaScript/TypeScript
client [0.5.2](https://github.com/spatialanalyzer/briosa-js/releases/tag/v0.5.2)
introduced the mitigation described in [Known Issue](#known-issue-a-javascript-call-can-occasionally-receive-no-reply).

- **Field-level request validation details.** When a request fails field
  validation, the `OperationError` trailer (`briosa-operation-error-bin`) now
  includes optional `request_validation` (field `12`,
  `RequestValidationDetails`), naming the first invalid request field
  (`field_path`, exact protobuf field names separated by dots, omitting indices
  through repeated message fields) and the constraint it failed
  (`RequestFieldConstraint`: `REQUIRED`, `NOT_BLANK`, `NOT_EMPTY`,
  `ELEMENT_COUNT`, `RANGE`, `SUPPORTED_CHOICE`, or `ONEOF_REQUIRED`), with no
  request value. The server stops at the first invalid field it finds, and omits
  `request_validation` when a validation failure does not belong to one field
  (such as `request-encoding-rejected` or `caller-restriction-invalid`). Status
  `INVALID_ARGUMENT`, status text `The request is invalid.`, failure kind
  `OPERATION_FAILURE_KIND_VALIDATION`, diagnostic `request-validation-failed`,
  disposition `EXECUTION_DISPOSITION_NOT_STARTED`, guidance, and audit/telemetry
  fields are unchanged. See
  [Request Validation Details](/api/grpc/sa-2026.1.0529.7/discovery#request-validation-details).
- **MP command name in discovery and bundled protocol descriptor.**
  `DiscoveryService/ListCapabilities` sets `OperationCapability.mp_step` (field
  `14`) on every listed capability, admitted or denied, to the exact
  SpatialAnalyzer MP command name the operation executes (for example
  `Get Working Directory`). It carries no argument or result value, never
  affects admission, and leaves `policy_fingerprint` unchanged. Both Windows x64
  server packages also include `descriptor/briosa.protoset` as unsigned
  first-party data verified by `files.sha256`, byte-identical to
  `descriptor/briosa.protoset` in the protocol ZIP for the same release, so
  tools such as `grpcurl` can describe and call a packaged server without gRPC
  server reflection. Building packages from source now requires
  [Buf](https://buf.build).
- **Per-call caller restriction (`briosa-caller-restriction`).** An MP operation
  call can carry one ASCII gRPC metadata header, `briosa-caller-restriction`,
  with `profile=<profile>` and/or `deny=<flag>[,<flag>...]` separated by `"; "`
  to narrow admission for that single call after the server's own configuration
  admits it. It never widens server policy, ignores server `allow` flags and
  per-operation `allow` overrides, and applies to MP calls only
  (`ListCapabilities` ignores it; tracked in
  [briosa#463](https://github.com/spatialanalyzer/briosa/issues/463)). Denials
  by the restriction return `PERMISSION_DENIED` / `POLICY_DENIED` with
  diagnostic `caller-restriction-denied` (or
  `caller-restriction-option-denied`), `POLICY_DENIAL_RULE_CALLER_PROFILE` or
  `POLICY_DENIAL_RULE_CALLER_FLAG`, and `caller_admission_profile` or
  `caller_denied_flag` (plus `request_option_field` when a request option
  decided). Malformed, empty, repeated, or binary headers fail closed before
  policy with `INVALID_ARGUMENT`, `VALIDATION`, diagnostic
  `caller-restriction-invalid`, `NOT_STARTED`, and `DO_NOT_REPLAY`. **Warning:**
  Server 0.10.1 and earlier silently ignore `briosa-caller-restriction`. Any
  caller that relies on a restriction must first query
  `DiscoveryService/GetServerInfo`. On major 3 the header requires revision 2
  or later. Major 4 includes it from revision 0. Stop if discovery fails or you
  cannot confirm support for the restriction. See
  [Caller Restriction](/docs/deployment/operation-admission#caller-restriction).

Applications using automatic server selection and the packaged worker need no
configuration or client changes. With 0.10.2 installed alongside 0.10.1 or
0.10.0 for the same target, clients 0.5.0, 0.5.1, and JavaScript/TypeScript
0.5.2 select 0.10.2 on a fresh start unless the application selects a server
explicitly. If you pin the server version or executable path, update the pin to
select 0.10.2; if you set `Briosa:Worker:ExecutablePath`, point it to the
matching 0.10.2 worker. Moving directly from Server 0.10.0 also picks up all
Server 0.10.1 changes, including the 1 MiB worker response budget and the
bundled third-party license notices under `licenses/`. Direct gRPC bindings
generated from the 0.10.0 or 0.10.1 protocol artifact remain compatible;
regenerate from the 0.10.2 protocol artifact to read the new fields (sending
`briosa-caller-restriction` uses ordinary metadata and needs no regenerated
bindings). Keep a gRPC receive limit of at least 4 MiB. Use the Control Center
executable from the same package as the server: Control Center 0.10.0 displays
**Status unavailable** for Server 0.10.1 and later (including Server 0.10.2).
Server 0.10.2 reports `compatibility.major` `3` and `compatibility.revision` `2`
in `GetServerInfo` and package manifests (up from `revision` `1` in Server
0.10.1).

The ASP.NET Core `10.0.15` HTTP/2 issue
([briosa#450](https://github.com/spatialanalyzer/briosa/issues/450)) remains
open in Server 0.10.2; see
[Known Issue](#known-issue-a-javascript-call-can-occasionally-receive-no-reply).
In addition, `DiscoveryService/ListCapabilities` ignores
`briosa-caller-restriction`
([briosa#463](https://github.com/spatialanalyzer/briosa/issues/463)), so an
operation listed as admitted can still be denied at call time when a call sends
a caller restriction.

### Validation of Server 0.10.2

The release workflow
([run 46093557613](https://github.com/spatialanalyzer/briosa/actions/runs/46093557613),
from commit `5ca27a84`, with no job rerun) passed both targets' validation
(locked restore, protocol comparison with `v0.10.1`, build, and portable tests)
and built each Windows, protocol, and client conformance archive twice per
target with matching hashes, comparing `descriptor/briosa.protoset` with the
protocol artifact built at the same revision, checking license notices, and
running packaged client scenarios with a fake worker. All 20 client
compatibility gate cases across both targets passed: 14 compatible cases
(published 0.5.0 and 0.5.1 clients for .NET, JavaScript/TypeScript, and Python,
plus JavaScript/TypeScript 0.5.2, with `large-result` passing once in each) and
6 cases where published 0.4.0 clients rejected the server before launch. In each final Windows server ZIP, all 14 signed first-party executables and
DLLs carry valid, timestamped Authenticode signatures, and `files.sha256`
verifies 866 files. The other 852 files per target (outside Briosa's signing
catalog) matched, by inventory and SHA-256, the same release run's server ZIP
built before signing. They include `descriptor/briosa.protoset`, which is not
signed and matches the descriptor in the released protocol ZIP for the same
target.

Before publication, the signed draft packages were checked on Windows on both
targets with the signed Installer 0.4.1 command line in an isolated package
store, without SpatialAnalyzer. For each target, 0.10.2 installed beside 0.10.1,
both verified, repair restored a deliberately altered file, and removing 0.10.2
left 0.10.1 unchanged. With both installed, the published 0.5.0 and 0.5.1
clients in all three languages, and JavaScript/TypeScript client 0.5.2, selected
0.10.2 automatically, accepted an explicit choice of either version, rejected
the other target, and selected 0.10.1 after 0.10.2 was removed; the published
0.4.0 clients rejected both versions. Starting the installed 0.10.2 server with
its worker stopped reported version `0.10.2`, `compatibility.major` `3`, and
`compatibility.revision` `2` through `GetServerInfo`, and `ListCapabilities`
returned a non-empty `mp_step` on every capability (797 by default and 1,018
with `include_denied` for `2026.1.0529.7`; 778 and 987 for `2024.1.0508.5`).
The Installer's window was not exercised.

Nothing in Server 0.10.2 was run against a licensed SpatialAnalyzer
installation. The release workflow runs against no licensed SpatialAnalyzer, and
no licensed client-library run is claimed. Portable tests cover all three new
features (field-level validation details, `mp_step` and bundled
`descriptor/briosa.protoset`, and `briosa-caller-restriction`).

## Server 0.10.1 and Clients 0.5.1 and 0.5.2

Server [0.10.1](https://github.com/spatialanalyzer/briosa/releases/tag/v0.10.1),
released on November 27, 2026 for both exact targets, is a compatible update to
Server 0.10.0. Use 0.10.1 for new installations and move existing 0.10.0
installations to it: its Windows packages include the third-party license
notices that the 0.10.0 packages omitted. Choose the Windows x64 server package
for your exact installed SpatialAnalyzer release.

Server 0.10.1 works with the published 0.5.0 and 0.5.1 clients for .NET,
JavaScript/TypeScript, and Python, and with JavaScript/TypeScript client 0.5.2,
for the matching target. Clients 0.5.0, 0.5.1, and 0.5.2 reject Server 0.9.x
and earlier, and clients 0.4.0 and earlier reject Server 0.10.x; keep
[Server 0.9.2](https://github.com/spatialanalyzer/briosa/releases/tag/v0.9.2)
installed for applications that use client 0.4.0. JavaScript/TypeScript
client [0.5.2](https://github.com/spatialanalyzer/briosa-js/releases/tag/v0.5.2)
introduced the mitigation described in [Known Issue](#known-issue-a-javascript-call-can-occasionally-receive-no-reply).

- **Larger results.** Inbound requests stay limited to 64 KiB, and the worker's
  result budget rises from 64 KiB to 1 MiB (1,048,576 bytes). If the completed
  worker result frame exceeds 1 MiB, the call returns `DATA_LOSS` with
  disposition `COMPLETED`, replay guidance `DO_NOT_REPLAY`, and the original MP
  result code. When no output getter faulted, the failure kind is
  `OUTPUT_RETRIEVAL_FAILURE` with diagnostic `worker-output-encoding-rejected`.
  If an output getter also faulted, the failure kind is `SDK_CALL_FAULTED`.
  Outputs retained in the frame are reported as retrieved, and outputs dropped
  for size carry `worker-output-encoding-rejected`. The published 0.5.0 and 0.5.1
  clients receive results up to the new budget without extra configuration.
  Direct gRPC callers should set a receive limit of at least 4 MiB.
- **Typed policy denials and request options.** A policy-denied call carries
  which policy step denied it, the denied risk flag, the admission profile, or
  the request option field, never a request value. Discovery adds the same
  detail to denied entries and lists each operation's reviewed request options.
  Status codes, failure kinds, dispositions, guidance, diagnostic codes, and the
  policy fingerprint are unchanged. See
  [Server Discovery](/api/grpc/sa-2026.1.0529.7/discovery#policy-denial-details).
- **Lifecycle bounds and interaction mode.** `GetServerInfo` publishes the
  server's lifecycle wait allowances and the SpatialAnalyzer interaction mode it
  is configured to set. That mode is server configuration; SpatialAnalyzer's
  live mode is never read back.
- **Control Center.** After **Stop server**, Control Center waits for the
  server's published shutdown bound plus 5 seconds (110 seconds at the default
  settings, up from 45). Use the Control Center from the same package as the
  server: Control Center 0.10.0 shows **Status unavailable** for Server 0.10.1.
- **Readiness reporting.** When the worker's execution consumer fails, health
  checks, `GetServerInfo`, `GetSpatialAnalyzerSdkState`, and the `briosa.ready`
  gauge report not ready at once (`worker-execution-consumer-failed`).
- **License notices.** Both Windows server ZIPs include `licenses/README.md`
  and `licenses/index.json`. Most bundled .NET runtime files use the MIT
  license; the files listed under `perFileLicenses` fall under Microsoft's .NET
  Library License or Windows SDK License, which `licenses/README.md` describes
  in its Microsoft components section. Those files fall outside Briosa's
  Apache-2.0 license.
- **Diagnostics.** The server logs startup and lifecycle timing records, and
  can emit opt-in Debug records for each unary call. The client conformance
  package allows 240 seconds per fixture and can retain failure diagnostics.

Applications that use automatic server selection and the packaged worker need
no configuration change. If you pin the server version or executable path,
update the pin to select 0.10.1; if you set `Briosa:Worker:ExecutablePath`,
point it to the matching 0.10.1 worker. When 0.10.0 and 0.10.1 are both
installed for the same target, clients 0.5.0 and 0.5.1 select 0.10.1 on a fresh
start unless the application selects a server explicitly. Bindings generated
from the 0.10.0 protocol artifact remain compatible; regenerate from the 0.10.1
artifact to read the new fields. See
[Versioning and compatibility](https://github.com/spatialanalyzer/briosa/blob/main/docs/versioning.md):
a patch release stays compatible with the same client line, while a minor
release in `0.x` may require an updated client.

Client 0.5.1 adds access to the typed policy-denial details, the per-capability
request options, the lifecycle bounds, and the configured interaction mode in
all three languages. When the startup timeout is left unset, it sizes the
timeout from the server's published startup allowance plus 20 seconds, with a
two-minute minimum. With Server 0.10.0, which publishes none of these values,
each addition reports that the server sent nothing, and the startup timeout
stays two minutes. JavaScript/TypeScript client 0.5.2 has the same API as 0.5.1
and raises the HTTP/2 receive window from 65,535 bytes to 16 MiB. The client
references describe each addition: [.NET](/api/dotnet),
[Python](/api/python), and [JavaScript/TypeScript](/api/javascript).

### Known Issue: A JavaScript Call Can Occasionally Receive No Reply

This happened with Server 0.10.0 and with a Server 0.10.1 development build.
The observations are consistent with a
[known HTTP/2 defect in ASP.NET Core 10.0.15](https://github.com/dotnet/aspnetcore/issues/70124),
which Servers 0.10.0 through 0.13.1 ship. If a response waits for the client's stream
window to reopen, a race can leave a later response on the same connection
unwritten. The capture could not establish the cause of the observed stall.

- **JavaScript/TypeScript clients 0.5.0 and 0.5.1** use a 65,535-byte window and
  request the capability listing during a default start (measured at 141 to 148
  KB with Servers 0.10.0 and 0.10.1; a Server 0.10.2 and later listing is larger because
  every capability now carries `mp_step`), so they can meet the condition with
  Servers 0.10.0 through 0.13.0. In hosted
  conformance runs, 2 JavaScript jobs stalled against at least 317 clean ones
  (about 0.6%), both with client 0.5.1. Client 0.5.2 raises the window to 16 MiB
  on each stream and on the connection. With one call at a time, that leaves
  room for the largest response the client accepts; concurrent large responses
  share the connection's window and can still have to wait. **Update JavaScript
  applications to 0.6.0** on a
  [supported Node.js version](#javascript-module-loading), or to 0.5.3 on
  any other Node.js version from 20.19.0. Both keep the same 16 MiB windows.
- **.NET clients 0.5.0 and 0.5.1** use a 65,535-byte stream window with a
  64 MiB connection window and can meet the condition in principle. One CI
  occurrence matching this pattern has been observed with the .NET 0.5.0 client
  after a large response ([briosa#450](https://github.com/spatialanalyzer/briosa/issues/450#issuecomment-7244360364),
  [briosa-dotnet#58](https://github.com/spatialanalyzer/briosa-dotnet/issues/58)).
- **Python clients** use 4 MiB windows, which these responses do not exceed.
- **`Briosa.Cli.exe` (Server 0.11.0 and later, SA `2026.1.0529.7`)** mitigates this
  condition by setting an HTTP/2 stream receive window larger than its 4 MiB
  receive limit and by invalidating an MCP session after an abandoned call so
  later calls use a new connection. This is a mitigation, not a runtime fix;
  follow the existing recovery and do-not-replay guidance whenever a call ends
  without a reply.

The upstream fix was merged and backported to .NET 10 on November 16, 2026. As
of December 4, 2026, no released ASP.NET Core 10 runtime included it. See the
[Briosa investigation](https://github.com/spatialanalyzer/briosa/issues/450#issuecomment-7221078872).

### Validation of Server 0.10.1

The release workflow ran both targets' validation, including the protocol
comparison with Server 0.10.0, and produced two byte-identical unsigned builds
of each Windows, protocol, and client conformance archive before signing the
Windows packages. All 18 client gate jobs
passed: the published 0.5.0 and 0.5.1 clients in all three languages ran the
conformance scenarios against the release build with a fake worker on both
targets, and the published 0.4.0 clients rejected the server before launch.
The Server 0.10.1 release checks did not include JavaScript/TypeScript client
0.5.2. It passed its own conformance suite against a Server 0.10.1
development build and selected 0.10.1 in the Installer acceptance below.
The first-party executables and DLLs in each Windows server ZIP carry valid,
timestamped Authenticode signatures.

Before publication, the signed draft packages were tested with the Installer
0.4.1 command line on Windows. For each target, 0.10.1 installed beside 0.10.0,
both verified, repair restored a deliberately altered file, and removing 0.10.1
left 0.10.0 unchanged. With both installed, the published 0.5.0 and 0.5.1
clients in all three languages, and JavaScript client 0.5.2, selected 0.10.1
automatically, honored an explicit choice of either version, and rejected the
other target's installation; after 0.10.1 was removed they selected 0.10.0. The
published 0.4.0 clients rejected both versions.

The release workflow runs against no licensed SpatialAnalyzer, and no licensed
client-library run is claimed. A licensed probe session on November 26, 2026,
using a 0.10.1 probe build, measured result sizes under the 1 MiB budget on
both targets: point-name lists of up to 10,000 elements succeeded, and a
20,000-element list returned `DATA_LOSS` with
`worker-output-encoding-rejected`. Discovery, policy-denial details, and
readiness reporting were tested without licensed SpatialAnalyzer.

## Server 0.10.0 and Clients 0.5.0

:::warning[Upgrade Server 0.10.0]

The Server 0.10.0 Windows packages do not include the license notices for the
third-party components they ship, including files from Microsoft's .NET
runtime. Server 0.10.1 and later include them under `licenses/`. If you need
the 0.5.x clients, move to
[Server 0.13.1](https://github.com/spatialanalyzer/briosa/releases/tag/v0.13.1).
For new installations, use [Server 0.14.0 and its matching clients](#server-0140).
The 0.10.0 assets are unchanged.

:::

Server [0.10.0](https://github.com/spatialanalyzer/briosa/releases/tag/v0.10.0)
and the exact-target 0.5.0 clients are a breaking release for both exact
targets. Client 0.5.x works with Server 0.10.x (before launch, it checks that
the installation matches the exact SA target and declares support for this
client, and rejects Server 0.9.x and earlier), while Client 0.4.0 works with
Server 0.9.x (installed side by side) and rejects Server 0.10.x. The
[Server 0.10 and Client 0.5 migration guide](/docs/server-0-10-and-client-0-5-migration)
summarizes the changes for applications and links to each client's migration
notes. The versioned API references hold the individual signatures.

- **Operation admission.** A named profile replaces the `Allow` and `Deny`
  arrays, and the packaged `standard` default no longer admits device, motion,
  external IO, code execution, file deletion, operator UI, or exclusive
  workflows. The 11 surviving `Make*RuntimeSelect` operations on each target
  also moved from replay safety `Safe` to `Unsafe`, and operations with unknown
  replay safety are denied as unreviewed. Discovery reports the profile, a
  policy fingerprint, and each operation's risk flags, duration class,
  validation status, and admission.
  See [Operation Admission](/docs/deployment/operation-admission).
- **Request defaults.** Ten request defaults changed: the five
  `measure_immediately` defaults and `auto_start` became `true`, so measurement
  can begin without an operator prompt; `wait_for_complete` and the two
  `acknowledge_arrival` defaults became `true`, so those calls wait for
  completion or arrival; and CAD import's `prompt_on_missing_components` became
  `false` so it does not prompt on missing components.
- **Nine operations removed.** Eight failed to produce a usable result in
  licensed testing; the ninth, the vector name list runtime select, could not be
  verified. See [Replace Removed Operations](/docs/server-0-10-and-client-0-5-migration#replace-removed-operations).
- **Argument rules.** The server rejects omitted scale factors, joints, indexes,
  required names, and model-link parameters instead of sending `0`, `false`, or
  an empty string. Omitting the chart template, UI profile file, either
  bounding-plane name, fit seed, or USMN nominals group now skips its setter;
  explicit empty values are still rejected for the first four, an explicitly
  empty USMN nominal object name is sent blank, and an empty USMN
  `excluded_groups` list skips its setter. The clients require every input the
  server requires.
- **Typed outcomes.** MP code `4` is reported as a partial success with its
  outputs when all of them are retrieved, except for four documented
  operations that keep the failure mapping. An SA SDK exception has its own
  failure kind, `SdkCallFaulted`.
  Lifecycle failures gain caller-cancellation kinds, and an accepted lifecycle
  transition continues detached when its caller stops waiting.
- **Operator settings.** Execution budgets follow each operation's duration
  class, and `Briosa:SpatialAnalyzer:InteractionMode` can quiet blocking
  SpatialAnalyzer dialogs; a detectable modal dialog blocking an MP, readiness
  probe, or interaction-mode timeout reports `sa-modal-dialog-open`. See
  [Windows Deployment](/docs/deployment/windows#worker-time-bounds).

Portable CI ran the full server suites on both targets, the conformance package's
15 scenarios against the six published 0.5.0 client packages, and the release
protocol check against Server 0.9.2, which verified the nine reviewed
retirements. The published 0.4.0 clients reject the 0.10.0 servers as expected.
Licensed probe sessions on October 7, October 25, and November 9, 2026 decided
the removals and several argument rules; Server 0.10.0 itself was not run
against licensed SpatialAnalyzer.

Before publication, the signed 0.10.0 packages passed an acceptance run with the
signed Installer 0.4.1 and the published clients, without SpatialAnalyzer. From
a signed local catalog, both targets' 0.10.0 packages installed beside 0.9.2 and
were verified, repaired, and removed with the Installer command line, and the
SA 2026.1.0529.7 package again with the Installer app. In all three languages,
the 0.5.0 clients selected 0.10.0 and the 0.4.0 clients selected 0.9.2, each
rejecting the other server line and the other target. Control Center opened for 0.10.0
on both targets and for 0.9.2 on SA 2026.1.0529.7 without starting a server, and
removing 0.10.0 left 0.9.2 unchanged.

## Server 0.9.2 Corrections

Server [0.9.2](https://github.com/spatialanalyzer/briosa/releases/tag/v0.9.2),
released on October 4, 2026 for both exact targets, is a compatible correction
release. It keeps the Server 0.9.x compatibility line, works with the same
0.4.0 clients, and makes no protobuf or public API schema change. Default
operation admission is unchanged. Moving an application from 0.9.1 to 0.9.2
requires no client or generated-binding change.

- **Exact SDK step text.** 25 SA 2026 operations now send the step text shown
  by the SDK instead of the installed-documentation text. 13 differ in
  punctuation or spacing, such as `Save As...`, `Set SA's Window Pos` with a
  straight apostrophe, `(Rx,Ry,Rz)`, and two spaces before the hyphen in
  `Export IGES File  - Entire Model`; 12 differ only in letter case. Both
  targets now send `Make Pipe Relationship Cut`.
- **SDK exceptions no longer stop the worker.** When the SDK raises an
  exception during an MP sequence, Briosa now reports the phase it can prove,
  with a diagnostic code and no exception text, and keeps the worker in
  service. A fault before `ExecuteStep` is not started; a fault during
  execution or MP result retrieval leaves the outcome unknown; a fault in an
  output getter after MP success completes the command with that output
  unavailable. A fault before execution currently reports kind `Internal`, not
  started, and do not replay. Faults that leave the worker's STA untrustworthy
  still stop the worker. See
  [Understand MP Command Results](/docs/concepts/execution-outcomes#when-the-sdk-raises-an-exception).
- **Validation only.** All supervisor deadlines use the injected time provider,
  with unchanged production timeouts. New portable checks compare every
  implemented SA 2026 binding with the committed exact-target evidence and
  report protobuf differences between the two exact targets, and an opt-in
  harness prepares the licensed probe session. None of these changes runtime
  behavior.

:::warning[Most Corrected Step Text Is Still At Risk]

The licensed probe session ([briosa#277](https://github.com/spatialanalyzer/briosa/issues/277))
ran on October 7, 2026. On SA 2026.1.0529.7 it sent three of the 25 corrected
steps in both forms. `Compute Group to Group Orientation (Rx,Ry,Rz)` and
`Show / Hide Points` were accepted with either text, and
`Angle Between Two Planes' normals` succeeded only with the corrected SDK text.
The other 22 corrected steps and the SA 2024 `Make Pipe Relationship Cut` step
still have no licensed validation; treat them as **At Risk**.

:::

Portable CI and the release workflow ran the full server suites, package smoke
tests, and the retained-client gate against the published 0.4.0, 0.3.0, and
0.2.0 clients. The packaged 0.9.2 release did not undergo licensed testing. The
October 7, 2026 development-build probe session subsequently exercised three of
the 25 corrected SA 2026 step texts; the other 22, the SA 2024
`Make Pipe Relationship Cut` step, and the new SDK-exception reporting remain
without licensed validation.

## Server 0.9.1 Corrections

Server [0.9.1](https://github.com/spatialanalyzer/briosa/releases/tag/v0.9.1),
released on October 1, 2026 for both exact targets, is a compatible correction
release. It keeps the Server 0.9.x compatibility line, works with the same
0.4.0 clients, and makes no protobuf or public API schema change. Default
operation admission is unchanged. Moving an application from 0.9.0 to 0.9.1
requires no client or generated-binding change.

- **Exact SDK argument labels.** 0.9.0 sent 13 SA 2026 labels and 12 SA 2024
  labels differently from the exact-target SDK, such as `Z Uncertainty` instead
  of `Z Uncertainty)`. 0.9.1 restores the exact labels.
- **Delete Cloud Points by X Y Z Range.** 0.9.0 sent the wrong MP step and sent
  omitted bounds as `0`. 0.9.1 restores the 0.8.0 behavior: it sends the exact
  `Delete Cloud Points by X Y Z Range` step and sets each bound only when the
  caller supplies it. Later licensed probes found that requests with bounds
  still fail on both targets; see the October 25, 2026 correction below.
- **Vector-group reference lists.** 0.9.1 changed the output mapping of
  `MakeCollectionVectorGroupNameRefListRuntimeSelect` to avoid a `DataLoss`
  error after MP success. Later licensed probes on October 25, 2026 disproved
  that as an end-to-end fix: on both targets, the getter still returned nothing
  after MP code `2`, and Server 0.10.0 removes the operation.
- **Vector percentages.** `GetVectorGroupProperties` now reads tolerance
  percentages as doubles, so fractional values are no longer truncated.
- **Typed reconnect errors.** Reconnecting a generation that is connected but
  not ready for commands now returns `FAILED_PRECONDITION` with a typed SDK
  lifecycle error instead of gRPC `UNKNOWN`; see
  [Diagnose and Recover the SDK](/docs/concepts/client-lifecycle#diagnose-and-recover-the-sdk).
  Control Center reconnect actions report that diagnostic.
- **SA 2024 interop fingerprint.** SA 2024 packages 0.6.0 through 0.9.0
  reported the SA 2026 interop fingerprint in `GetServerInfo`, offline
  diagnostics, and support bundles. 0.9.1 reports the SA 2024 target's own
  `sha256:98F7CA51055497263B3C36384D390784920257ABF3D70C8F1A40CEB6A8FDCFE2`.
- **Hardening.** The server reads its packaged `appsettings.json`, including the
  operation allowlist, from the package directory rather than the caller's
  working directory; explicit content-root overrides still apply. The worker
  pipe now verifies the operating-system-reported client process.

:::warning[Correction (October 25, 2026): Delete Cloud Points by X Y Z Range Fails When Bounds Are Set]

The original 0.9.1 note below said that
`cloud_and_mesh_operations.delete_cloud_points_by_xyz_range` can delete cloud
points again. The tested requests did not. Licensed probes on October 7, 2026
called the operation through the public API on both exact targets, using a
server build whose operation code is identical to 0.9.1 and 0.9.2. Each call ran
against a disposable 8-point cloud, once with all six bounds and once with only
the X bounds. Every call returned MP code -1 (`FAILED_PRECONDITION`) and deleted
nothing: each cloud still held 8 points afterwards.

The bounds cause the failure. SA documents them as optional doubles, and the
exact-target SDK code marks the setter for that argument type as not supported
on both targets. With the `SetDoubleArg` call that Briosa sends instead, the
setters and `ExecuteStep` returned true, and SA then returned MP code -1 and
deleted no points.
The cloud list is not the cause: on October 25, 2026, the radial delete sent
the same list and deleted the expected point on both targets.

Only those two requests were tested. A request that omits all six bounds sends
no bound setter, and its effect has not been observed. If SA treats unset
bounds as unlimited, such a request with `delete_inside = true` deletes every
point in each named cloud. In 0.9.1 and 0.9.2 the operation remains destructive
and admitted by the default allowlist. Add it to
`Briosa:Security:Operations:Deny` if your application does not need it; see the
[command policy guide](https://github.com/spatialanalyzer/briosa/blob/v0.9.1/targets/2026.1.0529.7/docs/operations/command-policy-and-auditing.md).
Server 0.10.0 removes it ([briosa#320](https://github.com/spatialanalyzer/briosa/pull/320)).
The evidence is recorded in [briosa#307](https://github.com/spatialanalyzer/briosa/issues/307)
and [briosa#310](https://github.com/spatialanalyzer/briosa/issues/310).

<details>
<summary>Original Note, Published October 2, 2026</summary>

**Delete Cloud Points Can Delete Data Again.**
`cloud_and_mesh_operations.delete_cloud_points_by_xyz_range` is destructive,
not safe to replay, and admitted by the default allowlist. In 0.9.0 it most
likely failed outright; in 0.9.1 it can delete cloud points again. Its six
bound arguments remain **At Risk**: they have no licensed SA 2024 validation and
only a setter probe on SA 2026. Add the operation to
`Briosa:Security:Operations:Deny` if your application does not need it; see the
[command policy guide](https://github.com/spatialanalyzer/briosa/blob/v0.9.1/targets/2026.1.0529.7/docs/operations/command-policy-and-auditing.md).

</details>

:::

Portable CI and the release workflow ran the full server suites, package smoke
tests, and the retained-client gate against the published 0.4.0, 0.3.0, and
0.2.0 clients. The 0.9.1 release workflow used no licensed SpatialAnalyzer. Later
development-build probe sessions exercised the Delete Cloud Points bounds and
the output retrievals, with the results described above.

## Example Applications

The [Briosa tutorials](https://github.com/spatialanalyzer/briosa-examples)
show how to create two points, read their coordinates, and measure their distance
in an empty SA 2026.1.0529.7 job. Choose .NET, TypeScript, Python, or direct gRPC;
each example is a short program that constructs its own demo points.
The language clients use their built-in server discovery and cleanup. The
gRPC example connects to a server prepared in Control Center.
All four ran successfully with Server 0.7.0 and licensed SA 2026.1.0529.7;
see the [validation record](https://github.com/spatialanalyzer/briosa-examples/blob/main/docs/evidence/licensed-2026-09-19.md).
With their client 0.4.0 and Server 0.9.0 pins, the tutorials passed 47 portable
fake-server scenarios; licensed execution of those release pins has not yet been
recorded. The tutorials' README names the client and server versions they use.
Use the versions named by the tutorial: Client 0.4.0 was tested with Server
0.9.x, and Client 0.5.0 was tested with Server 0.10.0. A later server is
eligible if it matches the exact SA target, declares support for the client,
and satisfies the application's constraints.
SA 2024 qualification remains outstanding.

## Supported SpatialAnalyzer Targets

SA **2024.1.0508.5** and **2026.1.0529.7** have independent server and client
products. The [SA 2024 review notes](/mp-command-catalog/2024.1.0508.5/review-notes)
describe command differences. Six read-only operations and basic lifecycle
behavior have local licensed SA 2024 validation; broader runtime coverage
remains outstanding. See the [SA 2024 compatibility record](https://github.com/spatialanalyzer/briosa/blob/v0.6.1/targets/2024.1.0508.5/docs/development/sa2024-compatibility.md).
SA 2026 observations do not establish SA 2024 runtime validation.

## What Has Been Validated

Portable server, worker, protocol, client, and packaging tests exercise behavior
without requiring SpatialAnalyzer. Selected local licensed tests provide
additional evidence for specific operations and lifecycle paths. For example,
the [September 15 Control Center validation](https://github.com/spatialanalyzer/briosa/blob/v0.5.1/targets/2026.1.0529.7/docs/testing/evidence/control-center-local-2026-09-15.md)
records startup, identity gating, connection, read-only commands, and restart.

Those results do not establish that every operation or deployment environment
has been exercised. Individual API and catalog entries retain their validation
qualifications, including **At Risk** where fixtures or equipment are unavailable.

## Current v1.0 Gates

The following validation remains outstanding and currently holds the relevant
product below v1.0:

- **Server:** provision a protected Windows environment with licensed SA and
  complete the reviewed real-runtime validation scenarios. Repeatable fixtures,
  cleanup, and identity evidence are part of this work.
- **Installer:** validate enterprise deployment against a representative
  Artifactory/generic mirror, including applicable authentication, proxy,
  offline, and managed-workstation behavior. Remaining native Windows
  acceptance checks are tracked alongside this work.

These environments are currently unavailable. This does not block continued
v0.x development or releases, and it does not turn an unexecuted check into a
passing result. The v1.0 requirements are the current maintainer decision and
may be revisited explicitly.

Tracking: [licensed environment](https://github.com/spatialanalyzer/briosa/issues/20),
[runtime scenarios](https://github.com/spatialanalyzer/briosa/issues/69),
[repeatable SA fixtures](https://github.com/spatialanalyzer/briosa/issues/137), and
[enterprise and Windows acceptance](https://github.com/spatialanalyzer/briosa-installer/issues/11).

## Documentation Versions

The [Server 0.10 and Client 0.5 migration guide](/docs/server-0-10-and-client-0-5-migration)
explains the Server 0.10.0 and client 0.5.0 upgrade, and the
[runtime redesign migration guide](/docs/runtime-redesign-migration) covers
Server 0.9.x and client 0.4.0. The current [gRPC reference](/api/grpc) documents
**Server 0.14.0** with compatibility 4.1. The [.NET](/api/dotnet) and
[JavaScript/TypeScript](/api/javascript) references document
**client 0.8.0**, and the [Python](/api/python) reference documents
**client 0.7.0**. .NET and JavaScript/TypeScript client 0.7.0 and Python
client 0.6.0 keep object references for the [95 changed inputs](#use-item-references).
JavaScript/TypeScript client 0.5.1
shares the 0.5.2 API and has no separate reference.
Each includes a separate SA 2024 section alongside SA 2026, and each method's
history page keeps earlier versions. Servers 0.13.0 and 0.13.1 keep the same protobuf
and public API schemas as Server 0.12.0, so the
Server 0.12.0 reference also describes them (their changes
are listed in [Server 0.13.0](#server-0130) and [Server 0.13.1](#server-0131)). Server 0.11.0 kept the same protobuf
and public API schemas as Server 0.10.2, so the
[Server 0.10.2 reference](/api/grpc/sa-2026.1.0529.7/0.10.2) also describes
Server 0.11.0 (its additions are listed in [Server 0.11.0](#server-0110)).
Servers 0.9.1 and 0.9.2 have the same
protobuf and public API schemas as 0.9.0, so the
[Server 0.9.0 reference](/api/grpc/sa-2026.1.0529.7/0.9.0) also describes their
services and messages; their runtime corrections are listed in
[Server 0.9.2 Corrections](#server-092-corrections) and
[Server 0.9.1 Corrections](#server-091-corrections).
For example, compare the earlier strict relationship read with the
current one in the version history for
[gRPC 0.12.0](/api/grpc/relationship-operations/get-relationship-associated-data#release-0.12.0-sa-2026.1.0529.7),
[.NET 0.6.0](/api/dotnet/relationship-operations/get-relationship-associated-data#release-0.6.0-sa-2026.1.0529.7),
[JavaScript/TypeScript 0.6.0](/api/javascript/relationship-operations/get-relationship-associated-data#release-0.6.0-sa-2026.1.0529.7)
or [Python 0.5.3](/api/python/relationship-operations/get-relationship-associated-data#release-0.5.3-sa-2026.1.0529.7).
The availability table on each page links to both SA targets.

Earlier references include
[Server 0.10.2](/api/grpc/sa-2026.1.0529.7/0.10.2),
[Server 0.10.1](/api/grpc/sa-2026.1.0529.7/0.10.1),
[Server 0.10.0](/api/grpc/sa-2026.1.0529.7/0.10.0),
[JavaScript/TypeScript 0.5.2](/api/javascript/sa-2026.1.0529.7/0.5.2),
[Python 0.5.2](/api/python/sa-2026.1.0529.7/0.5.2),
[.NET 0.5.1](/api/dotnet/sa-2026.1.0529.7/0.5.1),
[Python 0.5.1](/api/python/sa-2026.1.0529.7/0.5.1),
[client 0.5.0](/api/dotnet/sa-2026.1.0529.7/0.5.0),
[client 0.4.0](/api/dotnet/sa-2026.1.0529.7/0.4.0),
[Server 0.8.0](/api/grpc/sa-2026.1.0529.7/0.8.0),
[client 0.3.0](/api/dotnet/sa-2026.1.0529.7/0.3.0), [Server 0.7.0](/api/grpc/sa-2026.1.0529.7/0.7.0), and
[client 0.2.0](/api/dotnet/sa-2026.1.0529.7/0.2.0).

| Client Line | Server Selection | Reference Guidance |
| --- | --- | --- |
| 0.1.0 | Exact Server 0.6.0 build (rejects Server 0.6.1) | Retained 0.1.0 API |
| 0.1.1 | Exact Server 0.6.1 build | Same public schemas as 0.1.0; changed server pin |
| 0.2.0 | Servers 0.7.0 and 0.8.0, plus the exact reviewed Server 0.6.1 exception | Retained API, including discovery and selection |
| 0.3.0 | Servers 0.7.0 and 0.8.0, plus the exact reviewed Server 0.6.1 exception | Clean MP argument names; [migration guide](/docs/mp-argument-name-migration) |
| 0.4.0 | Servers 0.9.0 through 0.9.2 (`0.9.x`) | Retained API; [runtime redesign migration guide](/docs/runtime-redesign-migration) |
| 0.5.0 | Servers 0.10.0 through 0.13.1 | Retained API. See the [Server 0.10 and Client 0.5 migration guide](/docs/server-0-10-and-client-0-5-migration) |
| 0.5.1 | Servers 0.10.0 through 0.13.1 | Adds policy-denial details, request options, lifecycle bounds, and the configured interaction mode |
| 0.5.2 (JavaScript/TypeScript) | Servers 0.10.0 through 0.13.1 | Same API as 0.5.1, with a 16 MiB HTTP/2 receive window |
| 0.5.2 (.NET and Python) | Servers 0.10.0 through 0.13.1 | Previous .NET API. Python 0.5.3 keeps the same operations and inputs. Check [Optional Inputs](#optional-inputs) and [Python Enum Corrections](#python-enum-corrections). |
| 0.5.3 (JavaScript/TypeScript) | Servers 0.10.0 through 0.13.1 | Previous JavaScript/TypeScript API for Node.js 20.19.0 or later. See [JavaScript Module Loading](#javascript-module-loading). |
| 0.5.3 (Python) | Servers 0.10.0 through 0.13.1 | Previous Python API. See [Python Startup and Discovery Diagnostics](#python-startup-and-discovery-diagnostics). |
| 0.6.0 (.NET) | Servers 0.10.0 through 0.13.1 | Previous .NET API. Rebuild applications built against 0.5.2. See [Breaking Changes in .NET 0.6.0](#breaking-changes-in-net-060). |
| 0.6.0 (JavaScript/TypeScript) | Servers 0.10.0 through 0.13.1 | Previous JavaScript/TypeScript API. Check the Node.js range under [JavaScript Module Loading](#javascript-module-loading) and the [Optional Inputs](#optional-inputs). |
| 0.6.0 (Python) | Server 0.14.0 | Earlier Python API with object references. Check list annotations and [nested values](#check-required-values-before-dispatch). |
| 0.7.0 (.NET) | Server 0.14.0 | Earlier .NET API with object references. Rebuild with `MachineId`. |
| 0.7.0 (JavaScript/TypeScript) | Server 0.14.0 | Earlier JavaScript/TypeScript API with object references. See [client runtimes](/docs/getting-started/prerequisites). |
| 0.7.0 (Python) | Server 0.14.0 with compatibility 4.1 | Current Python reference. Uses [item references](#use-item-references). |
| 0.8.0 (.NET and JavaScript/TypeScript) | Server 0.14.0 with compatibility 4.1 | Current .NET and JavaScript/TypeScript references. Use [item references](#use-item-references). |

The [public compatibility matrix](https://github.com/spatialanalyzer/briosa/blob/main/compatibility/matrix.json) records the tested package identities and their fake-SDK scenarios, distinguishing published artifacts from development candidates. This is compatibility evidence, not licensed validation of every MP operation. Preserve legacy installations until their consuming applications migrate. `BRIOSA_SERVER_PATH` requires explicit opt-in; prefer per-application selectors.
The product guides, installation instructions, release status, and MP catalog
remain unversioned so they can describe current availability across products.

Documentation publication does not promote a product to v1.0 or change its
validation status. Release availability, API implementation, runtime admission,
and validation evidence are separate claims.
