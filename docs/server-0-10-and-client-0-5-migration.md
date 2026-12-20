---
title: Server 0.10 and Client 0.5 Migration
description: Move an application from client 0.4.0 and Server 0.9.x to client 0.5.x and Server 0.13.1.
---

# Server 0.10 and Client 0.5 Migration

Server 0.10.0 and the exact-target .NET, Python, and JavaScript 0.5.0 clients
introduce breaking changes for both SpatialAnalyzer (SA) targets.
Several changes break callers on purpose: the default operation admission is
narrower, some request defaults changed, nine operations are gone, and inputs
the server always required became required in the 0.5.0 signatures. Most
breaks surface as compile or type errors rather than at run time.

:::note[Choose the matching client for Server 0.13.1]

Server 0.13.1 is a compatible update to Servers 0.10.0 through 0.13.0 and works
with the same client versions (including automatic runtime verification of the
connected SpatialAnalyzer version on both targets from 0.12.0, `Briosa.Cli.exe`
and its local MCP server with opt-in lifecycle commands in both target packages
from 0.13.0, consistent lifecycle caller-cancellation reporting, long-path
awareness on the five Briosa executables, and start-up protocol descriptor
initialization).
For applications that need these client versions, upgrade from Server
0.10.0 to 0.13.1. The Server 0.10.0 Windows packages omit the notices for
third-party components they ship, and Server 0.10.1 and later include them under
`licenses/`. Install .NET 0.6.0, Python 0.5.3, or JavaScript/TypeScript 0.6.0.
.NET 0.6.0 has breaking changes for applications built with 0.5.2, and
JavaScript/TypeScript 0.6.0 accepts fewer Node.js versions than 0.5.x. See
[Release Status](/docs/releases) before you install either. Review the [Python enum corrections](/docs/releases#python-enum-corrections)
before repeating earlier work. With Server 0.13.1, .NET 0.5.2 and 0.6.0, Python
0.5.2 and 0.5.3, and JavaScript/TypeScript 0.6.0 can omit unused
relationship lists and the SA 2026 bounding points. Server 0.13.0
and earlier compatible servers still require all four relationship
lists and the SA 2026 bounding points. See [Optional Inputs](/docs/releases#optional-inputs),
the [Server 0.13.1 release notes](/docs/releases#server-0131)
and the [Server 0.13.0 release notes](/docs/releases#server-0130).

:::

For new applications, see the [Server 0.14.0 migration guide](/docs/releases#server-0140).
The current API references cover that server, .NET and
JavaScript/TypeScript 0.8.0 and Python 0.7.0. .NET and
JavaScript/TypeScript 0.7.0 and Python 0.6.0 also work with it. All of these
clients reject Server 0.13.1 before launch, even if you specify its path.

For the examples below, use the Server 0.12.0 reference in each method's
history. Servers 0.13.0 and 0.13.1 use the same protobuf and public API
schemas. Select .NET or JavaScript/TypeScript 0.6.0 or Python 0.5.3 in
the client history. Earlier versions remain available there too.

See the migration notes for
[.NET](https://github.com/spatialanalyzer/briosa-dotnet/blob/main/docs/client-0.5-migration.md),
[Python](https://github.com/spatialanalyzer/briosa-py/blob/main/targets/2026.1.0529.7/README.md#upgrading-to-050-server-010x),
and [JavaScript/TypeScript](https://github.com/spatialanalyzer/briosa-js/blob/main/docs/client-0.5-migration.md).

## Upgrade the Client and Server Together

All published 0.5.x clients and .NET and JavaScript/TypeScript 0.6.0 work with
Servers 0.10.0 through 0.13.1. Those clients check the exact SA target
and compatibility before launch and reject Server 0.9.x and earlier.
Client 0.4.0 requires Server 0.9.x and rejects Server 0.10.0 and later.
Install Server 0.13.1 beside 0.9.2 for each exact target, and keep 0.9.2 until
every application that uses client 0.4.0 has migrated. A server minor release
can keep the same compatible client versions, as Servers 0.11.0, 0.12.0, and
0.13.0 do, or it can
require a client upgrade. To roll an application back, select the 0.9.2 and
0.4.0 pair explicitly; a rollback never replays Measurement Plan (MP) work.
See [installation selection](/docs/deployment/installation-selection).

First-party clients are not required: direct gRPC applications regenerate their
bindings from the Server 0.13.1 (or 0.13.0 / 0.12.0 / 0.11.0 / 0.10.2)
[protocol artifact](/docs/deployment/protocol-artifacts) of the exact target.
Bindings generated from the 0.10.0 through 0.13.0 artifacts also work with
Server 0.13.1.

## Configure Operation Admission

Server 0.10.0 admits operations through a named profile instead of the indexed
`Briosa:Security:Operations:Allow` and `Deny` arrays, which now stop the server
at startup. The packaged default, `standard`, admits document automation but no
longer admits device sessions, device configuration and motion (`device`),
external IO, code execution and file deletion (`full`), operator user interface
(UI) (the interactive opt-in), or exclusive workflows (nothing admits them).
[Operation Admission](/docs/deployment/operation-admission) explains the
profiles, the interactive opt-in, and the configuration that keeps the previous
behavior as closely as possible. Each operation's API page shows the profiles
that admit it.

Discovery reports the resolved profile, a value-free policy fingerprint, and
each operation's risk flags, duration class, validation status, and admission.
Compare the fingerprint only for equality. To see why an operation is
unavailable, ask for the denied operations as well:

| Client | Denied-Operations Listing |
| --- | --- |
| .NET | `GetDeniedOperationsAsync()`, which returns `BriosaDeniedOperationListing` with `AdmissionProfile`, `PolicyFingerprint`, and `Operations` |
| Python | `list_capabilities(include_denied=True)`, which returns a `BriosaCapabilityListing` with its admitted and denied views |
| JavaScript/TypeScript | `listCapabilities({ includeDenied: true })` |

A denied entry never becomes callable. The clients take admission from the
server and never recompute it or pre-validate request options.

**Replay safety.** The 11 surviving `Make*RuntimeSelect` operations on each
target moved from replay safety `Safe` to `Unsafe`, because replaying one
prompts the operator again. An operation whose replay safety is `Unknown` or
`Unspecified` is denied as unreviewed (`operation-risk-unreviewed`) under every
setting.

## Send Old Request Defaults Explicitly

These request defaults changed. Five measurement operations now measure
immediately, and Auto Measure Points starts automatically, so none of them
waits for the operator. Three defaults wait for completion or arrival, and CAD
import skips its missing-component prompt. The server denies the old values of
the measure, start, and prompt options without the interactive opt-in, and
denies the non-waiting values under every setting:

| Operation | Field | Old Default | New Default |
| --- | --- | --- | --- |
| `instrument_operations.measure_single_point_here` | `measure_immediately` | `false` | `true` |
| `instrument_operations.configure_and_measure` | `measure_immediately` | `false` | `true` |
| `instrument_operations.measure_existing_single_point` | `measure_immediately` | `false` | `true` |
| `instrument_operations.measure_existing_single_point_and_compare` | `measure_immediately` | `false` | `true` |
| `instrument_operations.measure_existing_single_point_manual_guide` | `measure_immediately` | `false` | `true` |
| `instrument_operations.auto_measure_points` | `auto_start` | `false` | `true` |
| `instrument_operations.auto_measure_specified_geometry` | `wait_for_complete` | `false` | `true` |
| `robot_operations.move_robot_machine_to_frame` | `acknowledge_arrival` | `false` | `true` |
| `robot_operations.move_robot_machine_to_named_destination` | `acknowledge_arrival` | `false` | `true` |
| `file_operations.direct_cad_access` | `prompt_on_missing_components` | `true` | `false` |

The clients use the language's naming for these fields, such as
`measureImmediately` in .NET and JavaScript.

## Replace Removed Operations

Server 0.10.0 and client 0.5.0 remove nine operations from both exact targets.
Eight failed to produce a usable result in licensed testing; the ninth could not
be verified. Their client
methods, protobuf messages, and the `CircleLineMode`, `MirrorFramePlane`, and
`MeshOrientationType` value types are gone, so code that used them stops
compiling. Their API pages remain, explain the removal, and link to the
contract that Server 0.9.2 and client 0.4.0 serve.

| Operation | Why It Was Removed | Instead |
| --- | --- | --- |
| Delete Cloud Points by X Y Z Range | With bounds set, SpatialAnalyzer returned MP code -1 on both targets and deleted no points. | No X Y Z box delete replaces it. Delete Cloud Points by Radial Distance from Points deletes by distance instead; its semantics differ, and a licensed session validated it on both targets for one cloud and one point. |
| Mirror Object(s) | SpatialAnalyzer returned MP code -1 on both targets. | No replacement. |
| Construct Circles (Lines) From Surfaces | SpatialAnalyzer returned MP code -1 for both modes on both targets. | No replacement. |
| Set Callout View Properties | SpatialAnalyzer returned MP code -1 on both targets. | Set Default Callout View Properties remains. |
| Make a Callout View Ref List - WildCard Selection | The callout view list could not be read back. | Make a Collection Item Name Reference List - WildCard Selection with the callout-view item type, which has not been observed on a licensed run. |
| Add Collection Instruments to a Ref List - WildCard Selection | The instrument list could not be read back. | Build the reference list in the client. |
| Construct Polygonized Surface from Point Clouds | SpatialAnalyzer reported an improper argument and the worker stalled. | No replacement. |
| Make a Collection Vector Group Name Ref List - Runtime Select | The selected vector groups could not be read back. | No replacement. |
| Make a Vector Name Ref List - Runtime Select | No operator could complete its selection in a licensed session, so it is unverified. It can return in a later compatible server release once a licensed session verifies it. | Build the list in the client, or use Make a Vector Name Ref List From a Vector Group. |

## Pass Inputs the Server Requires

**Optional with no default.** Omitting the chart template, UI profile file,
either bounding-plane name, fit seed, or USMN nominals group skips its setter.
Explicit empty values are rejected for the first four categories; for USMN, an
explicitly empty nominal object name is sent blank, and an empty
`excluded_groups` list skips its setter:

- Create Chart from Vector Group: the template chart name. A name that matches
  no chart can open a blocking SpatialAnalyzer dialog.
- Set User Interface Profile: the profile file name.
- Fit Geometry to Point Group, Fit Geometry to Points, and Fit Geometry to
  Point Group Projected to Plane: the starting condition geometry.
- Construct Planes Bounding Point Group: the resulting plane names, for which
  SpatialAnalyzer then uses its default names.
- Locate Instruments (USMN): the nominals group (omitted when absent; an
  explicitly empty nominal object name is sent blank, as SpatialAnalyzer
  documents for no nominals group) and `excluded_groups` (an empty list skips
  its setter instead of being rejected).

**Required.** The server now rejects an omission that earlier releases sent as
`0`, `false`, or an empty string, before any SA call:

- scale factors, robot joints, observation and vector indexes, and the robot
  machine parameter value;
- names and patterns of delete operations, which must also not be empty or
  whitespace;
- the scalar parameters of Set Robot Machine Model Link Parameters;
- `set_automatically` of Set Instrument Weather Setting. The temperature,
  pressure, and humidity are required only when it is `false`; when it is
  `true`, SpatialAnalyzer ignores them.

**Check the server version before omitting lists.** In .NET 0.5.2 and 0.6.0, in
Python 0.5.2 and 0.5.3, and in JavaScript/TypeScript 0.6.0,
the signatures allow you to leave out individual lists for Set Relationship
Associated Data and the bounding points for Extract Geometry From Point Clouds
on SA 2026. Server 0.13.1 accepts those omissions when you supply at least
one association list. Server 0.13.0 and earlier compatible servers reject
them, so keep supplying all four association lists and the bounding points
there. You can already omit the template for Make New SA Report.
JavaScript/TypeScript 0.5.x requires the template, the lists and the
bounding points. See [Optional Inputs](/docs/releases#optional-inputs).

**Required in the clients.** Client 0.5.0 made the server's required inputs
explicit on both targets. The clients no longer fill in an identity transform,
default settings or an empty list for the inputs below. Omitting one causes a
compile error, a type error or a client argument error before dispatch.

- the relationship tolerance and constraint. The clients offer a named
  all-disabled value (`NoLimits`, `NO_LIMITS`, `noLimits`) that you pass
  explicitly;
- the robot machine parameter name;
- every member of `FilterProximitySettings`. The distances are in the job's
  units, so the clients assume none of them;
- the quick fit's other objects and the four Feature Inspection Auto Filter
  lists, which the server rejects when empty;
- transforms that earlier .NET overloads filled with an identity transform.
  Those overloads are gone; .NET adds `Transform.Identity` for callers who want
  the identity.

When you pass `ReportOutputOptions`, name exactly one destination, an external
path or an embedded file. An explicit `0`, `false`, or empty value is still
sent as given. On Server 0.10.2 and later, a field-validation failure also sets
`OperationError.request_validation` naming the first rejected protobuf field
path and constraint (for example `REQUIRED` for an absent required scalar); see
[When a Request Fails Validation](/docs/concepts/execution-outcomes#when-a-request-fails-validation).

## Handle Partial Success

SpatialAnalyzer reports MP code `4` when a command did its work but not its
full intended effect. Server 0.10.0 reports it as a completed success with its
outputs when all of them are retrieved, and the clients never retry it. Do not
replay the call to change its outcome. Four operations keep code `4` as an MP
failure: `construct_point_from_survey_target_center`, `open_sa_file`,
`open_template_file`, and `set_report_options_for_object`. Their documentation
says the work was not done, except that the SA 2024.1.0508.5 documentation
doesn't list code `4` for the two open-file commands; they keep the failure
mapping there too, because a false success would discard the open job.

Return types do not change. To see whether a call fully or partly succeeded,
pass the per-call observer: `onMpCompletion` before the `CancellationToken` in
.NET, the keyword-only `on_mp_completion` in Python, or `onMpCompletion` in
JavaScript's `BriosaCallOptions`. Eleven JavaScript `gdtOperations` methods
that took no call options in 0.4.0, such as `makeFeatureChecks`, now take them
too; existing calls are unchanged. A .NET caller that passed its cancellation
token positionally must now name it. Every client checks each MP success,
observed or not, and reports a success without valid MP details as a protocol
error. See [Understand MP Command Results](/docs/concepts/execution-outcomes#when-a-command-partly-succeeds).

## Update Failure Handling

- **Software development kit (SDK) call faults.** The new failure kind `SdkCallFaulted` reports an
  exception from the SA SDK, with the phase in the execution disposition. It
  replaces the interim Server 0.9.2 mappings, such as `Internal` for a fault
  before `ExecuteStep`.
- **MP details on failures.** The operation errors carry the MP execution
  details: .NET `BriosaOperationException.MpExecution`, Python
  `OperationFailure.mp_execution`, and JavaScript
  `BriosaOperationError.mpExecution`. If an output can't be retrieved after
  code `4`, the call fails and the observer doesn't run. The kind is
  `SdkCallFaulted` when an output getter threw, and `OutputRetrievalFailure`
  when a getter returned no usable value or the worker couldn't deliver the
  result. With either kind, the MP details keep `PartialSuccess` with code `4`.
  Their output retrievals are the per-output states the server reports, which
  don't always identify the getter that failed.
- **Blocking dialogs.** At an MP watchdog, readiness-probe, or
  interaction-mode timeout, Briosa reports diagnostic `sa-modal-dialog-open`
  when it can identify a visible blocking dialog of the single exact-target
  SpatialAnalyzer process (otherwise the generic timeout diagnostic remains);
  an affected MP carries operator-intervention guidance. Dismiss the dialog
  before recovering the SDK. See
  [SpatialAnalyzer interaction mode](/docs/deployment/windows#spatialanalyzer-interaction-mode).
- **Lifecycle cancellation.** The lifecycle failure kinds gain
  `CALLER_CANCELLED` and `CALLER_DEADLINE_EXCEEDED`. An accepted lifecycle
  transition continues detached after its caller stops waiting, so refresh
  state after a cancelled lifecycle call, and treat
  `*-lifecycle-transition-in-progress` as refresh and retry later. See
  [lifecycle timeouts](/docs/concepts/client-lifecycle#timeouts-and-overlapping-calls).
- **Transport codes.** A transport failure without a typed detail now has the
  code `transport-` plus the gRPC status in lower kebab case, in every client.
  .NET changes its `grpc-<Status>` codes, for example `grpc-DeadlineExceeded`
  to `transport-deadline-exceeded`; Python and JavaScript already used this
  form.
- **Queued work.** A request still queued when its caller cancels is abandoned
  and never executed.
- **Manual connect.** After a manual connect, take a fresh server snapshot before
  MP calls, so the client sees the new generation's readiness.

## Review Execution Budgets

The single 30-second execution watchdog becomes one budget per duration class:
30 seconds for `quick`, 10 minutes for `long_running`, and 30 minutes for
`interactive` operations. The readiness probe keeps its own 30-second bound.
Operators who raised the old watchdog should review the
[worker time bounds](/docs/deployment/windows#worker-time-bounds).

## Check Corrected Results

The 0.5.0 clients also fix result and request mappings that failed in 0.4.0.
Among them:

- the quick fit's maximum error now maps in .NET and Python;
- the robot machine model link getter now maps its result in .NET and Python;
- the relationship and report-item reference-list getters now return
  collection item names in all three clients;
- eight Python facades that sent one argument twice and never sent another;
- in JavaScript, report output options now reach the server, and the 2D Auto
  Filter operation sends its settings and its own tolerance.

The client migration notes describe these fixes for each language.

## Installer and Examples

Server 0.10.0 through 0.13.1 packages use the same schema-3 distribution format,
so Briosa Installer 0.3.0 or later (use [0.4.2](/install)) installs them beside 0.9.2. The
[Briosa tutorials](https://github.com/spatialanalyzer/briosa-examples) name the
client and server versions they use in their README. Use the versions named by
the tutorial: Client 0.4.0 was tested with Server 0.9.x, and Client 0.5.0 was
tested with Server 0.10.0. A later server is eligible if it matches the exact
SA target, declares support for the client, and satisfies the application's
constraints.
