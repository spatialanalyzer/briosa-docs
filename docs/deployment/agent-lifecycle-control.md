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
server over standard input and output (stdio)—can bring the SDK connection on a
running Briosa server to Measurement Plan (MP) readiness and stop the SDK
cleanly afterward. With a separate application grant, it can also launch
SpatialAnalyzer or ask the server to close a SpatialAnalyzer that this server
launched. Starting and stopping `Briosa.Server.exe` always stays with the
operator.

:::note[Availability and Exact Target]

Lifecycle commands and MCP tools first ship in the
[Briosa Server 0.12.0](https://github.com/spatialanalyzer/briosa/releases/tag/v0.12.0)
Windows package for **SpatialAnalyzer `2026.1.0529.7`** (`Briosa.Cli.exe`
reports version `0.12.0`); they are not included in Server 0.11.0.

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
  32-bit JSON integer that the Briosa server assigns to each new SDK worker or
  observed SpatialAnalyzer process within one server run. Commands that act on
  an existing SDK or application pass that integer so the server can reject a
  stale request.
- **State revision (`state_revision`):** A 64-bit unsigned counter on the
  server's lifecycle snapshot that increases whenever lifecycle state changes.
  Application and SDK lifecycle snapshots maintain separate `state_revision`
  counters. In protobuf JSON output it is encoded as a **decimal JSON string**
  (for example, `"12"`). String equality works for checking whether two
  snapshots of the same object carry the same revision; numeric ordering
  ("which revision is newer") is meaningful only across snapshots of the **same
  lifecycle object** (SDK or application) within **one uninterrupted server
  run**, and must use arithmetic that preserves the full unsigned 64-bit range
  (such as a 64-bit unsigned integer or an arbitrary-precision integer; plain
  string sorting gives the wrong order for decimal strings of different length,
  such as `"9"` and `"10"`).
- **MCP attachment:** The single verified HTTP/2 connection that a running
  `Briosa.Cli.exe mcp` process holds to a Briosa server. On MCP, shown SDK and
  application generations belong to the current attachment and are forgotten
  when the session reattaches.
- **SDK port owner vs. server-launched application:** Two different
  relationships apply to SpatialAnalyzer processes. First, the first eligible
  SpatialAnalyzer instance started on the computer serves the SA SDK
  communication ports. Second, an application started by a human operator is
  **externally owned** (`SPATIAL_ANALYZER_OWNERSHIP_EXTERNAL`), so Briosa may
  connect to it but will never close it; only an application started by this
  Briosa server is **server-launched**
  (`SPATIAL_ANALYZER_OWNERSHIP_SERVER_LAUNCHED`) and eligible for Close.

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
absent (`SPATIAL_ANALYZER_APPLICATION_STATE_NOT_RUNNING`) or exited
(`SPATIAL_ANALYZER_APPLICATION_STATE_EXITED`), the result adds the warning
`sdk-connected-application-not-running`. Repeated `lifecycle status` or
`briosa_lifecycle_status` calls refresh the server's application observation,
and consecutive unconfirmed observations can change the reported
`application_state` to `SPATIAL_ANALYZER_APPLICATION_STATE_EXITED` while
SpatialAnalyzer itself has not changed.

Without its grant, a changing MCP tool is omitted from `tools/list` and calling
it by name returns a protocol error (`Unknown tool.`) before its arguments are
checked. On the CLI, running a changing command without its grant returns
`rejected_locally` (`lifecycle-not-allowed`, CLI exit code `3`) and sends
nothing to the server.

### SDK Lifecycle Grant (`--allow sdk-lifecycle`)

Granting `sdk-lifecycle` enables five SDK lifecycle commands and adds five
tools to `Briosa.Cli.exe mcp` (11 tools total when used alone). Every change
affects every program using that Briosa server:

| CLI Command (After `lifecycle`) | MCP Tool | Required Argument | Effect on the Shared Station |
| --- | --- | --- | --- |
| `start-spatial-analyzer-sdk` | `briosa_start_spatial_analyzer_sdk` | None | Starts the SDK worker on the running Briosa server. Every program using the server shares that worker. |
| `connect-to-spatial-analyzer` | `briosa_connect_to_spatial_analyzer` | `--expected-sdk-generation N` / `expected_sdk_generation` (positive integer) | Attaches the named SDK generation to SpatialAnalyzer for every program using the server. Runs the server's readiness probe and applies its configured [SpatialAnalyzer interaction mode](./windows.md#spatialanalyzer-interaction-mode) when one is configured (a configured mode persists in SpatialAnalyzer after Stop and across restarts, and Briosa cannot restore the previous mode). |
| `reconnect-to-spatial-analyzer` | `briosa_reconnect_to_spatial_analyzer` | `--expected-sdk-generation N` / `expected_sdk_generation` (positive integer) | Attempts attachment again on the same live SDK generation left by a failed Connect, for every program using the server, running the readiness probe and applying configured interaction mode. |
| `recover-spatial-analyzer-sdk` | `briosa_recover_spatial_analyzer_sdk` | `--expected-sdk-generation N` / `expected_sdk_generation` (positive integer) | Replaces the named faulted worker for every program using the server using `SPATIAL_ANALYZER_SDK_RECOVERY_MODE_REPLACE_WITHOUT_REPLAY` (never replays earlier commands). |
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
  installation and nobody else's open job. Configuring
  `Briosa__SpatialAnalyzer__InteractionMode=Silent` is recommended for
  unattended MP execution; note that SpatialAnalyzer keeps the interaction mode
  it is given even after Stop and across SpatialAnalyzer restarts, and has no
  getter, so Briosa cannot restore an interactive operator's previous mode (see
  [SpatialAnalyzer interaction mode](./windows.md#spatialanalyzer-interaction-mode)).

## Turn On Lifecycle Control

Pass `--allow NAME` with `sdk-lifecycle`, `application-lifecycle`, or both
(by repeating `--allow`). Always write `--allow` and its value as two separate
arguments—never `--allow=sdk-lifecycle`. Passing an unknown grant name or
repeating the same grant name twice fails immediately as a `usage_error` (CLI
exit code `2`) and sends nothing.

Always run `Briosa.Cli.exe` from the **Server 0.12.0** (or later) package for
SA `2026.1.0529.7` (`Briosa.Cli.exe` reports version `0.12.0`), and point
`--endpoint` at your separately running exact-target Briosa server. Server
`0.10.2` does not include `Briosa.Cli.exe`, and the `Briosa.Cli.exe` bundled
with Server `0.11.0` has no lifecycle commands.

### Host Configuration (MCP Servers JSON)

briosa.dev currently documents the standard `mcpServers` JSON configuration
used by desktop chat applications and editor agents (see
[Point an AI Host at `Briosa.Cli.exe`](./cli-and-mcp.md#point-an-ai-host-at-briosacliexe)).
Use the exact installed path to `Briosa.Cli.exe` in the Server 0.12.0
package—most hosts do not expand `%LOCALAPPDATA%`—and replace `<user>` with
your Windows username.

**SDK lifecycle only** (manage the SDK connection on a station where an
operator opens SpatialAnalyzer):

```json
{
  "mcpServers": {
    "briosa": {
      "command": "C:\\Users\\<user>\\AppData\\Local\\Briosa\\Packages\\products\\briosa-0.12.0-sa-2026.1.0529.7-win-x64\\payload\\Briosa.Cli.exe",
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
      "command": "C:\\Users\\<user>\\AppData\\Local\\Briosa\\Packages\\products\\briosa-0.12.0-sa-2026.1.0529.7-win-x64\\payload\\Briosa.Cli.exe",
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
`<folder>\\briosa-0.12.0-sa-2026.1.0529.7-win-x64\\Briosa.Cli.exe`.

### Command Line (PowerShell)

Run `Briosa.Cli.exe` from the directory of the Server 0.12.0 `2026.1.0529.7`
package, and include `--allow` on each changing command.
Every lifecycle command accepts `--endpoint URL` (default
`http://127.0.0.1:50051`, IP loopback with an explicit port only). Each
changing CLI command also accepts `--deadline-seconds N` (`1` to `86400`),
which overrides only the changing request's deadline; MCP uses the server's
published bounds and has no per-tool deadline override.

This page intentionally provides **no paste-and-run multi-step script**: every
lifecycle step requires a decision on its result, and any caller that automates
a sequence must check each step itself, abort on any command, JSON-parse, or
validation error, and never let an earlier result or stale shell variable
authorize a later changing command. See
[Walk-Through: Step Sequences](#walk-through-step-sequences) for the exact
step-by-step checks for both an already-open SpatialAnalyzer and a dedicated
unattended station.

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
that does not pass its exact SpatialAnalyzer target and compatibility checks.
`Briosa.Cli.exe` 0.12.0 reads lifecycle state on Server 0.10.0 and later, and
makes lifecycle changes on Server 0.10.2 and later, for SpatialAnalyzer
`2026.1.0529.7`.

These lifecycle commands use the existing server lifecycle RPCs with no server
or protocol change. For language clients, published .NET and Python clients
0.5.0 and 0.5.1, and JavaScript/TypeScript client 0.5.2, work with Servers
0.10.0 through 0.12.0; Client 0.4.0 works with Server 0.9.x.

### SpatialAnalyzer `2026.1.0529.7`

| Server Version | `lifecycle status` / `briosa_lifecycle_status` | Changing Lifecycle Commands and Tools | Connect Readiness Requirement |
| --- | --- | --- | --- |
| Server 0.12.0 | Supported | Supported | First server release that reads the connected SpatialAnalyzer version at run time (currently **Provisional**) once the activated SDK is established as an exact match, so the connected-SpatialAnalyzer fields in Control Center **Connection setup** (or server configuration) can stay empty on a matching station. If the probe returns unrecognized version text, Connect reaches ready only when matching connected-SA version evidence is already configured (changing saved version evidence requires stopping and restarting the server). If the probe recognizes a different SA release, Connect always holds back MP work regardless of saved evidence. |
| Server 0.10.2 through 0.11.0 | Supported | Supported | Connect reaches ready only where the operator saved matching connected-SA version evidence before starting the server |
| Server 0.10.1 | Supported | Refused (`server_incompatible`; CLI exit code `5`) | Not applicable |
| Server 0.10.0 | Supported (lifecycle bounds are absent, so the CLI uses server defaults) | Refused (`server_incompatible`; CLI exit code `5`) | Not applicable |
| Server 0.9.x and earlier | Refused (`server_incompatible`; CLI exit code `5`) | Refused (`server_incompatible`; CLI exit code `5`) | Not applicable |

Before Server 0.12.0 (Servers 0.10.2 through 0.11.0), Connect attaches the SDK
but holds back MP readiness unless an operator saved matching
connected-SpatialAnalyzer version evidence before the server started.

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
  only a generation that an earlier lifecycle result in the current MCP
  attachment showed to the agent (`lifecycle-generation-not-read` otherwise),
  tracks SDK and application generations separately, and forgets both when the
  session reattaches.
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

  In those states, the agent must stop and hand the station to a human
  operator. The operator inspects SpatialAnalyzer and recovers or stops the SDK
  using the management controls of **the program that started the server**
  where present—which is **not always the Control Center**, because a Control
  Center attached to a server started by a client library or manual command
  line shows monitoring only, without management buttons (see
  [Understand Status and Ownership](./control-center.md#understand-status-and-ownership)).
  For a manually started or client-launched server without a launcher UI, use
  the documented operator or client lifecycle procedure (see
  [Diagnose and Recover the SDK](../concepts/client-lifecycle.md#diagnose-and-recover-the-sdk)).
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
  reports `lifecycle_refused` (CLI exit code `13`) only when the server's typed
  error establishes that **this changing request was not accepted**
  (`acceptance: "not_accepted"`). It does not prove that nothing on the station
  changed: a Launch **can** refresh the server's application observation before
  a later precondition refuses it (whereas an immediate busy refusal,
  `application-lifecycle-transition-in-progress`, can return the previous
  snapshot without refreshing), another program can change the station
  concurrently, and a refused Start can even return a state whose `effect` is
  `"reached"`. For **revision-dependent SDK refusals**—SDK refusal shapes that
  the server can also produce after an accepted request faults—the CLI reports
  `lifecycle_refused` only when the error's state carries the exact
  `state_revision` (as a decimal JSON string) read immediately before dispatch;
  a different revision makes those revision-dependent SDK refusals
  `lifecycle_outcome_unknown` (CLI exit code `16`). A server response carrying
  `sdk-lifecycle-request-withdrawn` or `application-lifecycle-request-withdrawn`,
  a bare gRPC status after hand-off, or conflicting evidence is also reported
  as `lifecycle_outcome_unknown`.
- **Recheck working frame, active collection, and units after every new
  attachment.** After Connect, Reconnect, Recover followed by Connect, or an
  MCP session reattachment, inspect SpatialAnalyzer's working frame, active
  collection, and units again before relying on measured results—for example
  with `utility_operations.get_working_frame_properties`,
  `construction_operations.get_active_collection_name`, and
  `utility_operations.get_active_units`.
- **Nothing is retried automatically.** Every changing command sends at most
  one request and never retries it or acts on recovery guidance on its own.
  After `lifecycle_failed`, `lifecycle_continuing`, or
  `lifecycle_outcome_unknown`, read lifecycle state first instead of sending
  the request again. A later read shows the station at that later moment; it
  cannot tell which caller produced the state or resolve an earlier MP outcome.
  After an unknown or continuing **Close**, inspect the station as well—do not
  send Close again on the strength of a state read alone, because observations
  can become stale within a generation, Close takes no expected state revision,
  and the server cannot distinguish a pending save prompt from a close the user
  declined.

## How Results and Exit Codes Work

Every lifecycle result uses envelope version `1` with top-level
`execution: null`. Top-level `failure` is `null` on success, so check `failure`
for `null` before reading `failure.kind` (which is `null` on a lifecycle
failure object). The `data` members used in this guide are `allowed`, `request`
(`null` for `lifecycle status` / `briosa_lifecycle_status`), `sdk_state`,
`spatial_analyzer_state`, `state_source`, `server_info`, `server_info_read`,
and `grpc_requests` (along with one internal format marker; see the
[Briosa CLI guide](https://github.com/spatialanalyzer/briosa/blob/v0.12.0/targets/2026.1.0529.7/docs/operations/briosa-cli.md#lifecycle-results)
for the complete schema). On MCP, `exit_code` is omitted; read `outcome`,
`failure`, and `data` inside `structuredContent` (or parse the second text
block in `content`).

For a changing command, `data.request` reports four independent facts alongside
`rpc`, `evidence`, `failure_kind`, `recovery_guidance`, and
`deadline_milliseconds`:

| Member | Values and Meaning |
| --- | --- |
| `request_sent` | `true` if `Briosa.Cli.exe` handed the changing request to the transport, `false` otherwise. |
| `acceptance` | `not_accepted`, `accepted`, or `unknown`. |
| `completion` | `ended`, `continuing`, `server_stopped_waiting` (server stopped waiting at the application startup or shutdown bound), `unknown`, or `null` before acceptance. |
| `effect` | `reached`, `not_reached`, `unknown`, or `null` when nothing was sent. State can show `reached` even after a typed failure (for example, a shutdown timeout whose final observation saw `SPATIAL_ANALYZER_APPLICATION_STATE_EXITED` for the named generation). A Close goal is reached at `SPATIAL_ANALYZER_APPLICATION_STATE_NOT_RUNNING` or at `SPATIAL_ANALYZER_APPLICATION_STATE_EXITED` for the exact named generation. |

`data.state_source` labels which channel supplied the state check—it does
**not** by itself guarantee a non-null or usable snapshot:

- On an SDK changing RPC, `data.state_source` is `"response"` or
  `"lifecycle_error"` when the reply or typed error carried a usable SDK
  snapshot. When an OK reply carries no usable SDK snapshot (which reports
  `lifecycle_outcome_unknown`), `data.state_source` stays `"read"` and
  `data.sdk_state` still holds the pre-request read—treat any `"read"` snapshot
  after a changing RPC as historical evidence from before the change. (On
  Connect and Reconnect, `data.spatial_analyzer_state` holds the pre-request
  read.)
- On an application changing RPC (Launch or Close), an OK reply sets
  `data.state_source` to `"response"` before validating the snapshot, so an
  empty or unusable OK reply can report `lifecycle_outcome_unknown` with
  `data.state_source == "response"` and `data.spatial_analyzer_state == null`.
  A bare transport error on an application change can leave
  `data.state_source == null`.

Always check `outcome == "succeeded"` (and the required non-null state fields)
rather than relying on `data.state_source` alone.

After a terminal typed reply from a changing RPC, `Briosa.Cli.exe` issues
`GetServerInfo` and (when the connection is still usable and cancellation has
not been requested) `GetSpatialAnalyzerSdkState` to update `data.server_info`
(setting `data.server_info_read` to `"after_request"` when verified) and to
inform identity guidance. The refresh does **not** overwrite `data.sdk_state`
or `data.spatial_analyzer_state` (on an application change `data.sdk_state`
remains `null` even after a successful refresh) and does **not** establish the
effect of an unknown change. If the refresh fails, the request's outcome stands
and the warning `lifecycle-refresh-failed` is added. Call `lifecycle status` /
`briosa_lifecycle_status` whenever you need a fresh observation of the
station's current state.

| CLI Exit Code | Outcome | MCP `isError` | MCP `mcp.do_not_retry` | Meaning |
| ---: | --- | --- | --- | --- |
| `0` | `succeeded` | `false` | `false` | For `lifecycle status` / `briosa_lifecycle_status`, the state read succeeded (even if the SDK is stopped or warnings are present). For a changing command, the request was accepted, ended, and state shows the requested goal. |
| `3` | `rejected_locally` | `true` | `false` | Refused locally before the changing request was sent (for example, missing grant, operator action required, application not identified, generation not shown in the MCP attachment, invalid session, unrecognized state, a local pre-send cancellation check, or caller-cancelled discovery). |
| `13` | `lifecycle_refused` | `true` | `false` | A typed server refusal established that this changing request was not accepted (`acceptance: "not_accepted"`). Read current state before choosing another change. |
| `14` | `lifecycle_failed` | `false` | `true` | An accepted or attempted request ended and failed. Read lifecycle state before acting again. |
| `15` | `lifecycle_continuing` | `false` | `true` | An accepted change may still be continuing, including when the server stopped waiting at the application startup or shutdown bound (`server_stopped_waiting`). Read lifecycle state; do not resend. |
| `16` | `lifecycle_outcome_unknown` | `false` | `true` | The caller cannot establish whether the changing request was accepted or what its final outcome is. A server reply or typed error may still have arrived (for example, a revision-dependent SDK refusal whose revision changed, a withdrawal diagnostic, or conflicting evidence); delivery itself is also uncertain when no trustworthy reply arrived (such as a bare gRPC status or dropped connection after hand-off). Read lifecycle state, inspect the station after an uncertain Close, and never resend the change to discover its result. |

On MCP, `exit_code` is not present, and `isError: false` with
`mcp.do_not_retry: true` is identical for `lifecycle_failed`,
`lifecycle_continuing`, and `lifecycle_outcome_unknown`; inspect
`structuredContent.outcome` and `structuredContent.data.request` to distinguish
them.

Existing outcomes keep their meanings—use these next steps when you see them:

- `usage_error` (CLI exit `2`): fix the CLI arguments or MCP tool arguments (on
  MCP, `mcp.argument_error` names the rule broken); nothing was sent.
- `rejected_locally` (CLI exit `3`): check `failure.diagnostic_code`. Caller
  cancellation during discovery (`GetServerInfo` or `ListCapabilities`) returns
  exit `3` (`client-cancelled-before-send`). For `lifecycle-state-not-understood`,
  retain the diagnostic and obtain a clean `lifecycle status` read before
  considering any change.
- `server_unreachable` (CLI exit `4`): restore server reachability and repeat a
  **read** (`lifecycle status` / `briosa_lifecycle_status`) first. A
  caller-cancelled lifecycle state read (`GetSpatialAnalyzerSdkState` or
  `GetSpatialAnalyzerState`) on the CLI can also report exit `4`
  (`lifecycle-read-failed`), with `data.request.request_sent: false` on a
  changing command or `data.request: null` on `lifecycle status`.
- `server_incompatible` (CLI exit `5`): fix the exact SpatialAnalyzer target or
  server version selection.
- `internal_error` (CLI exit `1`): retain the diagnostic and obtain a
  successful `lifecycle status` read before considering any change.

### Per-Request Timings

Every recognized lifecycle command and every visible lifecycle MCP tool that
returns a lifecycle result includes `data.grpc_requests` (and on MCP,
`structuredContent.data.grpc_requests` and its text copy in `content`): an
array of every gRPC call the command started—including discovery, pre-request
state reads, the changing request, and any post-request refresh reads—in
dispatch order. It is an empty array (`[]`) when a recognized lifecycle command
or visible lifecycle tool returns a lifecycle result without starting any gRPC
calls (such as a missing `--allow` grant, an invalid `--allow` value on a
recognized lifecycle command, or invalid arguments to a visible lifecycle MCP
tool). By contrast, a missing or misspelled CLI subcommand (such as
`lifecycle unknown`) returns ordinary CLI usage output (`data.usage`, exit code
`2`) with no `grpc_requests` array, a hidden (ungranted) MCP tool returns a
JSON-RPC protocol error (`Unknown tool.`), and a host-cancelled MCP tool call
receives no tool result.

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
[
  {"method": "/briosa.DiscoveryService/GetServerInfo", "status": "OK", "elapsed_milliseconds": 3.5},
  {"method": "/briosa.DiscoveryService/ListCapabilities", "status": "OK", "elapsed_milliseconds": 4.2},
  {"method": "/briosa.SpatialAnalyzerSdkLifecycle/GetSpatialAnalyzerSdkState", "status": "OK", "elapsed_milliseconds": 2.1},
  {"method": "/briosa.SpatialAnalyzerLifecycle/GetSpatialAnalyzerState", "status": "OK", "elapsed_milliseconds": 5.8}
]
```

Use `data.grpc_requests` to see which gRPC call a command reached and how long
each call took—for example, to tell a slow or timed-out server call apart from
a command refused locally before sending anything (`[]`) or stopped during
discovery. To measure a whole command, time the CLI process through exit (or on
MCP, time the whole tool call through receipt of the response, including any
wait for the session).

`data.grpc_requests` is **not** the outcome of the command. Always rely on
`outcome`, `data.request` (for changing commands), and the CLI exit code (or
MCP `structuredContent.outcome`, `structuredContent.data.request`, `isError`,
and `mcp.do_not_retry`) to determine whether a change was refused, accepted,
continuing, or unknown.

## Hosts With Short Tool Timeouts

Check your AI host's tool timeout against the default totals below, and leave
extra margin for local startup, processing, and waiting in the MCP session
queue. Discovery calls (`GetServerInfo`, `ListCapabilities`) and SDK-state
reads (`GetSpatialAnalyzerSdkState`) each have a **fixed 15-second deadline**.
The application-state read (`GetSpatialAnalyzerState`) and changing RPCs size
their deadlines from the server's published lifecycle bounds—or local fallback
defaults when a bound is absent or zero, as on Server 0.10.0—with no per-tool
`--deadline-seconds` override over MCP:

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
  lifecycle change was sent. On the CLI, a local pre-send cancellation check or
  caller-cancelled discovery returns exit `3` (`rejected_locally`,
  `client-cancelled-before-send`), while a caller-cancelled lifecycle state
  read can return exit `4` (`server_unreachable`, `lifecycle-read-failed`, with
  `data.request.request_sent: false` on a changing command or `data.request: null`
  on `lifecycle status`). On MCP, a cancelled tool call receives no tool
  response.
- **Cancelled after hand-off:** the host receives no tool response, and
  **hand-off does not establish delivery or acceptance**. The changing request
  may or may not have reached the server, may still be running under the
  server's bounds, or may already have finished for every program using the
  station (including if cancellation arrived during the post-reply refresh,
  which preserves the completed change on the server).
- **Session invalidation:** abandoning an in-flight request after Briosa began
  sending it invalidates the MCP session's verified connection. In observed
  ASP.NET Core 10.0.15 behavior (not a vendor guarantee), aborting an HTTP/2
  response can leave the next response on that connection unsent, so Briosa
  refuses further calls on the invalidated connection until you reattach.

### How to Continue After a Cancelled Call

<Steps>

1. Call `briosa_lifecycle_status` with `{}` first.
2. **Only if** it returns `rejected_locally` with `session-invalid`, read
   `mcp.session.attachment_id` from the refusal and call `briosa_status` with
   `{"reattach_attachment_id": "<attachment_id>"}`. Reattaching opens a new
   verified connection, forgets all generations shown on the old attachment,
   and means you must inspect SpatialAnalyzer's working frame, active
   collection, and units again before relying on measured values. If a status
   read or reattachment fails, stay at this step until a read succeeds.
3. Call `briosa_lifecycle_status` with `{}` again on the usable or new
   attachment to read the current SDK and application states and fresh
   generations. Decide your next action from that state—never resend a changing
   request to find out whether it happened. If the cancelled call was
   **Close**, inspect the station as well before taking another action.

</Steps>

## Walk-Through: Step Sequences

Both sequences below use `Briosa.Cli.exe` from the Server 0.12.0 package,
pointed at a running Briosa Server `0.10.2` or later
for SpatialAnalyzer `2026.1.0529.7` on `http://127.0.0.1:50051`. If you are
using Server `0.10.2` through `0.11.0`, save matching connected-SpatialAnalyzer
version evidence before starting the server (see
[Set Up Version Evidence](./control-center.md#set-up-version-evidence) for
Control Center's **Connection setup** while stopped, or server configuration
for a manually or client-launched server).

Apply these rules to every row in both sequences:

- **Envelope root and surface checks:**
  - **CLI:** require process exit code `0`, one valid JSON envelope, and
    `outcome == "succeeded"`. Every envelope member path in both tables
    (`outcome`, `data.*`, `execution.*`, `warnings[].code`) starts at the top
    level of the CLI JSON envelope.
  - **MCP:** there is no `exit_code`; require a returned tool result with outer
    `isError == false` and `structuredContent.outcome == "succeeded"`. A
    missing MCP tool response authorizes nothing. Every envelope member path in
    both tables (`outcome`, `data.*`, `execution.*`, `warnings[].code`,
    `mcp.*`) starts inside `structuredContent` (`isError` is on the outer MCP
    tool result, while `mcp.is_error` is inside `structuredContent`).
  - Replace every `<...>` placeholder with the positive integer returned by the
    earlier step—never substitute a literal number from another run or a stale
    variable.
- **Coordinated, exclusive use of the station (both cases):** Briosa's worker
  and SpatialAnalyzer target is single-tenant. The server's request queue keeps
  individual calls from interleaving inside the SDK, but it does **not** give
  any client exclusive use across multiple calls, and Briosa provides no lock,
  lease, or isolated client session. For the whole sequence, the operator must
  ensure that no other client, agent, or person starts, stops, connects,
  launches, or closes the SDK or SpatialAnalyzer—or changes the job the reads
  depend on—while the sequence runs. If another actor can change the target
  without the agent knowing, do not run the sequence unattended; if the agent
  learns that another actor changed the target, end the automated sequence and
  hand the station to the operator.
- **One uninterrupted Briosa server run (both cases):** Both Case 1 (from Step
  1 Status through Step 5 Stop, including Step 4 Read-only MP) and Case 2 (from
  Step 1 Status and Step 2 Launch through Step 7 Close) require one
  uninterrupted Briosa server run. SDK and application generations are positive
  integers scoped to one server run and can recur after a server restart; each
  standalone CLI invocation opens a new connection. A successful MP result as
  required by these sequences carries no worker generation (a typed MP
  operation error may report `execution.worker_generation` for diagnosis, but
  neither a successful MP result nor a typed error establishes server
  continuity or authorizes cleanup after a failed step). On the **CLI**,
  external station supervision is required to know the server did not restart.
  On **MCP**, one uninterrupted valid attachment (same
  `mcp.session.attachment_id` with no reattachment) establishes connection
  continuity; reattachment opens a new connection and forgets all generations
  shown on the old attachment. If the server restarts, continuity cannot be
  established, or an MCP session reattaches, **discard all saved generations**,
  end the automated sequence, read lifecycle status for diagnostics if
  possible, and hand the station to the operator.
- **What `outcome == "succeeded"` enforces (and what rows check explicitly):**
  - On a **changing command**, `outcome == "succeeded"` already enforces
    `data.request.request_sent == true`, `data.request.acceptance == "accepted"`,
    `data.request.completion == "ended"`, `data.request.effect == "reached"`,
    `data.request.evidence == "response"`, and `data.state_source == "response"`
    with a non-null validated reply snapshot matching the command's goal:
    - **Launch:** `data.spatial_analyzer_state.application_state == "SPATIAL_ANALYZER_APPLICATION_STATE_RUNNING"`,
      `data.spatial_analyzer_state.ownership == "SPATIAL_ANALYZER_OWNERSHIP_SERVER_LAUNCHED"`,
      `data.spatial_analyzer_state.diagnostic_code == "spatial-analyzer-running"`,
      and positive integer `data.spatial_analyzer_state.application_generation`.
    - **Start:** positive integer `data.sdk_state.sdk_generation` and
      `data.sdk_state.recovery_state == "SPATIAL_ANALYZER_SDK_RECOVERY_STATE_NOT_REQUIRED"`,
      but can still be already connected, already ready, or have a faulted
      connection—so the Start rows explicitly require
      `data.sdk_state.sdk_state == "SPATIAL_ANALYZER_SDK_STATE_RUNNING"` and
      `data.sdk_state.connection_state == "SPATIAL_ANALYZER_CONNECTION_STATE_DISCONNECTED"`
      (which together with `succeeded` also ensure
      `data.sdk_state.execution_readiness_state == "SPATIAL_ANALYZER_EXECUTION_READINESS_STATE_UNVERIFIED"`,
      `data.sdk_state.ready_for_mp == false`, and no
      `data.sdk_state.application_generation`).
    - **Connect:** `data.sdk_state.sdk_generation == <sdk-generation-from-start>`,
      `data.sdk_state.sdk_state == "SPATIAL_ANALYZER_SDK_STATE_READY"`,
      `data.sdk_state.connection_state == "SPATIAL_ANALYZER_CONNECTION_STATE_CONNECTED"`,
      `data.sdk_state.execution_readiness_state == "SPATIAL_ANALYZER_EXECUTION_READINESS_STATE_EXECUTION_READY"`,
      `data.sdk_state.ready_for_mp == true`, and
      `data.sdk_state.recovery_state == "SPATIAL_ANALYZER_SDK_RECOVERY_STATE_NOT_REQUIRED"`.
      A successful Connect may lack an application association (in which case
      the CLI adds `"application-not-associated"` in `warnings[].code`), and
      although the CLI validates the snapshots and refuses an ambiguous or
      explicitly unconfirmed target before sending Connect, `succeeded` does
      not compare `data.sdk_state.application_generation`—or the pre-request
      `data.spatial_analyzer_state` ownership, diagnostic code, and
      generation—with the application this workflow saved; the Connect rows
      check those comparisons and the warning explicitly.
    - **Stop:** `data.sdk_state` already has the **coherent stopped SDK shape**
      defined below.
    - **Close:** `data.spatial_analyzer_state.application_state == "SPATIAL_ANALYZER_APPLICATION_STATE_NOT_RUNNING"`
      (with `data.spatial_analyzer_state.ownership == "SPATIAL_ANALYZER_OWNERSHIP_NONE"`,
      `data.spatial_analyzer_state.diagnostic_code == "spatial-analyzer-not-running"`,
      and `data.spatial_analyzer_state.application_generation` absent), or
      `data.spatial_analyzer_state.application_state == "SPATIAL_ANALYZER_APPLICATION_STATE_EXITED"`
      (with `data.spatial_analyzer_state.ownership == "SPATIAL_ANALYZER_OWNERSHIP_NONE"`,
      `data.spatial_analyzer_state.diagnostic_code == "owned-spatial-analyzer-exited"`,
      and `data.spatial_analyzer_state.application_generation == <application-generation-from-launch>`).
  - On **`lifecycle status` / `briosa_lifecycle_status`**,
    `outcome == "succeeded"` checks only that both snapshots are understood—it
    does **not** require a stopped SDK to be coherently stopped, so both
    initial Status rows and stopped status checks require every field of the
    **coherent stopped SDK shape**:
    `data.sdk_state.sdk_state == "SPATIAL_ANALYZER_SDK_STATE_STOPPED"`,
    `data.sdk_state.connection_state == "SPATIAL_ANALYZER_CONNECTION_STATE_DISCONNECTED"`,
    `data.sdk_state.execution_readiness_state == "SPATIAL_ANALYZER_EXECUTION_READINESS_STATE_UNVERIFIED"`,
    `data.sdk_state.ready_for_mp == false`,
    `data.sdk_state.recovery_state == "SPATIAL_ANALYZER_SDK_RECOVERY_STATE_NOT_REQUIRED"`,
    and `data.sdk_state.sdk_generation` and `data.sdk_state.application_generation`
    absent (a retained historical `data.sdk_state.last_incident` is allowed).
    Similarly, a **coherent running-disconnected SDK shape** for
    `<sdk-generation-from-start>` requires
    `data.sdk_state.sdk_generation == <sdk-generation-from-start>`,
    `data.sdk_state.sdk_state == "SPATIAL_ANALYZER_SDK_STATE_RUNNING"`,
    `data.sdk_state.connection_state == "SPATIAL_ANALYZER_CONNECTION_STATE_DISCONNECTED"`,
    `data.sdk_state.execution_readiness_state == "SPATIAL_ANALYZER_EXECUTION_READINESS_STATE_UNVERIFIED"`,
    `data.sdk_state.ready_for_mp == false`,
    `data.sdk_state.recovery_state == "SPATIAL_ANALYZER_SDK_RECOVERY_STATE_NOT_REQUIRED"`,
    and `data.sdk_state.application_generation` absent.
- **Later evidence and same-run status check before a dependent step:**
  - When a changing step returns `outcome == "succeeded"`, `data.sdk_state` (or
    `data.spatial_analyzer_state`) is the reply from that RPC, while
    `data.server_info` with `data.server_info_read == "after_request"` is a
    newer post-request discovery observation. Discovery projections differ from
    lifecycle snapshots (a stopped or never-started worker can report
    `SPATIAL_ANALYZER_CONNECTION_STATE_UNSPECIFIED` and
    `SPATIAL_ANALYZER_EXECUTION_READINESS_STATE_UNSPECIFIED` in
    `data.server_info`, and a running disconnected worker reports
    `data.server_info.worker_state == "WORKER_RUNTIME_STATE_READY"`), so do not
    require byte-for-byte equality with `data.sdk_state`. Reject any refreshed
    `data.server_info` that contradicts the state produced by that step (for
    example, an active or ready worker after Stop).
  - Because `data.server_info` carries neither the current SDK generation nor
    application ownership or generation, a passing automatic refresh **cannot
    by itself authorize a step that depends on them**. Before any step that
    depends on a current generation or owner—before Start after Launch, before
    Connect after Start, before MP reads after Connect, before relying on MP
    read results for the named job and before Stop after the MP reads, and
    before Close after Stop—run a successful same-run `lifecycle status` /
    `briosa_lifecycle_status` read (`outcome == "succeeded"`, CLI exit `0` /
    MCP outer `isError == false`) that meets the conditions in that step's
    row. Where a saved SDK generation, application association, or application
    owner and generation applies at that point, it must still match the value
    this workflow saved. After a successful Stop the SDK reports no generation
    and no application association, so the read before Close requires both to
    be absent and checks that the saved application is still running under
    server ownership, as the Case 2 row states.
  - A status read only **supplements** a step that itself succeeded—it can
    **never** replace a failed, refused, continuing, cancelled, malformed,
    missing, or indeterminate changing step (a failed or unknown Stop still
    ends Case 2).
  - **Residual limit:** A status read observes the station at one moment (and
    reads SDK state and application state in two separate RPCs). It can reveal
    a change that has already happened, but it cannot reserve the worker, the
    application, or the job for the next call.
- **Uniform halt rule:** On any non-`succeeded` outcome, missing MCP response,
  lost continuity, evidence of concurrent target changes, or unmet row or
  status-check condition, **end the automated sequence**, do not resend any
  changing request automatically, read lifecycle status for diagnostics if
  possible, and hand the station to the operator. If the diagnostic status read
  itself fails—or if the MCP attachment is invalid (an invalid MCP attachment
  refuses `briosa_lifecycle_status` with `session-invalid` until a new
  attachment is established)—**hand the station to the operator immediately**;
  reattaching or reading status never reopens a changing branch of the stopped
  sequence.

### Case 1: Already-Open SpatialAnalyzer (`sdk-lifecycle`)

**Preconditions:**

- One licensed copy of SpatialAnalyzer `2026.1.0529.7` is already open as the
  sole eligible instance serving SDK communication ports (externally owned),
  and the SDK is stopped.
- **Coordinated, exclusive use of the station** for the whole sequence: the
  operator ensures no other client, agent, or person changes the SDK,
  SpatialAnalyzer, or the open job while the sequence runs.
- **One uninterrupted Briosa server run from Step 1 (Status) through Step 5
  (Stop)**, including Step 4 (Read-only MP; a successful MP result carries no
  worker generation and does not re-establish server continuity). Establish
  continuity through external station supervision on the CLI, or one
  uninterrupted valid attachment (unchanged `mcp.session.attachment_id`, no
  reattachment) on MCP. If the server restarts, continuity is uncertain, or MCP
  reattaches, discard `<observed-application-generation>` and
  `<sdk-generation-from-start>`, stop, read lifecycle status if possible, and
  hand the station to the operator.
- `--allow sdk-lifecycle` is granted.

| Step | CLI Command / MCP Tool Call | Required Result Before Next Step | On Anything Else |
| --- | --- | --- | --- |
| 1. Status (no grant) | **CLI:** `.\Briosa.Cli.exe lifecycle status`<br />**MCP:** `briosa_lifecycle_status` `{}` | `outcome == "succeeded"` (CLI exit `0`; MCP outer `isError == false`); coherent stopped SDK shape (`data.sdk_state.sdk_state == "SPATIAL_ANALYZER_SDK_STATE_STOPPED"`, `data.sdk_state.connection_state == "SPATIAL_ANALYZER_CONNECTION_STATE_DISCONNECTED"`, `data.sdk_state.execution_readiness_state == "SPATIAL_ANALYZER_EXECUTION_READINESS_STATE_UNVERIFIED"`, `data.sdk_state.ready_for_mp == false`, `data.sdk_state.recovery_state == "SPATIAL_ANALYZER_SDK_RECOVERY_STATE_NOT_REQUIRED"`, and `data.sdk_state.sdk_generation` and `data.sdk_state.application_generation` absent); `data.spatial_analyzer_state.application_state == "SPATIAL_ANALYZER_APPLICATION_STATE_RUNNING"`, `data.spatial_analyzer_state.ownership == "SPATIAL_ANALYZER_OWNERSHIP_EXTERNAL"`, `data.spatial_analyzer_state.diagnostic_code == "external-spatial-analyzer-running"`, and positive integer `data.spatial_analyzer_state.application_generation`. Retain `data.spatial_analyzer_state.application_generation` as `<observed-application-generation>`. | Stop and hand the station to the operator—including on contradictory stopped SDK fields (or `"sdk-connected-application-not-running"` in `warnings[].code`), `data.spatial_analyzer_state.diagnostic_code == "external-spatial-analyzer-unconfirmed"`, or an ambiguous or faulted application state. |
| 2. Start SDK | **CLI:** `.\Briosa.Cli.exe lifecycle start-spatial-analyzer-sdk --allow sdk-lifecycle`<br />**MCP:** `briosa_start_spatial_analyzer_sdk` `{}` | Same uninterrupted server run as Step 1. `outcome == "succeeded"` (CLI exit `0`; MCP outer `isError == false`); `data.sdk_state.sdk_state == "SPATIAL_ANALYZER_SDK_STATE_RUNNING"`, `data.sdk_state.connection_state == "SPATIAL_ANALYZER_CONNECTION_STATE_DISCONNECTED"`, and positive integer `data.sdk_state.sdk_generation` (ordinary packaged worker). Retain `data.sdk_state.sdk_generation` as `<sdk-generation-from-start>`. If `data.server_info_read == "after_request"`, verify `data.server_info.worker_state == "WORKER_RUNTIME_STATE_READY"`, `data.server_info.spatial_analyzer_connection_state == "SPATIAL_ANALYZER_CONNECTION_STATE_DISCONNECTED"`, `data.server_info.spatial_analyzer_execution_readiness_state == "SPATIAL_ANALYZER_EXECUTION_READINESS_STATE_UNVERIFIED"`, and `data.server_info.ready_for_mp == false`. Before Step 3 (even when the automatic refresh succeeded), run the same-run status check confirming the coherent running-disconnected SDK shape for `<sdk-generation-from-start>` and `data.spatial_analyzer_state` matching Step 1's externally owned running shape for `<observed-application-generation>`. | Apply the uniform halt rule (do not resend Start). If Start reports an already-connected, already-ready, or faulted-connection worker, or refreshed `data.server_info` or the pre-Connect status check diverges, stop and hand the station to the operator before Connect. |
| 3. Connect | **CLI:** `.\Briosa.Cli.exe lifecycle connect-to-spatial-analyzer --allow sdk-lifecycle --expected-sdk-generation <sdk-generation-from-start>`<br />**MCP:** `briosa_connect_to_spatial_analyzer` `{"expected_sdk_generation": <sdk-generation-from-start>}` | Same uninterrupted server run as Steps 1–2. `outcome == "succeeded"` (CLI exit `0`; MCP outer `isError == false`; guarantees `data.sdk_state.sdk_generation == <sdk-generation-from-start>`, `data.sdk_state.sdk_state == "SPATIAL_ANALYZER_SDK_STATE_READY"`, `data.sdk_state.connection_state == "SPATIAL_ANALYZER_CONNECTION_STATE_CONNECTED"`, `data.sdk_state.execution_readiness_state == "SPATIAL_ANALYZER_EXECUTION_READINESS_STATE_EXECUTION_READY"`, `data.sdk_state.ready_for_mp == true`, and `data.sdk_state.recovery_state == "SPATIAL_ANALYZER_SDK_RECOVERY_STATE_NOT_REQUIRED"`); no `"application-not-associated"` in `warnings[].code`; `data.sdk_state.application_generation == <observed-application-generation>`; **and** the saved pre-request observation matches (`data.spatial_analyzer_state.application_state == "SPATIAL_ANALYZER_APPLICATION_STATE_RUNNING"`, `data.spatial_analyzer_state.ownership == "SPATIAL_ANALYZER_OWNERSHIP_EXTERNAL"`, `data.spatial_analyzer_state.diagnostic_code == "external-spatial-analyzer-running"`, and `data.spatial_analyzer_state.application_generation == <observed-application-generation>`). If `data.server_info_read == "after_request"`, verify `data.server_info.worker_state == "WORKER_RUNTIME_STATE_READY"`, `data.server_info.spatial_analyzer_connection_state == "SPATIAL_ANALYZER_CONNECTION_STATE_CONNECTED"`, `data.server_info.spatial_analyzer_execution_readiness_state == "SPATIAL_ANALYZER_EXECUTION_READINESS_STATE_EXECUTION_READY"`, and `data.server_info.ready_for_mp == true`. Before Step 4 (even when the automatic refresh succeeded), run the same-run status check confirming `data.sdk_state.sdk_generation == <sdk-generation-from-start>`, `data.sdk_state.sdk_state == "SPATIAL_ANALYZER_SDK_STATE_READY"`, `data.sdk_state.application_generation == <observed-application-generation>`, and `data.spatial_analyzer_state` matching Step 1's externally owned running shape for `<observed-application-generation>`. | Apply the uniform halt rule (do not resend Connect). If `"application-not-associated"` is present, `data.sdk_state.application_generation` or pre-request `data.spatial_analyzer_state` contradicts `<observed-application-generation>`, or refreshed `data.server_info` or the pre-MP status check diverges, hand the station to the operator before querying—exact-release readiness alone does not identify the job, and pre-request `data.spatial_analyzer_state` alone cannot establish Connect's result. |
| 4. Read-only MP | **CLI:** `.\Briosa.Cli.exe call utility_operations.get_working_frame_properties --json '{}'`<br />**MCP:** `briosa_query` `{"operation_id": "utility_operations.get_working_frame_properties", "request": {}}` | Same uninterrupted server run as Steps 1–3. Require `outcome == "succeeded"` (CLI exit `0`; MCP outer `isError == false`), `execution.disposition == "EXECUTION_DISPOSITION_COMPLETED"`, and `data.result_delivery == "inline"` (or `data.result_delivery == "file"` with `data.result_file.verification == "matched"` and `data.result_delivery_error == null`). Before relying on measured values, run `construction_operations.get_active_collection_name` and `utility_operations.get_active_units` (each with empty request `{}`; see [Safety Limits and Shared-Station Rules](#safety-limits-and-shared-station-rules)) and apply the exact same checks to each read whose values the agent will use—a successful working-frame read establishes only its own result. After the reads—before using their results for the named job and before calling Step 5—run the same-run status check confirming `data.sdk_state.sdk_generation == <sdk-generation-from-start>`, `data.sdk_state.sdk_state == "SPATIAL_ANALYZER_SDK_STATE_READY"`, `data.sdk_state.application_generation == <observed-application-generation>`, and `data.spatial_analyzer_state` matching Step 1's externally owned running shape for `<observed-application-generation>`. | Apply the uniform halt rule. Check `outcome`, `execution`, and `failure` (and `mcp.do_not_retry` on MCP); never blindly retry an unknown or failed MP call. A typed MP error may report `execution.worker_generation` for diagnosis, but neither a successful result nor an error establishes server continuity or authorizes cleanup after a failed step—hand over to the operator. |
| 5. Stop SDK | **CLI:** `.\Briosa.Cli.exe lifecycle stop-spatial-analyzer-sdk --allow sdk-lifecycle --expected-sdk-generation <sdk-generation-from-start>`<br />**MCP:** `briosa_stop_spatial_analyzer_sdk` `{"expected_sdk_generation": <sdk-generation-from-start>}` | Same uninterrupted server run as Steps 1–4, reached after Step 4's post-read status check confirmed `<sdk-generation-from-start>` (successful MP reads carry no worker generation and do not re-establish continuity; if continuity was lost or MCP reattached, discard `<sdk-generation-from-start>` and hand over to the operator instead of calling Stop). `outcome == "succeeded"` (CLI exit `0`; MCP outer `isError == false`; guarantees `data.sdk_state` has the coherent stopped SDK shape). If `data.server_info_read == "after_request"`, verify `data.server_info.worker_state == "WORKER_RUNTIME_STATE_STOPPED"`, `data.server_info.ready_for_mp == false`, `data.server_info.spatial_analyzer_connection_state` is `"SPATIAL_ANALYZER_CONNECTION_STATE_DISCONNECTED"` or `"SPATIAL_ANALYZER_CONNECTION_STATE_UNSPECIFIED"`, and `data.server_info.spatial_analyzer_execution_readiness_state` is `"SPATIAL_ANALYZER_EXECUTION_READINESS_STATE_UNVERIFIED"` or `"SPATIAL_ANALYZER_EXECUTION_READINESS_STATE_UNSPECIFIED"` (if newer `data.server_info` shows an active worker, read status if possible and notify the operator). Finish here—`Briosa.Server.exe` stays running and Briosa does not close the externally opened SpatialAnalyzer; do not call Close. | Apply the uniform halt rule (do not resend Stop automatically). |

### Case 2: Dedicated Station With Launch and Close (`application-lifecycle` and `sdk-lifecycle`)

**Preconditions:**

- **Independently confirmed empty, dedicated station.** The computer is set
  aside for unattended launch with one SpatialAnalyzer `2026.1.0529.7`
  installation, nobody else's open work, and independent confirmation that no
  SpatialAnalyzer process is running. The server's
  `SPATIAL_ANALYZER_APPLICATION_STATE_NOT_RUNNING`, `..._EXITED`, or
  `..._FAULTED` observation means only that the server may *attempt* Launch—it
  does **not** prove no SpatialAnalyzer is running: even `NOT_RUNNING` can miss
  an inaccessible process, `external-spatial-analyzer-exited` can result from
  consecutive unconfirmed reads without an observed exit, and `FAULTED`
  (`spatial-analyzer-launch-failed`) reports a prior launch failure that needs
  operator inspection first.
- **Coordinated, exclusive use of the station** for the whole sequence: the
  operator ensures no other client, agent, or person starts, stops, connects,
  launches, or closes the SDK or SpatialAnalyzer—or changes the job the reads
  depend on—while the sequence runs.
- **One uninterrupted Briosa server run from Step 1 (Status) and Step 2
  (Launch) through Step 7 (Close).** Close verifies ownership using the current
  server instance's owned process, refreshed application state, selected
  process identity, and matching generation, and also requires the SDK to be
  stopped (`sdk-must-be-stopped-first` if active). Because the request carries
  only `expected_application_generation` and supplies no cross-restart workflow
  identity, those checks cannot distinguish a generation number reused after a
  server restart. Each standalone CLI command opens a new connection (requiring
  external station supervision for continuity), whereas on MCP one
  uninterrupted valid attachment (unchanged `mcp.session.attachment_id`, no
  reattachment) retains connection continuity to that server run. If the Briosa
  server restarts, continuity cannot be established, or MCP reattaches,
  **discard all saved generations, end the automated sequence, read lifecycle
  status if possible, and hand the station to the operator**—a later status
  read showing the same generation number and
  `SPATIAL_ANALYZER_OWNERSHIP_SERVER_LAUNCHED` is not enough.
- Both `--allow application-lifecycle` and `--allow sdk-lifecycle` are granted.

| Step | CLI Command / MCP Tool Call | Required Result Before Next Step | On Anything Else |
| --- | --- | --- | --- |
| 1. Status (no grant) | **CLI:** `.\Briosa.Cli.exe lifecycle status`<br />**MCP:** `briosa_lifecycle_status` `{}` | `outcome == "succeeded"` (CLI exit `0`; MCP outer `isError == false`); coherent stopped SDK shape (`data.sdk_state.sdk_state == "SPATIAL_ANALYZER_SDK_STATE_STOPPED"`, `data.sdk_state.connection_state == "SPATIAL_ANALYZER_CONNECTION_STATE_DISCONNECTED"`, `data.sdk_state.execution_readiness_state == "SPATIAL_ANALYZER_EXECUTION_READINESS_STATE_UNVERIFIED"`, `data.sdk_state.ready_for_mp == false`, `data.sdk_state.recovery_state == "SPATIAL_ANALYZER_SDK_RECOVERY_STATE_NOT_REQUIRED"`, and `data.sdk_state.sdk_generation` and `data.sdk_state.application_generation` absent); `data.spatial_analyzer_state.application_state == "SPATIAL_ANALYZER_APPLICATION_STATE_NOT_RUNNING"`, `data.spatial_analyzer_state.ownership == "SPATIAL_ANALYZER_OWNERSHIP_NONE"`, `data.spatial_analyzer_state.diagnostic_code == "spatial-analyzer-not-running"`, and `data.spatial_analyzer_state.application_generation` absent, alongside independent confirmation that the station is empty. | Stop and hand the station to the operator—including on contradictory stopped SDK fields (or `"sdk-connected-application-not-running"` in `warnings[].code`), `SPATIAL_ANALYZER_APPLICATION_STATE_EXITED` (which may be an inconclusive `"external-spatial-analyzer-exited"`), or `SPATIAL_ANALYZER_APPLICATION_STATE_FAULTED` (prior launch failure). |
| 2. Launch SA | **CLI:** `.\Briosa.Cli.exe lifecycle launch-spatial-analyzer --allow application-lifecycle --start-minimized`<br />**MCP:** `briosa_launch_spatial_analyzer` `{"start_minimized": true}` | Same uninterrupted server run as Step 1. `outcome == "succeeded"` (CLI exit `0`; MCP outer `isError == false`; guarantees `data.spatial_analyzer_state.application_state == "SPATIAL_ANALYZER_APPLICATION_STATE_RUNNING"`, `data.spatial_analyzer_state.ownership == "SPATIAL_ANALYZER_OWNERSHIP_SERVER_LAUNCHED"`, `data.spatial_analyzer_state.diagnostic_code == "spatial-analyzer-running"`, and positive integer `data.spatial_analyzer_state.application_generation`; `data.sdk_state` remains `null` on Launch). Retain `data.spatial_analyzer_state.application_generation` as `<application-generation-from-launch>`. If `data.server_info_read == "after_request"`, verify `data.server_info.worker_state == "WORKER_RUNTIME_STATE_STOPPED"`, `data.server_info.ready_for_mp == false`, `data.server_info.spatial_analyzer_connection_state` is `"SPATIAL_ANALYZER_CONNECTION_STATE_DISCONNECTED"` or `"SPATIAL_ANALYZER_CONNECTION_STATE_UNSPECIFIED"`, and `data.server_info.spatial_analyzer_execution_readiness_state` is `"SPATIAL_ANALYZER_EXECUTION_READINESS_STATE_UNVERIFIED"` or `"SPATIAL_ANALYZER_EXECUTION_READINESS_STATE_UNSPECIFIED"`. Before Step 3 (even when the automatic refresh succeeded), run the same-run status check confirming the coherent stopped SDK shape and `data.spatial_analyzer_state` matching Step 2's server-launched running shape for `<application-generation-from-launch>`. | Apply the uniform halt rule (do not resend Launch and do not proceed to Start or Close). |
| 3. Start SDK | **CLI:** `.\Briosa.Cli.exe lifecycle start-spatial-analyzer-sdk --allow sdk-lifecycle`<br />**MCP:** `briosa_start_spatial_analyzer_sdk` `{}` | Same uninterrupted server run as Steps 1–2. `outcome == "succeeded"` (CLI exit `0`; MCP outer `isError == false`); `data.sdk_state.sdk_state == "SPATIAL_ANALYZER_SDK_STATE_RUNNING"`, `data.sdk_state.connection_state == "SPATIAL_ANALYZER_CONNECTION_STATE_DISCONNECTED"`, and positive integer `data.sdk_state.sdk_generation` (ordinary packaged worker). Retain `data.sdk_state.sdk_generation` as `<sdk-generation-from-start>`. If `data.server_info_read == "after_request"`, verify `data.server_info.worker_state == "WORKER_RUNTIME_STATE_READY"`, `data.server_info.spatial_analyzer_connection_state == "SPATIAL_ANALYZER_CONNECTION_STATE_DISCONNECTED"`, `data.server_info.spatial_analyzer_execution_readiness_state == "SPATIAL_ANALYZER_EXECUTION_READINESS_STATE_UNVERIFIED"`, and `data.server_info.ready_for_mp == false`. Before Step 4 (even when the automatic refresh succeeded), run the same-run status check confirming the coherent running-disconnected SDK shape for `<sdk-generation-from-start>` and `data.spatial_analyzer_state` matching Step 2's server-launched running shape for `<application-generation-from-launch>`. | Apply the uniform halt rule (do not resend Start). If Start reports an already-connected, already-ready, or faulted-connection worker, or refreshed `data.server_info` or the pre-Connect status check diverges, stop and hand the station to the operator before Connect. |
| 4. Connect | **CLI:** `.\Briosa.Cli.exe lifecycle connect-to-spatial-analyzer --allow sdk-lifecycle --expected-sdk-generation <sdk-generation-from-start>`<br />**MCP:** `briosa_connect_to_spatial_analyzer` `{"expected_sdk_generation": <sdk-generation-from-start>}` | Same uninterrupted server run as Steps 1–3. `outcome == "succeeded"` (CLI exit `0`; MCP outer `isError == false`; guarantees `data.sdk_state.sdk_generation == <sdk-generation-from-start>`, `data.sdk_state.sdk_state == "SPATIAL_ANALYZER_SDK_STATE_READY"`, `data.sdk_state.connection_state == "SPATIAL_ANALYZER_CONNECTION_STATE_CONNECTED"`, `data.sdk_state.execution_readiness_state == "SPATIAL_ANALYZER_EXECUTION_READINESS_STATE_EXECUTION_READY"`, `data.sdk_state.ready_for_mp == true`, and `data.sdk_state.recovery_state == "SPATIAL_ANALYZER_SDK_RECOVERY_STATE_NOT_REQUIRED"`); no `"application-not-associated"` in `warnings[].code`; `data.sdk_state.application_generation == <application-generation-from-launch>`; **and** the saved pre-request observation matches (`data.spatial_analyzer_state.application_state == "SPATIAL_ANALYZER_APPLICATION_STATE_RUNNING"`, `data.spatial_analyzer_state.ownership == "SPATIAL_ANALYZER_OWNERSHIP_SERVER_LAUNCHED"`, `data.spatial_analyzer_state.diagnostic_code == "spatial-analyzer-running"`, and `data.spatial_analyzer_state.application_generation == <application-generation-from-launch>`). If `data.server_info_read == "after_request"`, verify `data.server_info.worker_state == "WORKER_RUNTIME_STATE_READY"`, `data.server_info.spatial_analyzer_connection_state == "SPATIAL_ANALYZER_CONNECTION_STATE_CONNECTED"`, `data.server_info.spatial_analyzer_execution_readiness_state == "SPATIAL_ANALYZER_EXECUTION_READINESS_STATE_EXECUTION_READY"`, and `data.server_info.ready_for_mp == true`. Before Step 5 (even when the automatic refresh succeeded), run the same-run status check confirming `data.sdk_state.sdk_generation == <sdk-generation-from-start>`, `data.sdk_state.sdk_state == "SPATIAL_ANALYZER_SDK_STATE_READY"`, `data.sdk_state.application_generation == <application-generation-from-launch>`, and `data.spatial_analyzer_state` matching Step 2's server-launched running shape for `<application-generation-from-launch>`. | Apply the uniform halt rule (do not resend Connect). If `"application-not-associated"` is present, `data.sdk_state.application_generation` or pre-request `data.spatial_analyzer_state` contradicts `<application-generation-from-launch>`, or refreshed `data.server_info` or the pre-MP status check diverges, hand the station to the operator before querying or closing—pre-request `data.spatial_analyzer_state` alone cannot establish Connect's result. |
| 5. Read-only MP | **CLI:** `.\Briosa.Cli.exe call utility_operations.get_working_frame_properties --json '{}'`<br />**MCP:** `briosa_query` `{"operation_id": "utility_operations.get_working_frame_properties", "request": {}}` | Same uninterrupted server run as Steps 1–4. Require `outcome == "succeeded"` (CLI exit `0`; MCP outer `isError == false`), `execution.disposition == "EXECUTION_DISPOSITION_COMPLETED"`, and `data.result_delivery == "inline"` (or `data.result_delivery == "file"` with `data.result_file.verification == "matched"` and `data.result_delivery_error == null`). Before relying on measured values, run `construction_operations.get_active_collection_name` and `utility_operations.get_active_units` (each with empty request `{}`; see [Safety Limits and Shared-Station Rules](#safety-limits-and-shared-station-rules)) and apply the exact same checks to each read whose values the agent will use—a successful working-frame read establishes only its own result. After the reads—before using their results for the named job and before calling Step 6—run the same-run status check confirming `data.sdk_state.sdk_generation == <sdk-generation-from-start>`, `data.sdk_state.sdk_state == "SPATIAL_ANALYZER_SDK_STATE_READY"`, `data.sdk_state.application_generation == <application-generation-from-launch>`, and `data.spatial_analyzer_state` matching Step 2's server-launched running shape for `<application-generation-from-launch>`. | Apply the uniform halt rule. Check `outcome`, `execution`, and `failure` (and `mcp.do_not_retry` on MCP); never blindly retry an unknown or failed MP call. A typed MP error may report `execution.worker_generation` for diagnosis, but neither a successful result nor an error establishes server continuity or authorizes cleanup after a failed step—hand over to the operator. |
| 6. Stop SDK | **CLI:** `.\Briosa.Cli.exe lifecycle stop-spatial-analyzer-sdk --allow sdk-lifecycle --expected-sdk-generation <sdk-generation-from-start>`<br />**MCP:** `briosa_stop_spatial_analyzer_sdk` `{"expected_sdk_generation": <sdk-generation-from-start>}` | Same uninterrupted server run as Steps 1–5, reached after Step 5's post-read status check confirmed `<sdk-generation-from-start>` (successful MP reads carry no worker generation and do not re-establish continuity; if continuity was lost or MCP reattached, discard saved generations and hand over to the operator instead of calling Stop or Close). Step 6's **own** fresh result must have `outcome == "succeeded"` (CLI exit `0`; MCP outer `isError == false`; guarantees `data.sdk_state` has the coherent stopped SDK shape). If `data.server_info_read == "after_request"`, verify `data.server_info.worker_state == "WORKER_RUNTIME_STATE_STOPPED"`, `data.server_info.ready_for_mp == false`, `data.server_info.spatial_analyzer_connection_state` is `"SPATIAL_ANALYZER_CONNECTION_STATE_DISCONNECTED"` or `"SPATIAL_ANALYZER_CONNECTION_STATE_UNSPECIFIED"`, and `data.server_info.spatial_analyzer_execution_readiness_state` is `"SPATIAL_ANALYZER_EXECUTION_READINESS_STATE_UNVERIFIED"` or `"SPATIAL_ANALYZER_EXECUTION_READINESS_STATE_UNSPECIFIED"`. Before Step 7 (even when the automatic refresh succeeded), run the same-run status check confirming the coherent stopped SDK shape and `data.spatial_analyzer_state` matching Step 2's server-launched running shape for `<application-generation-from-launch>`. | **End the automated sequence**—do not resend Stop and do **not** proceed to Close. Apply the uniform halt rule (hand off immediately if diagnostic status fails or the MCP attachment is invalid). Only Step 6's own fresh `outcome == "succeeded"` Stop result plus the post-Stop checks above can advance to Step 7; a later status read showing `SPATIAL_ANALYZER_SDK_STATE_STOPPED` after a failed, refused, continuing, cancelled, malformed, missing, or indeterminate Stop cannot reopen Step 7, and a refreshed active/ready worker or changed application halts Close. |
| 7. Close SA | **CLI:** `.\Briosa.Cli.exe lifecycle close-owned-spatial-analyzer --allow application-lifecycle --expected-application-generation <application-generation-from-launch>`<br />**MCP:** `briosa_close_owned_spatial_analyzer` `{"expected_application_generation": <application-generation-from-launch>}` | Same uninterrupted server run as Steps 1–6, reached **only** after Step 6 satisfied every condition above (if the server restarted, continuity is uncertain, or MCP reattaches, discard `<application-generation-from-launch>` and hand over to the operator). `outcome == "succeeded"` (CLI exit `0`; MCP outer `isError == false`; guarantees `data.spatial_analyzer_state.application_state == "SPATIAL_ANALYZER_APPLICATION_STATE_NOT_RUNNING"` with `data.spatial_analyzer_state.ownership == "SPATIAL_ANALYZER_OWNERSHIP_NONE"` and `data.spatial_analyzer_state.diagnostic_code == "spatial-analyzer-not-running"`, **or** `data.spatial_analyzer_state.application_state == "SPATIAL_ANALYZER_APPLICATION_STATE_EXITED"` with `data.spatial_analyzer_state.ownership == "SPATIAL_ANALYZER_OWNERSHIP_NONE"`, `data.spatial_analyzer_state.diagnostic_code == "owned-spatial-analyzer-exited"`, and `data.spatial_analyzer_state.application_generation == <application-generation-from-launch>`). | Apply the uniform halt rule and **inspect the station**; never resend Close on the strength of a state read alone. |

## Current Validation Status

The lifecycle commands and their MCP tools have been tested against an
in-process fake server and against the packaged Briosa server with a fake worker
and fake application. They have not yet been run against a licensed
SpatialAnalyzer installation; that check is tracked in
[spatialanalyzer/briosa issue 497](https://github.com/spatialanalyzer/briosa/issues/497).
Do not treat fake-worker tests as licensed SpatialAnalyzer validation. (The
read-only CLI commands and read-only MCP tools were run against a licensed
SpatialAnalyzer `2026.1.0529.7` installation in the Server 0.12.0 smoke check.)

## Reference Guides

- [Briosa CLI and MCP Server](./cli-and-mcp.md)
- [Manage Briosa, SDK, and SpatialAnalyzer Lifecycles](../concepts/client-lifecycle.md)
- [Windows Control Center](./control-center.md)
- [Briosa CLI guide (v0.12.0)](https://github.com/spatialanalyzer/briosa/blob/v0.12.0/targets/2026.1.0529.7/docs/operations/briosa-cli.md#sdk-lifecycle-commands)
- [Briosa MCP server guide (v0.12.0)](https://github.com/spatialanalyzer/briosa/blob/v0.12.0/targets/2026.1.0529.7/docs/operations/briosa-mcp.md#sdk-lifecycle-grant)
- [Workflow isolation guide (v0.12.0)](https://github.com/spatialanalyzer/briosa/blob/v0.12.0/targets/2026.1.0529.7/docs/operations/workflow-isolation.md#lifecycle-changes-on-a-shared-station)
- [Threat model (v0.12.0)](https://github.com/spatialanalyzer/briosa/blob/v0.12.0/targets/2026.1.0529.7/docs/security/threat-model.md)
