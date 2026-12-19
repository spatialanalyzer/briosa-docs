---
title: Windows Deployment
---

# Windows Deployment

Use [Briosa Installer](/install) to manage server packages, including installation,
verification, repair, and removal. That guide also records current download
availability. This page covers the server package layout, manual extraction,
diagnostics, and startup.

Installer 0.3.0 also registers committed products in the 64-bit Windows Registry.
Use its registration rescan for existing custom stores. Registry entries are
discovery hints backed by receipts; they never select a machine-wide default.
See [Compatible Side-by-Side Installations](./installation-selection) for the
new client selection contract and migration guidance.

Each Briosa release archive contains a self-contained .NET 10 Windows x64
product for one exact SpatialAnalyzer target. Check the version and target
in the ZIP name before you extract it.

```text
briosa-0.14.0-sa-<exact-sa-target>-win-x64.zip
```

The [signed public catalog](https://briosa.dev/downloads) includes
Installer 0.4.2 and Servers 0.13.1 and 0.14.0 for SA `2024.1.0508.5` and
`2026.1.0529.7`. Choose your target in [Briosa Installer](/install). If your
catalog or mirror lacks Server 0.14.0, download the matching ZIP, checksum
and provenance from the
[Server 0.14.0 assets](https://github.com/spatialanalyzer/briosa/releases/tag/v0.14.0).

Server 0.14.0 works with .NET and JavaScript/TypeScript 0.7.0 and 0.8.0 and
Python 0.6.0 and 0.7.0. Keep Server 0.13.1 for .NET and JavaScript/TypeScript 0.6.0 and
Python 0.5.3. Client 0.4.0 needs Server 0.9.x. Both 0.14.0 packages
include `Briosa.Cli.exe`. Use the CLI from the same release as the server.

Schema-3 packages require Installer **0.3.0** or later. Manual extraction
does not create a package-store receipt, and clients do not find the folder
automatically. Use Installer for discovery or
[select the extracted ZIP](./installation-selection#select-an-extracted-zip)
by its absolute path in each application.
If you use gRPC directly, see [Protocol Artifacts](./protocol-artifacts).

The archive does not contain SpatialAnalyzer, its installer, software
development kit (SDK) executable, original type library, license material, or
vendor documentation.

From Server 0.10.1, `licenses/README.md` and `licenses/index.json` in the
archive list the included third-party components, versions, copyright
attributions, licenses, and notices. The Microsoft runtime files listed under
`perFileLicenses` carry Microsoft's terms and fall outside Briosa's Apache-2.0
license; the archive includes both applicable texts, the .NET Library License
and the Windows SDK License. From Server 0.11.0 for SpatialAnalyzer (SA) `2026.1.0529.7` and from Server
0.13.0 for SA `2024.1.0508.5`, the package also lists the two third-party
assemblies used by the Model Context Protocol (MCP) server
(`ModelContextProtocol.Core` `2.4.0` and
`Microsoft.Extensions.AI.Abstractions` `10.11.0`). The Server 0.10.0 packages
omit these notices. If you still use 0.10.0, upgrade to a release that
matches your [client](./installation-selection).

## Verify and Extract

<Steps>

1. Verify the ZIP against its adjacent `.sha256` file.
2. Extract the complete top-level directory.
3. Keep the server, worker, command-line interface (CLI) (`Briosa.Cli.exe`, in SA `2026.1.0529.7` from Server `0.11.0` and in SA `2024.1.0508.5` from Server `0.13.0`), and approved interop assembly together.
4. Run `./Briosa.Server.exe diagnostics` before startup.
5. If a client starts this server, [select the extracted ZIP](./installation-selection#select-an-extracted-zip) in that application. Check that its version pin and any worker override match this folder.

</Steps>

Keep the full path of the extracted directory holding `Briosa.Server.exe` at
175 characters or fewer so every packaged file stays within the 260-character
Windows path limit. Deeper directories are not supported: Windows, and the .NET
process start that Briosa uses for its worker and the Control Center app, can
fail there. In Server `0.13.0` and later (both targets), the five Briosa
executables (`Briosa.Server.exe`, `Briosa.Worker.exe`, `Briosa.Cli.exe`,
`Briosa.ControlCenter.exe`, and `desktop/Briosa.ControlCenter.App.exe`) declare
`longPathAware=true`; both packaged copies of Microsoft's bundled
`createdump.exe` do not. Where Windows `LongPathsEnabled` is set to `1`, this
keeps the .NET host from writing extra error lines naming the package directory
to standard error when `Briosa.Cli.deps.json` reaches 260 characters. (In Server
`0.12.0` and earlier on SA `2026.1.0529.7`, paths reaching 260 characters could
produce extra .NET host lines on standard error.)

Offline diagnostics report safe build coordinates and package-layout checks.
They do not activate COM, connect to SpatialAnalyzer, or expose paths,
hostnames, license information, or raw diagnostics.

## Start Securely

The package binds cleartext HTTP/2 to `127.0.0.1:50051` by default:

```powershell
./Briosa.Server.exe
```

Keep the endpoint loopback-only. The baseline has no remote client
authentication, per-operation authorization, or TLS configuration. Deploying
Briosa beside SpatialAnalyzer on another machine and connecting to it securely
is [planned for a future release](https://github.com/spatialanalyzer/briosa/issues/156),
not supported by current releases or the v1 contract.

The packaged `appsettings.json` admits operations through the `standard`
[admission profile](./operation-admission.md). Server 0.10.0 and later refuse to start
when it finds the retired `Briosa:Security:Operations:Allow` or `Deny` arrays,
or no `Profile`.

In Server `0.13.0` and later (both targets), `Briosa.Server.exe` builds all 25
generated protocol descriptors on one thread before creating its web host,
preventing a concurrent first-request static cache race in `Google.Protobuf`
`3.36.2` (`Briosa.Server.exe diagnostics` skips this step and is unaffected). If
descriptor initialization fails, the server fails closed before binding its
listener and names the failing type. This adds about 1 second to server
start-up: in unsigned before-and-after measurements on SA `2026.1.0529.7` (15
fresh-process runs per build, alternating between the two builds, on one Windows
machine, Desktop off, console
logging off, to the loopback listener), median start-up rose from **1,018 ms to
2,033 ms**; in separate signed `0.13.0` package acceptance checks on the same
machine (5 alternating fresh-process samples per target, measured with
different boundaries and not subtracted from the unsigned run), absolute
medians were **2,046 ms** on SA `2026.1.0529.7` and **2,047 ms** on SA
`2024.1.0508.5`. Default startup timeouts in `0.5.x` clients (`120 s`) and
Control Center (`20 s`) need no change, but review custom launch scripts that
enforce a short start-up timeout around 1 to 2 seconds.

## Startup Refusals

Server 0.13.1 and later validate the effective configuration and bind the endpoint
before reporting that the server is listening. If either step fails, the server
writes one line to standard error, with no stack trace, and exits with one of
these codes.

| Exit Code | Cause | Next Step |
| --- | --- | --- |
| `2` | A setting is malformed or out of range, or a configuration file cannot be read. The line names the setting where it can and never repeats the configured value. | Correct the setting or the file, then start the server again. |
| `3` | The server could not listen on its configured endpoint, usually because another program, such as another Briosa server, is using the port. | Stop that program, or set `Briosa:Endpoint:Port` to a free port, then start the server again. |

These codes apply to starting the server. The `diagnostics` command keeps its
own exit codes.

Server 0.13.1 and later also check two settings more strictly at startup.

- `Briosa__Worker__MaxRetainedWorkMiB` must be a decimal integer from 1
  through 1024. Hexadecimal values are refused.
- Each logging level filter must hold one level name.

Once the server has read its logging settings, a refusal is also recorded as a
`StartupFailed` event (`1002`) in each enabled log destination. An unreadable
configuration file, or an invalid Control Center, logging or telemetry
setting, is reported on standard error only. Control Center shows the reason
for a server it started, and for a monitored server that refused to start
after reading its Control Center settings.

Servers 0.10.0 through 0.13.0 use exit code 2 only for invalid observability
settings and never report 3. See the target Windows x64 package guides for
[SA `2026.1.0529.7` (v0.14.0)](https://github.com/spatialanalyzer/briosa/blob/v0.14.0/targets/2026.1.0529.7/docs/operations/windows-package.md#startup-refusals)
and
[SA `2024.1.0508.5` (v0.14.0)](https://github.com/spatialanalyzer/briosa/blob/v0.14.0/targets/2024.1.0508.5/docs/operations/windows-package.md#startup-refusals).

## Protocol Descriptor

From Server 0.10.2, each Windows server package includes
`descriptor/briosa.protoset`, a Buf protobuf descriptor set (`FileDescriptorSet`)
of every service and message the server's protocol defines. It is unsigned
first-party data verified by `files.sha256` and is byte-identical to
`descriptor/briosa.protoset` in the protocol artifact for the same release.

Packaged servers do not enable gRPC server reflection, so tools such as
[`grpcurl`](https://github.com/fullstorydev/grpcurl) can pass the bundled
descriptor from the package directory instead:

```powershell
grpcurl -plaintext -protoset descriptor/briosa.protoset 127.0.0.1:50051 list
grpcurl -plaintext -protoset descriptor/briosa.protoset -d '{}' 127.0.0.1:50051 briosa.DiscoveryService/ListCapabilities
```

The descriptor describes the schema only, regardless of server configuration;
`ListCapabilities` reports which operations the running server admits and sets
each entry's `mp_step` to its exact SpatialAnalyzer Measurement Plan (MP) command name. The
descriptor carries few comments; use the [protocol artifact](./protocol-artifacts.md)
to generate a client. Building server packages from source requires
[Buf](https://buf.build) on `PATH` (or via `-BufPath`); users installing
released packages do not need Buf.

## Briosa CLI and MCP Server

`Briosa.Cli.exe` sits beside `Briosa.Server.exe` on the same bundled .NET
runtime and ships in the SA `2026.1.0529.7` Windows package starting with
Server `0.11.0`, and in the SA `2024.1.0508.5` Windows package starting with
Server `0.13.0` (Server `0.12.0` and earlier for SA `2024.1.0508.5` do not
include `Briosa.Cli.exe`). It provides a JavaScript Object Notation (JSON) CLI
and a local standard input and output (stdio) MCP server (`Briosa.Cli.exe mcp`)
that attaches to an already-running local Briosa server and runs read-only MP
operations only. Starting with Server `0.12.0` on SA `2026.1.0529.7` and Server
`0.13.0` on SA `2024.1.0508.5`, it includes read-only lifecycle status by
default and opt-in SDK and owned-application lifecycle controls
(`--allow sdk-lifecycle` and `--allow application-lifecycle`); it still never
starts or stops `Briosa.Server.exe`. `Briosa.Cli.exe` and `Briosa.Cli.dll`
carry Briosa's Authenticode signature in signed releases; the two third-party
MCP assemblies (`ModelContextProtocol.Core.dll` and
`Microsoft.Extensions.AI.Abstractions.dll`) are not signed by Briosa.

On SA `2024.1.0508.5` and `2026.1.0529.7`, the packaged CLI and MCP server
each read a new plane fit once in [separate licensed checks](https://github.com/spatialanalyzer/briosa/issues/616)
of the matching Server `0.14.0-dev.2` package. Each returned the requested
partial result and warned about the unavailable lists. This covers that
read only. No licensed CLI or MCP check has run against the signed
Server 0.13.0 or 0.13.1 packages on either target. The signed 0.14.0
packages have [their own checks](/docs/releases#validation-of-server-0140).

Licensed lifecycle checks on signed Server `0.12.0` covered
core paths on SA `2026.1.0529.7`. Licensed lifecycle coverage on
SA `2024.1.0508.5` is [tracked separately](https://github.com/spatialanalyzer/briosa/issues/534).
See
[Briosa CLI and MCP Server](./cli-and-mcp.md),
[Lifecycle Control for Agents](./agent-lifecycle-control.md#current-validation-status),
and the target Windows x64 package guides for
[SA `2026.1.0529.7` (v0.14.0)](https://github.com/spatialanalyzer/briosa/blob/v0.14.0/targets/2026.1.0529.7/docs/operations/windows-package.md#briosa-cli-and-mcp-server)
and
[SA `2024.1.0508.5` (v0.14.0)](https://github.com/spatialanalyzer/briosa/blob/v0.14.0/targets/2024.1.0508.5/docs/operations/windows-package.md#briosa-cli-and-mcp-server).

## Worker Time Bounds

The server chooses each request's execution budget from its operation's
duration class. An admitted request whose option turns on operator user
interface (UI) receives
the longer of the configured interactive budget and the operation's reviewed
budget. For example, a 60-minute `long_running` budget survives a 30-minute
`interactive` setting. Each value is a .NET `TimeSpan` (`hh:mm:ss`); the server
refuses to start, naming the key, when a value is malformed, not positive, or
above its maximum.

| Configuration Key (Environment Variable Form) | Bounds | Default | Maximum |
| --- | --- | --- | --- |
| `Briosa__Worker__ExecutionWatchdogTimeout` | Execution of `quick` operations | 30 seconds | 10 minutes |
| `Briosa__Worker__LongRunningExecutionWatchdogTimeout` | Execution of `long_running` operations | 10 minutes | 2 hours; not shorter than the quick budget |
| `Briosa__Worker__InteractiveExecutionWatchdogTimeout` | Execution of `interactive` operations | 30 minutes | 8 hours; not shorter than the quick budget |
| `Briosa__Worker__ReadinessProbeTimeout` | The execution-readiness probe, and the interaction mode step when one is configured, after a connect or after a start or recovery whose worker reports an attached SDK | 30 seconds | 10 minutes |
| `Briosa__Worker__StartupTimeout` | Worker launch, COM activation, `ConnectEx`, and Connect's application association | 10 seconds | 5 minutes |
| `Briosa__SpatialAnalyzer__ApplicationStartupTimeout` | `LaunchSpatialAnalyzer`'s wait for the application window | 30 seconds | 10 minutes |
| `Briosa__SpatialAnalyzer__ApplicationShutdownTimeout` | `CloseOwnedSpatialAnalyzer`'s wait for the owned application to exit | 30 seconds | 10 minutes |

A Connect takes up to twice `StartupTimeout` plus `ReadinessProbeTimeout`, plus
fixed 5-second cleanup bounds: 60 seconds to a typed failure at the defaults.
When an execution budget expires after dispatch, the server terminates the
worker and reports a watchdog timeout whose outcome is unknown; the command is
never replayed.

A caller deadline or cancellation stops that caller from waiting; it does not
prove that synchronous COM work stopped. A request that is still queued when its
caller cancels is abandoned and never executed. An accepted start, connect,
reconnect, recovery, or launch continues under its own bound even if the caller
stops waiting. If Briosa reports operator recovery required, establish a clean
SpatialAnalyzer/SDK ownership state before restarting.

A graceful server shutdown (such as Ctrl+C or **Stop server** in Control
Center) lets accepted lifecycle work finish and then stops the worker. At the
default settings, the host allows 105 seconds for that shutdown:
`ApplicationStartupTimeout` (30 s), plus the longest accepted SDK exchange
(Connect, 60 s), plus worker teardown (15 s). The host’s shutdown window starts
when shutdown begins. Time spent waiting for an in-flight MP command counts
against that window. The command retains its own execution budget, which adds
no time to the host’s allowance. If the command outlasts the window, the host
reports a shutdown failure, finishes draining the command, stops the worker,
and exits with an error.

From Server 0.10.1, the server publishes the allowances that follow from these
settings in `GetServerInfo` as `lifecycle_bounds`, in milliseconds, including
the host shutdown bound. Starting with 0.5.1, the first-party clients size an unset
startup timeout from them, and Control Center waits for the published shutdown
bound plus 5 seconds after **Stop server** (110 seconds at the defaults). See
[Server Discovery](/api/grpc/sa-2026.1.0529.7/discovery#lifecycle-bounds-and-interaction-mode).

## Request and Result Sizes

A request message can be up to 64 KiB (65,536 bytes). gRPC rejects a larger
request with `RESOURCE_EXHAUSTED` before Briosa runs it, and a request whose
worker JSON is over 64 KiB fails with a typed `INVALID_ARGUMENT` validation
error and does not start. From Server 0.10.1, one result can be up to 1 MiB
(1,048,576 bytes) in the worker's JSON encoding; Server 0.10.0 allowed 64 KiB.
When a result is too large, the MP command has already run and the call fails
with `DATA_LOSS`, disposition `COMPLETED`, and replay guidance
`DO_NOT_REPLAY`. Running it again repeats the command, so split the work into
smaller results. The first-party clients accept results up to this
limit without extra configuration. See the [HTTP/2 limits after large responses](/docs/releases#known-issue-a-javascript-call-can-occasionally-receive-no-reply).
A client you build from the published
protocol needs a receive limit of at least 4 MiB.

## SpatialAnalyzer Interaction Mode

Job state or an argument value can make SpatialAnalyzer open a blocking dialog
even when no caller asked for UI, such as a wildcard selection that matches
nothing. The dialog holds the MP, and with it the single SDK worker, until
someone dismisses it. `Briosa__SpatialAnalyzer__InteractionMode` sets
SpatialAnalyzer's interaction mode for Briosa:

| Value | Effect |
| --- | --- |
| `Unchanged` (default) | Briosa never sets the mode. SpatialAnalyzer keeps the mode it has. |
| `Silent` | Recommended for unattended stations. SpatialAnalyzer shows the fewest dialogs. |
| `Automatic` | SpatialAnalyzer's middle setting. |
| `Manual` | SpatialAnalyzer's most interactive setting. |

With any value other than `Unchanged`, each SDK generation applies the mode
after its readiness probe accepts the connected SA identity and before it
reports ready (when the probe holds an attachment back, no interaction-mode
command is sent). SpatialAnalyzer keeps the
mode across restarts and has no getter, so Briosa cannot restore the operator's
previous mode. In the licensed probe sessions, `Silent` turned each observed
blocking dialog into an immediate MP failure while operator prompts still
worked; those are observations of bounded sessions, not vendor guarantees.
From Server 0.10.1, the server reports the configured value in `GetServerInfo`
as `configured_spatial_analyzer_interaction_mode`, whether or not
SpatialAnalyzer is connected. It is the configured value, never a reading of
SpatialAnalyzer's current mode.

At an MP watchdog, readiness-probe, or interaction-mode timeout, Briosa
reports `sa-modal-dialog-open` if it can identify a visible standard modal
dialog of the single exact-target SpatialAnalyzer process (it reads no window
text and sends no input). When it cannot observe that process, for example
when SpatialAnalyzer runs from another path or multiple exact-target
instances are running, the generic timeout diagnostic remains. An affected MP
operation carries `OperatorInterventionRequired` guidance. Read and dismiss
the dialog in SpatialAnalyzer before recovering the SDK; Briosa never
dismisses a dialog. Licensed probe observations cover the zero-match and
missing-chart MP stalls and `Silent` suppressing those triggers on both
targets; they do not establish detection for every dialog or licensed
execution of the readiness-timeout path.

For the full package guide, use the authoritative Windows guides for
[SA `2026.1.0529.7` (v0.14.0)](https://github.com/spatialanalyzer/briosa/blob/v0.14.0/targets/2026.1.0529.7/docs/operations/windows-package.md)
and
[SA `2024.1.0508.5` (v0.14.0)](https://github.com/spatialanalyzer/briosa/blob/v0.14.0/targets/2024.1.0508.5/docs/operations/windows-package.md).
