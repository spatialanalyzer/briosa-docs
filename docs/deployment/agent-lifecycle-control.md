---
title: Lifecycle Control for Agents
description: Decide whether to let Briosa.Cli.exe manage the SpatialAnalyzer SDK connection and desktop application, turn on --allow grants, and understand shared-station limits.
---

# Lifecycle Control for Agents

By default, [`Briosa.Cli.exe`](./cli-and-mcp.md) only inspects a live
SpatialAnalyzer (SA) session and reads lifecycle state—it never starts,
connects, recovers, or stops the SA Software Development Kit (SDK), and never
launches or closes SpatialAnalyzer.

When you explicitly turn on lifecycle **grants** (opt-in permissions passed on
the command line with `--allow`), a script or a local artificial intelligence
(AI) agent using `Briosa.Cli.exe`—through either its JavaScript Object Notation
(JSON) Command-Line Interface (CLI) or its local Model Context Protocol (MCP)
server over standard input and output (stdio)—can bring a running Briosa server
to Measurement Plan (MP) readiness and stop it cleanly afterward.

:::note[Availability and Exact Target]

Lifecycle commands and MCP tools are merged for an upcoming Briosa Server
release for **SpatialAnalyzer `2026.1.0529.7`** and are not included in Server
0.11.0.

These commands and tools exist only for the **SpatialAnalyzer `2026.1.0529.7`**
product. The **SpatialAnalyzer `2024.1.0508.5`** product does not include
`Briosa.Cli.exe` or these lifecycle commands yet (tracked in
[spatialanalyzer/briosa#447](https://github.com/spatialanalyzer/briosa/issues/447)
and
[spatialanalyzer/briosa#498](https://github.com/spatialanalyzer/briosa/issues/498)).

:::

Briosa is an independent Apache-2.0 project and is not affiliated with,
endorsed by, or supported by Hexagon. SpatialAnalyzer, the SA SDK, and their
brands remain Hexagon intellectual property. Running MP operations requires a
separately installed, licensed, and running copy of SpatialAnalyzer
`2026.1.0529.7`. Behavior described on this page reflects Briosa's server and
CLI implementation and observed SDK behavior, not vendor guarantees.

## Key Terms

- **Grant (`--allow`):** A named permission passed when starting
  `Briosa.Cli.exe` that turns on a group of lifecycle commands or MCP tools.
  Grants are off by default.
- **Generation (`sdk_generation`, `application_generation`):** A positive
  integer that the Briosa server assigns to each new SDK worker or observed
  SpatialAnalyzer process within one server run. Commands that act on an
  existing SDK or application pass that number so the server can reject a stale
  request.
- **State revision (`state_revision`):** A counter on the server's lifecycle
  snapshot that increases whenever lifecycle state changes.

## Decide What to Allow

One Briosa server and one SpatialAnalyzer application are shared by every
program that uses that station (see
[One Application at a Time](../concepts/single-tenant-model.md)). Turning on a
lifecycle grant gives an agent control over that shared station, not an
isolated private session.

### No Grant: Read Lifecycle State Only (Default)

Reading lifecycle state requires no grant:

- **CLI:** `lifecycle status`
- **MCP tool:** `briosa_lifecycle_status` (takes `{}`)

With no `--allow` option, `Briosa.Cli.exe mcp` lists six read-only tools: the
five tools from Server 0.11.0 plus `briosa_lifecycle_status`. The read returns
both the SDK and SpatialAnalyzer lifecycle states (with their generations and
state revisions), server readiness, activated-SDK and connected-SA version
evidence, lifecycle time bounds, and the grants currently in effect.

If the SDK reports connected while the server observes that SpatialAnalyzer is
absent or exited, the result adds the warning
`sdk-connected-application-not-running`. Repeated `lifecycle status` or
`briosa_lifecycle_status` calls refresh the server's application observation,
and consecutive unconfirmed observations can change the reported application
state to `EXITED` while SpatialAnalyzer itself has not changed.

Without its grant, a changing MCP tool is omitted from `tools/list` and calling
it by name returns a protocol error (`Unknown tool.`) before its arguments are
checked. On the CLI, running a changing command without its grant returns
`rejected_locally` (`lifecycle-not-allowed`, exit code `3`) and sends nothing
to the server.

### SDK Lifecycle Grant (`--allow sdk-lifecycle`)

Granting `sdk-lifecycle` enables five SDK lifecycle commands and adds five
tools to `Briosa.Cli.exe mcp` (11 tools total when used alone). Every change
affects every program using that Briosa server:

| CLI Command (After `lifecycle`) | MCP Tool | Required Argument | Effect on the Shared Station |
| --- | --- | --- | --- |
| `start-spatial-analyzer-sdk` | `briosa_start_spatial_analyzer_sdk` | None | Starts the SDK worker on the running Briosa server. Every program using the server shares that worker. |
| `connect-to-spatial-analyzer` | `briosa_connect_to_spatial_analyzer` | `--expected-sdk-generation N` / `expected_sdk_generation` (positive integer) | Attaches the named SDK generation to SpatialAnalyzer for every program using the server. Runs the server's readiness probe and applies its configured [SpatialAnalyzer interaction mode](./windows.md#spatialanalyzer-interaction-mode) when one is configured. |
| `reconnect-to-spatial-analyzer` | `briosa_reconnect_to_spatial_analyzer` | `--expected-sdk-generation N` / `expected_sdk_generation` (positive integer) | Attempts attachment again on the same live SDK generation left by a failed Connect, for every program using the server, running the readiness probe and applying configured interaction mode. |
| `recover-spatial-analyzer-sdk` | `briosa_recover_spatial_analyzer_sdk` | `--expected-sdk-generation N` / `expected_sdk_generation` (positive integer) | Replaces the named faulted worker for every program using the server using `REPLACE_WITHOUT_REPLAY` (never replays earlier commands). |
| `stop-spatial-analyzer-sdk` | `briosa_stop_spatial_analyzer_sdk` | `--expected-sdk-generation N` / `expected_sdk_generation` (positive integer) | Stops the named SDK generation and ends MP readiness for every program using the server. An already-dispatched MP call finishes under its own execution budget before Stop takes effect; queued calls end as not started. |

On MCP, all five tools advertise `readOnlyHint: false`, `idempotentHint: false`,
and `openWorldHint: false`. `briosa_recover_spatial_analyzer_sdk` and
`briosa_stop_spatial_analyzer_sdk` advertise `destructiveHint: true`.

### Application Lifecycle Grant (`--allow application-lifecycle`)

Granting `application-lifecycle` enables two application lifecycle commands and
adds two tools to `Briosa.Cli.exe mcp` (8 tools total when used alone, or 13
tools together with `sdk-lifecycle`):

| CLI Command (After `lifecycle`) | MCP Tool | Argument | Effect on the Shared Station |
| --- | --- | --- | --- |
| `launch-spatial-analyzer` | `briosa_launch_spatial_analyzer` | `--start-minimized` (optional CLI switch) / `start_minimized` (optional MCP boolean) | Opens the server-configured licensed SpatialAnalyzer desktop application on this computer under the server's Windows account. Sends neither a job file path nor a quick-start instrument name. Gives no particular job and no claim on the SDK communication ports. |
| `close-owned-spatial-analyzer` | `briosa_close_owned_spatial_analyzer` | `--expected-application-generation N` / `expected_application_generation` (required positive integer) | Asks a SpatialAnalyzer generation **that this server launched** to close normally—whoever requested the launch. Requires a stopped SDK and the exact generation. Never forces the application closed. Affects every program using that SpatialAnalyzer application. |

On MCP, both tools advertise `readOnlyHint: false`, `idempotentHint: false`,
and `openWorldHint: false`. `briosa_close_owned_spatial_analyzer` advertises
`destructiveHint: true`; `briosa_launch_spatial_analyzer` advertises
`destructiveHint: false`.

## What Stays With the Operator

Even with both grants enabled, an agent cannot take over these operator
responsibilities:

- **Starting and stopping the Briosa server.** `Briosa.Cli.exe` never starts,
  restarts, or stops `Briosa.Server.exe`, and never changes its endpoint,
  admission profile, interaction mode, or timeout configuration.
- **Version evidence and SDK registration.** An agent never supplies, edits, or
  overrides activated-SDK or connected-SpatialAnalyzer version evidence and
  never re-registers the SA SDK COM server.
- **SpatialAnalyzer dialogs and competing SDK clients.** Briosa never dismisses
  modal dialogs or save prompts and never closes a competing SDK client.
- **Recovery after a watchdog ended a call (or other operator-required faults).**
  When the server reports that a faulted SDK needs a person, `Briosa.Cli.exe`
  refuses both Recover and Stop; an operator must inspect the station first.
- **Choosing a station for unattended use.** Unattended launch and attachment
  belong on a computer set aside for that work, with one SpatialAnalyzer
  installation, nobody else's open job, and
  `Briosa__SpatialAnalyzer__InteractionMode=Silent` configured where unattended
  MP execution is desired.

## Turn On Lifecycle Control

Pass `--allow NAME` with `sdk-lifecycle`, `application-lifecycle`, or both
(by repeating `--allow`). Always write `--allow` and its value as two separate
arguments—never `--allow=sdk-lifecycle`. Passing an unknown grant name or
repeating the same grant name twice fails immediately as a `usage_error` (exit
code `2`) and sends nothing.

### Host Configuration (MCP Servers JSON)

briosa.dev currently documents the standard `mcpServers` JSON configuration
used by desktop chat applications and editor agents (see
[Point an AI Host at `Briosa.Cli.exe`](./cli-and-mcp.md#point-an-ai-host-at-briosacliexe)).
Use the exact installed path to `Briosa.Cli.exe`—most hosts do not expand
`%LOCALAPPDATA%`—and replace `<user>` and `<version>` with your Windows
username and installed server version.

**SDK lifecycle only** (manage the SDK connection on a station where an
operator opens SpatialAnalyzer):

```json
{
  "mcpServers": {
    "briosa": {
      "command": "C:\\Users\\<user>\\AppData\\Local\\Briosa\\Packages\\products\\briosa-<version>-sa-2026.1.0529.7-win-x64\\payload\\Briosa.Cli.exe",
      "args": [
        "mcp",
        "--endpoint",
        "http://127.0.0.1:50051",
        "--allow",
        "sdk-lifecycle"
      ]
    }
  }
}
```

**Both SDK and application lifecycle** (for a station set aside for unattended
launch and attachment):

```json
{
  "mcpServers": {
    "briosa": {
      "command": "C:\\Users\\<user>\\AppData\\Local\\Briosa\\Packages\\products\\briosa-<version>-sa-2026.1.0529.7-win-x64\\payload\\Briosa.Cli.exe",
      "args": [
        "mcp",
        "--endpoint",
        "http://127.0.0.1:50051",
        "--allow",
        "sdk-lifecycle",
        "--allow",
        "application-lifecycle"
      ]
    }
  }
}
```

You can also pass only `"--allow", "application-lifecycle"` if you want Launch
and Close without SDK tools. For a machine-wide Installer package, replace
`C:\\Users\\<user>\\AppData\\Local` with `C:\\ProgramData`. For a ZIP archive
you extracted yourself, use
`<folder>\\briosa-<version>-sa-2026.1.0529.7-win-x64\\Briosa.Cli.exe`.

### Command Line (PowerShell)

On the command line, run `Briosa.Cli.exe` from the `2026.1.0529.7` server
package directory and include `--allow` on each changing command:

```powershell
# Read lifecycle state (no grant needed)
.\Briosa.Cli.exe lifecycle status

# Start and connect the SDK
.\Briosa.Cli.exe lifecycle start-spatial-analyzer-sdk --allow sdk-lifecycle
.\Briosa.Cli.exe lifecycle connect-to-spatial-analyzer --allow sdk-lifecycle --expected-sdk-generation 1

# Launch SpatialAnalyzer minimized
.\Briosa.Cli.exe lifecycle launch-spatial-analyzer --allow application-lifecycle --start-minimized

# Stop the SDK, then close a server-launched SpatialAnalyzer
.\Briosa.Cli.exe lifecycle stop-spatial-analyzer-sdk --allow sdk-lifecycle --expected-sdk-generation 1
.\Briosa.Cli.exe lifecycle close-owned-spatial-analyzer --allow application-lifecycle --expected-application-generation 1
```

Every lifecycle command accepts `--endpoint URL` (default
`http://127.0.0.1:50051`, IP loopback with an explicit port only). Each
changing CLI command also accepts `--deadline-seconds N` (`1` to `86400`),
which overrides only the changing request's deadline; MCP uses the server's
published bounds and has no per-tool deadline override.

To list the CLI commands and options offline without contacting a server, run
`.\Briosa.Cli.exe help`. Its `data.usage` lines include `lifecycle status`, the
`mcp` line with both grants, and all seven SDK and application lifecycle
commands:

```text
  lifecycle status [--endpoint URL] (Server 0.10.0 or later for SA 2026.1.0529.7)
  mcp [--max-inline-bytes N] [--endpoint URL] [--allow sdk-lifecycle] [--allow application-lifecycle]
  lifecycle start-spatial-analyzer-sdk --allow sdk-lifecycle [--deadline-seconds N] [--endpoint URL]
  lifecycle connect-to-spatial-analyzer --allow sdk-lifecycle --expected-sdk-generation N [--deadline-seconds N] [--endpoint URL]
  lifecycle reconnect-to-spatial-analyzer --allow sdk-lifecycle --expected-sdk-generation N [--deadline-seconds N] [--endpoint URL]
  lifecycle recover-spatial-analyzer-sdk --allow sdk-lifecycle --expected-sdk-generation N [--deadline-seconds N] [--endpoint URL]
  lifecycle stop-spatial-analyzer-sdk --allow sdk-lifecycle --expected-sdk-generation N [--deadline-seconds N] [--endpoint URL]
  lifecycle launch-spatial-analyzer --allow application-lifecycle [--start-minimized] [--deadline-seconds N] [--endpoint URL]
  lifecycle close-owned-spatial-analyzer --allow application-lifecycle --expected-application-generation N [--deadline-seconds N] [--endpoint URL]
Lifecycle changes work with Server 0.10.2 or later for SA 2026.1.0529.7.
```

## Compatible Server Versions

Every lifecycle command checks the running server with `GetServerInfo` and
`ListCapabilities` before sending a lifecycle request, and refuses any server
that does not match the exact SpatialAnalyzer target. These commands use the
existing server lifecycle RPCs with no server or protocol change; Clients 0.5.0
and 0.5.1, and JavaScript/TypeScript client 0.5.2, continue to work with
compatible servers unchanged.

### SpatialAnalyzer `2026.1.0529.7`

| Server Version | `lifecycle status` / `briosa_lifecycle_status` | Changing Lifecycle Commands and Tools | Connect Readiness Requirement |
| --- | --- | --- | --- |
| Server release that reads the connected SA version at run time (upcoming) | Supported | Supported | Connect can reach ready on a matching installation without pre-saved connected-SA version evidence (an operator still steps in if the server cannot recognize the version text or observes a different release) |
| Server 0.10.2 through 0.11.0 | Supported | Supported | Connect reaches ready only where the operator saved matching connected-SA version evidence before starting the server |
| Server 0.10.1 | Supported | Refused (`server_incompatible`, exit code `5`) | Not applicable |
| Server 0.10.0 | Supported (lifecycle bounds are absent, so the CLI uses server defaults) | Refused (`server_incompatible`, exit code `5`) | Not applicable |
| Server 0.9.x and earlier | Refused (`server_incompatible`, exit code `5`) | Refused (`server_incompatible`, exit code `5`) | Not applicable |

Before the server release that reads the connected SpatialAnalyzer version
itself, Connect attaches the SDK but holds back MP readiness unless an operator
saved connected-SpatialAnalyzer version evidence before the server started.

### SpatialAnalyzer `2024.1.0508.5`

`Briosa.Cli.exe` and its lifecycle commands and MCP tools are not yet available
for the SpatialAnalyzer `2024.1.0508.5` product (tracked in
[spatialanalyzer/briosa#447](https://github.com/spatialanalyzer/briosa/issues/447)
and
[spatialanalyzer/briosa#498](https://github.com/spatialanalyzer/briosa/issues/498)).

## Safety Limits and Shared-Station Rules

Read these limits before granting lifecycle control to an agent:

- **Not a security boundary for an agent with a shell.** `--allow` restricts
  only `Briosa.Cli.exe`. An agent or script that can run shell commands in the
  same Windows session can launch another local client or call the Briosa
  server's loopback lifecycle RPCs directly.
- **CLI rules do not bind other programs, and nothing isolates callers.** The
  `--allow` grants, the MCP shown-generation check, the pre-request
  operator-action refusal, and the pre-request target-identification refusal
  apply only inside `Briosa.Cli.exe` (the server still enforces its own RPC
  preconditions, but other local clients are not bound by the CLI's rules).
  Neither grants, server transition gates, generation numbers, nor the server's
  request queue isolate one program or agent from another: every program using
  that server shares one SDK connection and one SpatialAnalyzer application. A
  generation number identifies a worker or application only within one server
  run and can recur after a server restart. On MCP, a changing tool accepts
  only a generation that an earlier lifecycle result in the current attachment
  showed to the agent (`lifecycle-generation-not-read` otherwise), tracks SDK
  and application generations separately, and forgets both when the session
  reattaches.
- **Stop affects every program and waits for a call in flight.** Stopping the
  SDK ends MP readiness for every program using that Briosa server. If an MP
  call is already dispatched, Stop waits for it to finish under its own
  execution budget before taking effect; queued MP calls end as not started.
- **Where a person is needed, the agent can neither recover nor stop.** Before
  Recover or Stop, `Briosa.Cli.exe` reads SDK state and refuses locally
  (`lifecycle-operator-action-required`) whenever the SDK is faulted and any of
  these holds:
  - `recovery_state` is not `SPATIAL_ANALYZER_SDK_RECOVERY_STATE_RECOVERY_AVAILABLE`;
  - `execution_readiness_state` is `SPATIAL_ANALYZER_EXECUTION_READINESS_STATE_COMPETING_CLIENT_SUSPECTED` or `SPATIAL_ANALYZER_EXECUTION_READINESS_STATE_OPERATOR_RECOVERY_REQUIRED`;
  - the current generation's `last_incident` is a watchdog termination (`SPATIAL_ANALYZER_SDK_TERMINATION_KIND_WATCHDOG_TERMINATED`) or carries `sa-modal-dialog-open`; or
  - the current generation's `last_incident` carries `worker-execution-consumer-failed` with an execution disposition other than `EXECUTION_DISPOSITION_NOT_STARTED`.

  In those states, a human operator must inspect the station and recover or
  stop the SDK using **the program that started the server**, which is **not
  always the Control Center**—a Control Center attached to a server started by a
  client library or manual command line shows monitoring only, without
  management buttons (see
  [Understand Status and Ownership](./control-center.md#understand-status-and-ownership)).
  A different faulted incident with an unknown MP outcome (such as a worker
  process exiting during a call) can still allow Recover, and the result then
  adds the warning `earlier-command-may-have-run` so you know to inspect
  SpatialAnalyzer before continuing.
- **The multiple-SpatialAnalyzer rule acts only on what the server reports.**
  Before Connect or Reconnect, `Briosa.Cli.exe` reads application state and
  refuses locally (`lifecycle-application-not-identified`) when the server
  reports `SPATIAL_ANALYZER_APPLICATION_STATE_AMBIGUOUS` or
  `external-spatial-analyzer-unconfirmed`. However:
  - while the server holds a SpatialAnalyzer process it launched, **it skips
    scanning for other SpatialAnalyzer processes**, so a second instance opened
    beside it is not reported;
  - the server can miss an inaccessible process, and another SpatialAnalyzer
    can start after the CLI's pre-request read.

  If Connect or Reconnect succeeds without an associated application generation
  in the SDK state, the result carries the warning `application-not-associated`.
- **A refusal is reported as a refusal only with evidence.** `Briosa.Cli.exe`
  reports `lifecycle_refused` (exit code `13`) only when the server's error
  establishes that nothing changed. For SDK refusals that the server can also
  produce after an accepted request faults, the CLI requires the error's state
  to carry the exact `state_revision` the CLI read immediately before sending
  the request. If the state revision moved forward, if the server returned
  `sdk-lifecycle-request-withdrawn` or `application-lifecycle-request-withdrawn`,
  if a bare gRPC status arrived, or if the evidence conflicts, the result is
  reported as `lifecycle_outcome_unknown` (exit code `16`).
- **Recheck working frame, active collection, and units after every new
  attachment.** After Connect, Reconnect, or Recover followed by Connect,
  inspect SpatialAnalyzer's working frame, active collection, and units again
  before relying on measured results—for example with
  `utility_operations.get_working_frame_properties`,
  `construction_operations.get_active_collection_name`, and
  `utility_operations.get_active_units`.
- **Nothing is retried automatically.** Every changing command sends at most
  one request and never retries it or acts on recovery guidance on its own.
  After `lifecycle_failed`, `lifecycle_continuing`, or
  `lifecycle_outcome_unknown`, read lifecycle state first instead of sending
  the request again. After an unknown or continuing **Close**, inspect the
  station as well—do not send Close again on the strength of a state read
  alone, because observations can become stale within a generation, Close takes
  no expected state revision, and the server cannot distinguish a pending save
  prompt from a close the user declined.

## How Results and Exit Codes Work

Every lifecycle result uses envelope version `1` with `execution: null` and
`failure.kind: null`. Its `data` object includes `allowed`, `request` (`null`
for `lifecycle status`), `sdk_state`, `spatial_analyzer_state`, `state_source`,
`server_info`, `server_info_read`, and `grpc_requests`. For a changing command,
`data.request` reports four independent facts alongside `rpc`, `evidence`,
`failure_kind`, `recovery_guidance`, and `deadline_milliseconds`:

| Member | Values and Meaning |
| --- | --- |
| `request_sent` | `true` if `Briosa.Cli.exe` handed the changing request to the transport, `false` otherwise. |
| `acceptance` | `not_accepted`, `accepted`, or `unknown`. |
| `completion` | `ended`, `continuing`, `server_stopped_waiting` (server stopped waiting at the application startup or shutdown bound), `unknown`, or `null` before acceptance. |
| `effect` | `reached`, `not_reached`, `unknown`, or `null` when nothing was sent. State can show `reached` even after a typed failure (for example, a shutdown timeout whose final observation saw `EXITED` for the named generation). A Close goal is reached at `NOT_RUNNING` or at `EXITED` for the exact named generation. |

After a terminal typed reply, `Briosa.Cli.exe` refreshes `GetServerInfo` and
SDK state; if that refresh fails, the request's outcome stands and the warning
`lifecycle-refresh-failed` is added.

| Exit Code | Outcome | MCP `isError` | MCP `mcp.do_not_retry` | Meaning |
| ---: | --- | --- | --- | --- |
| `0` | `succeeded` | `false` | `false` | The request was accepted, ended, and state shows the requested goal. |
| `3` | `rejected_locally` | `true` | `false` | Refused locally before the changing request was sent (for example, missing grant, operator action required, application not identified, generation not shown in the MCP session, invalid session, or cancelled before hand-off). |
| `13` | `lifecycle_refused` | `true` | `false` | A typed server refusal established that the server changed nothing. |
| `14` | `lifecycle_failed` | `false` | `true` | An accepted or attempted request ended and failed. Read lifecycle state before acting again. |
| `15` | `lifecycle_continuing` | `false` | `true` | An accepted change may still be continuing, including when the server stopped waiting at the application startup or shutdown bound (`server_stopped_waiting`). Read lifecycle state; do not resend. |
| `16` | `lifecycle_outcome_unknown` | `false` | `true` | The request was sent without trustworthy evidence of acceptance (including a refusal without matching revision evidence, a withdrawal diagnostic, a bare gRPC status after hand-off, or conflicting evidence). Read lifecycle state; do not resend. |

Existing CLI outcomes keep their meanings: `usage_error` (`2`),
`server_unreachable` (`4`), `server_incompatible` (`5`), and `internal_error`
(`1`).

### Per-Request Timings

Every lifecycle result includes `data.grpc_requests` (and on MCP,
`structuredContent.data.grpc_requests` and its text copy in `content`): an
array of every gRPC call the command started—including discovery, pre-request
state reads, the changing request, and any post-request refresh reads—in
dispatch order. It is always present and is an empty array (`[]`) when the
command started no gRPC calls, such as a missing `--allow` grant or a local
usage error.

Each entry carries three members:

- `method`: the full gRPC method path (for example,
  `"/briosa.DiscoveryService/GetServerInfo"`).
- `status`: the client-observed canonical gRPC status name (including
  `"OK"`, `"FAILED_PRECONDITION"`, `"CANCELLED"`, or `"DEADLINE_EXCEEDED"`).
- `elapsed_milliseconds`: elapsed time from starting the call to receiving its
  response or error, measured by `Briosa.Cli.exe` on a monotonic clock.

For example, `data.grpc_requests` from a successful `lifecycle status` call can
look like this:

```json
{
  "grpc_requests": [
    {"method": "/briosa.DiscoveryService/GetServerInfo", "status": "OK", "elapsed_milliseconds": 3.5},
    {"method": "/briosa.DiscoveryService/ListCapabilities", "status": "OK", "elapsed_milliseconds": 4.2},
    {"method": "/briosa.SpatialAnalyzerSdkLifecycle/GetSpatialAnalyzerSdkState", "status": "OK", "elapsed_milliseconds": 2.1},
    {"method": "/briosa.SpatialAnalyzerLifecycle/GetSpatialAnalyzerState", "status": "OK", "elapsed_milliseconds": 5.8}
  ]
}
```

Use `data.grpc_requests` to see which gRPC call a command reached and how long
each call took—for example, to tell a slow or timed-out server call apart from
a command refused locally before sending anything (`[]`) or stopped during
discovery. To measure a whole command, time the CLI process through exit (or on
MCP, time the whole tool call through receipt of the response, including any
wait for the session).

`data.grpc_requests` is **not** the outcome of the command. Always rely on
`data.request`, `outcome`, and the exit code (or MCP `isError` and
`mcp.do_not_retry`) to determine whether a change was refused, accepted,
continuing, or unknown.

## Hosts With Short Tool Timeouts

Lifecycle calls can wait longer than many AI hosts' default tool timeout (often
30 to 60 seconds). Each underlying gRPC request has its own deadline sized from
the server's published lifecycle bounds (with no per-tool `--deadline-seconds`
override over MCP):

| Command | Changing RPC at Default Bounds | Whole Command at Default Bounds |
| --- | ---: | ---: |
| `lifecycle status` / `briosa_lifecycle_status` | — | 85 s |
| Start | 55 s | 130 s |
| Connect or Reconnect | 100 s | 215 s |
| Recover | 65 s | 140 s |
| Stop | 55 s | 130 s |
| Launch or Close | 40 s | 100 s |

Whole-command totals sum discovery, pre-request reads, the changing RPC, and
post-request refresh; local startup and session queueing add time. On Stop, a
long or interactive MP call already in flight can outlast the 55-second default
deadline.

### What a Cancelled Call Leaves Behind

If a host cancels a tool call (for example when its own timeout expires):

- **Cancelled while queued or before the changing request was handed off:** no
  lifecycle change was sent.
- **Cancelled after hand-off:** the host receives no tool response, and the
  accepted change **may still continue and take effect on the server** for
  every program using the station (accepted Start, Connect, Reconnect, Recover,
  and Launch continue under the server's own bounds; Stop and Close may still
  take effect).
- **Session invalidation:** abandoning an in-flight request after Briosa began
  sending it invalidates the MCP session's verified connection. In observed
  ASP.NET Core 10.0.15 behavior (not a vendor guarantee), aborting an HTTP/2
  response can leave the next response on that connection unsent, so Briosa
  refuses further calls on the invalidated connection until you reattach.

### How to Continue After a Cancelled Call

<Steps>

1. Call `briosa_lifecycle_status` with `{}` first.
2. If it returns `rejected_locally` with `session-invalid`, read
   `mcp.session.attachment_id` from the refusal and call `briosa_status` with
   `{"reattach_attachment_id": "<attachment_id>"}`. Reattaching opens a new
   verified connection and forgets all generations shown on the old attachment.
3. Call `briosa_lifecycle_status` with `{}` again on the new attachment to read
   the current SDK and application states and fresh generations. Decide your
   next action from that state—do not simply send the cancelled request again.

</Steps>

## Walk-Through: Status, Start, Connect, Read, Stop

This walk-through starts from a running Briosa Server `0.10.2` or later for
SpatialAnalyzer `2026.1.0529.7` on `http://127.0.0.1:50051`, with one licensed
copy of SpatialAnalyzer `2026.1.0529.7` already open as the SDK owner and the
SDK stopped. If you are using Server `0.10.2` through `0.11.0`, save matching
connected-SpatialAnalyzer version evidence before starting the server.

<Steps>

1. **Read lifecycle state** (no grant needed). Confirm that
   `data.spatial_analyzer_state.application_state` is
   `SPATIAL_ANALYZER_APPLICATION_STATE_RUNNING` (and not `AMBIGUOUS`) and
   `data.sdk_state.sdk_state` is `SPATIAL_ANALYZER_SDK_STATE_STOPPED`.

   PowerShell (CLI):

   ```powershell
   .\Briosa.Cli.exe lifecycle status
   ```

   MCP tool call: `briosa_lifecycle_status` with `{}`.

2. **Start the SDK** (requires `sdk-lifecycle`). Confirm `outcome` is
   `succeeded` and note `data.sdk_state.sdk_generation` (for example, `1`).

   PowerShell (CLI):

   ```powershell
   .\Briosa.Cli.exe lifecycle start-spatial-analyzer-sdk --allow sdk-lifecycle
   ```

   MCP tool call: `briosa_start_spatial_analyzer_sdk` with `{}`.

3. **Connect to SpatialAnalyzer** using the generation returned in step 2.
   Confirm `outcome` is `succeeded` and `data.sdk_state.ready_for_mp` is `true`.

   PowerShell (CLI):

   ```powershell
   .\Briosa.Cli.exe lifecycle connect-to-spatial-analyzer --allow sdk-lifecycle --expected-sdk-generation 1
   ```

   MCP tool call: `briosa_connect_to_spatial_analyzer` with:

   ```json
   {"expected_sdk_generation": 1}
   ```

4. **Run a read-only MP operation.** After a new attachment, inspect the
   working frame (and active collection and units before interpreting measured
   values):

   PowerShell (CLI):

   ```powershell
   .\Briosa.Cli.exe call utility_operations.get_working_frame_properties --json '{}'
   ```

   MCP tool call: `briosa_query` with:

   ```json
   {"operation_id": "utility_operations.get_working_frame_properties", "request": {}}
   ```

5. **Stop the SDK** when finished, naming the same SDK generation. Confirm
   `outcome` is `succeeded` and `data.sdk_state.sdk_state` is
   `SPATIAL_ANALYZER_SDK_STATE_STOPPED`. Both `Briosa.Server.exe` and
   SpatialAnalyzer remain running.

   PowerShell (CLI):

   ```powershell
   .\Briosa.Cli.exe lifecycle stop-spatial-analyzer-sdk --allow sdk-lifecycle --expected-sdk-generation 1
   ```

   MCP tool call: `briosa_stop_spatial_analyzer_sdk` with:

   ```json
   {"expected_sdk_generation": 1}
   ```

</Steps>

## Current Validation Status

No check against a licensed SpatialAnalyzer installation has been run for these
lifecycle commands yet (tracked in
[spatialanalyzer/briosa#497](https://github.com/spatialanalyzer/briosa/issues/497)).
Current validation covers unit tests against an in-process fake server and
packaged scenarios against the packaged Briosa server with a fake worker and
fake application. Do not treat fake-worker tests as licensed SpatialAnalyzer
validation.

## Reference Guides

- [Briosa CLI and MCP Server](./cli-and-mcp.md)
- [Manage Briosa, SDK, and SpatialAnalyzer Lifecycles](../concepts/client-lifecycle.md)
- [Windows Control Center](./control-center.md)
- [Briosa CLI guide (product repository, `main`)](https://github.com/spatialanalyzer/briosa/blob/main/targets/2026.1.0529.7/docs/operations/briosa-cli.md#sdk-lifecycle-commands)
- [Briosa MCP server guide (product repository, `main`)](https://github.com/spatialanalyzer/briosa/blob/main/targets/2026.1.0529.7/docs/operations/briosa-mcp.md#sdk-lifecycle-grant)
- [Workflow isolation guide (product repository, `main`)](https://github.com/spatialanalyzer/briosa/blob/main/targets/2026.1.0529.7/docs/operations/workflow-isolation.md#lifecycle-changes-on-a-shared-station)
- [Threat model (product repository, `main`)](https://github.com/spatialanalyzer/briosa/blob/main/targets/2026.1.0529.7/docs/security/threat-model.md)
