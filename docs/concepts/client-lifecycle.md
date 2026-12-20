---
title: Manage Briosa, SDK, and SpatialAnalyzer Lifecycles
description: Understand how the Briosa server, SpatialAnalyzer application, and SpatialAnalyzer SDK are managed independently.
---

# Manage Briosa, SDK, and SpatialAnalyzer Lifecycles

Briosa keeps three resources independently manageable:

| Resource | What It Provides | What Stopping It Does Not Do |
| --- | --- | --- |
| Briosa server | The local API and lifecycle control plane | It does not close SpatialAnalyzer |
| SpatialAnalyzer (SA) application | The desktop application that owns your SA data and Measurement Plan (MP) environment | It does not automatically start the SA software development kit (SDK) |
| SpatialAnalyzer SDK | Briosa's isolated path for executing MP commands | It does not close SpatialAnalyzer or stop the public server |

This separation lets you keep the control plane available without starting SA,
restart a failed SDK without restarting Briosa, and leave SpatialAnalyzer open
when your client exits.

:::note[Match the Server and Client]

Choose one row for your exact SpatialAnalyzer release, `2024.1.0508.5` or
`2026.1.0529.7`. Install the server and the package for your language.

| Server | Compatibility | .NET | Python | JavaScript/TypeScript |
| --- | --- | --- | --- | --- |
| [0.14.0](/docs/releases#server-0140) | 4.1 | 0.8.0 | 0.7.0 | 0.8.0 |
| [0.14.0](/docs/releases#server-0140) | 4.1 | 0.7.0 | 0.6.0 | 0.7.0 |
| [0.13.1](/docs/releases#server-0131) | 3.3 | 0.6.0 | 0.5.3 | 0.6.0 |

Use the first row for a new application. Its clients send
[item references](/docs/releases#use-item-references) for 95 inputs and
require compatibility 4.1 or a later 4.x revision. The clients in the second
row send object references and accept 4.0 or a later 4.x revision.

The clients check the target and compatibility before launch. A path or
version pin cannot make a client work with a server outside its row.
Use the [CLI and MCP server](/docs/deployment/cli-and-mcp) or the gRPC
protocol artifact from the same server release.

See [Install the Exact-Target Client](/docs/getting-started/run-the-server#install-the-exact-target-client)
for commands and [installation selection](/docs/deployment/installation-selection)
for side-by-side installations. Applications on client 0.4.0 need Server 0.9.x
until they [migrate](/docs/server-0-10-and-client-0-5-migration).

:::

## Starting the Server Does Not Start SA

Starting `Briosa.Server.exe` manually starts only the local gRPC server. It does
not create an SA SDK instance, launch SpatialAnalyzer, or call `ConnectEx`.

This gives direct gRPC users explicit control over every lifecycle transition.
The server can remain available for status and recovery calls even when neither
the SDK nor SpatialAnalyzer is running.

The current release is local-only. The server listens on loopback, and its SDK
connects to local SpatialAnalyzer with `ConnectEx("localhost", ...)`. Secure
remote Briosa connections are
[planned for a future release](https://github.com/spatialanalyzer/briosa/issues/156).

## The Default Client Startup Is Convenient

The first-party clients provide a default startup procedure for the most common
case. Calling `StartAsync()` in .NET or `start()` in Python and JavaScript:

<Steps>

1. Launches the matching local Briosa server.
2. Starts a new disconnected SA SDK instance.
3. Launches a fresh exact-target SpatialAnalyzer application.
4. Connects the SDK to local SpatialAnalyzer.
5. Verifies runtime identity and MP execution readiness.

</Steps>

The call returns only when MP commands are ready. Startup options can disable
any of the SDK-start, application-launch, or connection phases. This supports
attaching to an eligible application that is already running, starting a
disconnected SDK for later use, launching SA without starting the SDK, or
starting only the Briosa control plane.

When application launch is selected, clients can request a local SA job file,
an instrument quick-start for a new job, or a minimized window. Briosa does not
accept an executable path, arbitrary process arguments, or launch-time MP
execution through the launch RPC. Clients 0.2.0 and later add an exact
SA executable path as per-process server startup configuration; it must pass
the target's file-version check. See
[Side-by-Side Installation Selection](/docs/deployment/installation-selection)
for the new selection options and their release status.

## Explicit gRPC Lifecycle Sequence

Direct gRPC users control the same resources through separate RPCs:

<Steps>

1. Call `StartSpatialAnalyzerSdk` to create Briosa's SDK instance. It starts in
   `RUNNING` and `DISCONNECTED` state.
2. Optionally call `LaunchSpatialAnalyzer` to start a fresh exact-target SA
   application. You can skip this step when an eligible application is already
   running. The request may select one local job file or one quick-start
   instrument and may start the window minimized.
3. Call `ConnectToSpatialAnalyzer`. The SDK calls
   `ConnectEx("localhost", ...)`, verifies the connected runtime, proves the MP
   execution channel, and opens MP admission.

</Steps>

Starting the SDK never launches or connects to SpatialAnalyzer. Launching
SpatialAnalyzer never connects the SDK. A separate connect call is always
required before MP work.

## Choosing the SpatialAnalyzer Application

You may start the matching SpatialAnalyzer release yourself or ask Briosa to
launch its approved exact-target application.

An application you started remains externally owned. Briosa may connect to it,
but will not close it. When Briosa launches SpatialAnalyzer, it retains the
exact process identity so a later explicit close can affect only that process.

Launching a fresh application never closes an existing SpatialAnalyzer or SDK
process. When the server observes an eligible running or ambiguous
SpatialAnalyzer process (or when SDK state prevents launch), launch fails and
requires the user to resolve the conflict; the server can miss processes it
cannot observe and skips scanning for others while it holds an application it
launched. Machine-wide process termination is not part of the current lifecycle
contract.

The SA SDK cannot select an arbitrary local window: the first eligible
SpatialAnalyzer application owns the SDK communication ports. During
`ConnectToSpatialAnalyzer`, the server enforces exact-release identity and
execution readiness separately, and may attempt attachment when the observed
application state is running or ambiguous (leaving `application_generation`
unset if it cannot confirm a single running generation). When using
[`Briosa.Cli.exe`](../deployment/agent-lifecycle-control.md#safety-limits-and-shared-station-rules),
the CLI adds a stricter pre-request refusal when the server reports an
ambiguous or unconfirmed external SpatialAnalyzer.

## Connection and Readiness Are Separate Claims

`ConnectEx` success proves only that the SDK attached to a SpatialAnalyzer
application. On Server 0.12.0 and later (both targets), Connect rejects a known
activated-SDK mismatch before attachment. If `ConnectEx` succeeds, Briosa runs
the connected-SA probe only after establishing an exact activated-SDK match.
Otherwise the SDK can remain attached with MP work unavailable. The bounded
readiness probe (`Make a System String` with `SA Version`, currently
**Provisional**) proves the MP execution channel and reads the connected
SpatialAnalyzer release automatically; on Servers 0.10.x and 0.11.0,
operator-supplied connected-SA evidence was required before the probe ran.

MP methods become available only when the SDK reports `READY` and
`ready_for_mp` is true.

## Diagnose and Recover the SDK

The SA SDK is a separate process and can disappear while Briosa and
SpatialAnalyzer remain running. Briosa closes MP admission and records an SDK
incident when it loses the SDK engine, worker, connection, or control channel.

On Server 0.14.0, distinguish an interrupted operation from a later
refusal on that SDK generation. A `NOT_STARTED` disposition for the later
call says nothing about the earlier one. Follow the
[recovery guidance](./execution-outcomes#when-a-worker-retires) before reconnecting.

The SDK-state API reports the following information.

- Which SDK generation failed
- What caused the loss
- Whether recovery is available or operator action is required
- Whether an affected command definitely did not start or may have completed
  with an unknown outcome

Use the language client's state method to inspect that information:

| Language | State Method |
| --- | --- |
| .NET | `GetSpatialAnalyzerSdkStateAsync()` |
| Python | `get_spatial_analyzer_sdk_state()` |
| JavaScript/TypeScript | `getSpatialAnalyzerSdkState()` |

An SDK lifecycle call such as Connect or Reconnect can fail because no
SpatialAnalyzer application was found. In Python 0.5.3 and later, the application state
on that `BriosaSpatialAnalyzerError` is derived from the failure. It shows
`NOT_RUNNING` with `NONE` ownership and no application generation. Python 0.5.2 could attach an earlier reading
that still showed a running application. Call `get_spatial_analyzer_state()`
for a fresh reading before acting on either. See
[Python Startup and Discovery Diagnostics](/docs/releases#python-startup-and-discovery-diagnostics).

Use reconnect when the current SDK generation is still healthy but its SA
connection or readiness needs to be re-established. Reconnect calls
`ConnectEx("localhost", ...)` again on that same SDK generation.

Reconnect cannot change the activated SDK or supply missing identity evidence.
Server 0.9.1 and later reject it while the generation is still connected but not ready
for commands. On Server 0.12.0 and later (both targets), the readiness probe reads the
connected SpatialAnalyzer version automatically on a matching station, so a
connected generation is held back only when the probe recognizes a different
SpatialAnalyzer release, returns unrecognized text with no matching saved
fallback, or activated-SDK identity is unavailable. On Servers 0.9.1 through
0.11.0, that held-back state was the default whenever no connected-SA
attestation was configured. When runtime identity is not ready, the call fails with
`FAILED_PRECONDITION`, kind `IDENTITY_MISMATCH`, diagnostic code
`runtime-identity-not-ready`, and recovery guidance `STOP_SDK_FIRST`; other
connected-but-not-ready states use kind `SDK_ALREADY_CONNECTED` with the same
guidance. For a recognized connected-SA mismatch, stop the SDK, make the
matching SA instance the SDK owner, then start the SDK and connect. If you need
to change saved version evidence, stop the Briosa server, correct the version
and reference in the configuration used by its launcher, restart the server,
then start the SDK and connect. Server 0.9.0 reported this
case as gRPC `UNKNOWN`.

Use recovery when the SDK or its worker is unhealthy. Recovery replaces the
failed generation and leaves the replacement `RUNNING` and `DISCONNECTED`.
Call the connect method afterward to establish MP readiness.

Neither reconnect nor recovery retries an interrupted MP command. If the last
incident reports `STARTED_OUTCOME_UNKNOWN`, inspect or reconcile
SpatialAnalyzer state before deciding whether to issue that command again.

## Stop Resources Deliberately

The SDK stop method closes MP admission and ends the current SDK generation.
SpatialAnalyzer and the Briosa server remain running.

Closing SpatialAnalyzer is never part of ordinary client cleanup. Briosa will
close only an application that the current server can prove it launched, and
only after an explicit close request.

Client stop or disposal shuts down the server that the client launched and its
SDK generation, but leaves SpatialAnalyzer open. This remains true when the
default client startup procedure launched the SA application.

## Timeouts and Overlapping Calls

Client startup options expose one overall startup timeout. Application launch,
SDK startup, connection, identity verification, recovery, and MP execution
retain separate server-configured safety bounds. MP execution uses the budget of
each operation's duration class; see [Operation Admission](/docs/deployment/operation-admission#duration-classes).

Server 0.10.0 and later accept each launch, start, connect, reconnect, and recovery at
one point, after its state checks and before its first transition. Cancelling
or timing out before that point withdraws the request, and nothing changes.
After it, the transition continues detached under the server's own bounds even
though the caller stopped waiting: an abandoned startup can still produce a
ready SDK generation, and an abandoned launch can still bring SpatialAnalyzer to
`RUNNING`. Refresh application or SDK state after a cancelled or timed-out
lifecycle call, before trying another transition. A stop keeps its caller
waiting once it is accepted.

The server serializes application and SDK lifecycle transitions. A conflicting
request fails clearly instead of racing another launch, start, connect,
reconnect, stop, recovery, or close. While an accepted transition is still
running, a new lifecycle request fails with `sdk-lifecycle-transition-in-progress`
or `application-lifecycle-transition-in-progress`: refresh state and retry
later, and stop an owned generation only after the transition has ended.

The first-party clients report a cancelled lifecycle call in their language's
own way and never retry it: .NET throws `OperationCanceledException`, Python
raises `asyncio.CancelledError`, and JavaScript rejects with
`BriosaCallAbortedError`. After a manual connect, take a fresh server snapshot
before MP calls, so the client sees the new generation's readiness.

## API References

- [gRPC lifecycle APIs](/api/grpc/sa-2026.1.0529.7/lifecycle)
- [.NET lifecycle APIs](/api/dotnet/sa-2026.1.0529.7/lifecycle)
- [Python lifecycle APIs](/api/python/sa-2026.1.0529.7/lifecycle)
- [JavaScript and TypeScript lifecycle APIs](/api/javascript/sa-2026.1.0529.7/lifecycle)
- [Readiness Is More Than Connection](./readiness)
- [Lifecycle Control for Agents](../deployment/agent-lifecycle-control.md)
