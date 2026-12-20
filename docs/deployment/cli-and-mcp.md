---
title: Briosa CLI and MCP Server
description: Inspect a live SpatialAnalyzer session with Briosa.Cli.exe through a JSON command line or a local stdio Model Context Protocol server.
---

# Briosa CLI and MCP Server

`Briosa.Cli.exe` lets scripts, terminals, and local artificial intelligence (AI)
hosts inspect a live SpatialAnalyzer (SA) session (`2026.1.0529.7` or
`2024.1.0508.5`, using the package for your exact target) through a Briosa
server already running on the same Windows computer, without writing a custom
client program.

Use the executable from your server's own package. For Server 0.14.0, both
the CLI and MCP check compatibility 4.1 before submitting an operation.
See [Compatible Server Versions](#compatible-server-versions).

The executable has two modes.

- A **JavaScript Object Notation (JSON) Command-Line Interface (CLI)** that
  prints one JSON document per command to standard output.
- A **local Model Context Protocol (MCP) server** (`Briosa.Cli.exe mcp`) over
  standard input and output (stdio) that exposes six read-only tools by default
  in Server `0.12.0` and later for SA `2026.1.0529.7` and in Server `0.13.0`
  and later for SA `2024.1.0508.5` (five in Server `0.11.0` for SA
  `2026.1.0529.7`), plus opt-in lifecycle tools with `--allow`, to an AI host
  such as a desktop chat app or editor agent.

:::note[Availability by SpatialAnalyzer Target and Server Version]

`Briosa.Cli.exe` sits at the root of the Windows x64 server package, beside
`Briosa.Server.exe`, and uses the package's bundled .NET runtime, so no
separate runtime installation is needed. Each exact SpatialAnalyzer release is
a separate product:

- **SpatialAnalyzer `2026.1.0529.7`:** Included starting with
  [Briosa Server 0.11.0](https://github.com/spatialanalyzer/briosa/releases/tag/v0.11.0).
  [Briosa Server 0.12.0](https://github.com/spatialanalyzer/briosa/releases/tag/v0.12.0)
  adds read-only lifecycle status by default (`lifecycle status` and
  `briosa_lifecycle_status`) and opt-in SDK and owned-application lifecycle
  commands (`--allow sdk-lifecycle` and `--allow application-lifecycle`); core
  paths passed a single-station licensed SA `2026.1.0529.7` check on December 4,
  2026 against signed Server `0.12.0`, while Reconnect, Recover, Launch and
  Close over MCP, and failure cases remain covered only by portable tests (see
  [Current Validation Status](./agent-lifecycle-control.md#current-validation-status)).
  [Briosa Server 0.13.0](https://github.com/spatialanalyzer/briosa/releases/tag/v0.13.0)
  updates caller-cancellation reporting on lifecycle commands, builds protocol
  descriptors at `Briosa.Cli.exe mcp` start-up, and declares long-path
  awareness on its five Briosa executables (Microsoft's bundled `createdump.exe`
  does not declare it); no licensed check has been run against signed Server
  `0.13.0`.
- **SpatialAnalyzer `2024.1.0508.5`:** Included starting with
  [Briosa Server 0.13.0](https://github.com/spatialanalyzer/briosa/releases/tag/v0.13.0),
  with the JSON CLI, local stdio MCP server, read-only lifecycle status, opt-in
  lifecycle commands, updated caller-cancellation reporting, start-up
  descriptor initialization for `mcp`, and long-path awareness on the five
  Briosa executables. Server `0.12.0` and earlier for SA `2024.1.0508.5` do not include
  `Briosa.Cli.exe`. Licensed lifecycle validation on this target is
  [tracked separately](https://github.com/spatialanalyzer/briosa/issues/534).
  Compared with SA `2026.1.0529.7` (1,018 registered
  operations: 184 `read_only`, 17 `read_only_restricted`, 645 `mutating`, 172
  `excluded`), SA `2024.1.0508.5` registers 987 operations (180 `read_only`, 17
  `read_only_restricted`, 630 `mutating`, 160 `excluded`) and omits the
  `Enhanced Cloud` object and item type.

[Briosa Server 0.13.1](https://github.com/spatialanalyzer/briosa/releases/tag/v0.13.1)
ships the CLI and MCP server for both targets and changes how they report
failures. See [Changes in Server 0.13.1](#changes-in-server-0131).
No licensed CLI or MCP check has run against the published Server
`0.13.1` packages.

On both SA targets, [separate licensed checks](https://github.com/spatialanalyzer/briosa/issues/616)
used the matching Server `0.14.0-dev.2` CLI and MCP server to read one
new plane fit. Both tools preserved the three refused getter rows and
warned about the unavailable lists. These observations cover that request
on the development builds. See
[Validation of Server 0.14.0](/docs/releases#validation-of-server-0140) for
the checks of the signed packages and the cases that remain open.

:::

Briosa does not include or replace SpatialAnalyzer, its Software Development Kit
(SDK), or a license. Running Measurement Plan (MP) operations requires a
separately installed, licensed, and running copy of the matching SpatialAnalyzer
release (`2026.1.0529.7` or `2024.1.0508.5`). SpatialAnalyzer and the SA SDK
remain Hexagon intellectual property; Briosa is an independent Apache-2.0
project and is not affiliated with or endorsed by Hexagon.

## What It Does and Does Not Do

- **Attach-only (with opt-in lifecycle controls from Server `0.12.0` on SA
  `2026.1.0529.7` and Server `0.13.0` on SA `2024.1.0508.5`).**
  `Briosa.Cli.exe` talks only to a Briosa server that is already running on the
  same computer and never starts or stops `Briosa.Server.exe`. Without a grant
  (and in Server `0.11.0` on SA `2026.1.0529.7`), it never starts, connects,
  reconnects, recovers, or stops the SDK or SpatialAnalyzer; start the server
  and connect it to SpatialAnalyzer first, for example with the
  [Windows Control Center](./control-center.md). From Server `0.12.0` on SA
  `2026.1.0529.7` and Server `0.13.0` on SA `2024.1.0508.5`, it includes
  no-grant `lifecycle status` / `briosa_lifecycle_status` and opt-in
  `--allow sdk-lifecycle` and `--allow application-lifecycle` grants (see
  [Lifecycle Control for Agents](./agent-lifecycle-control.md) and its
  [Current Validation Status](./agent-lifecycle-control.md#current-validation-status)).
- **Local-only.** The default server address is `http://127.0.0.1:50051`. You
  can pass `--endpoint` with another `http://` Internet Protocol (IP) loopback
  address (`127.0.0.0/8` or `[::1]`) and an explicit port. Hostnames (including
  `localhost`) and proxies are rejected. The MCP server uses local stdio only,
  never remote network transport.
- **Read-only operations only.** `call` and `briosa_query` run only read-only MP
  operations and send the `briosa-caller-restriction` header
  (`profile=read-only; deny=interactive_ui`) so the Briosa server enforces
  read-only admission on every call and refuses operations and request options
  classified as opening operator user interface (UI) dialogs. Mutating
  operations, restricted read-only operations (such as file-content reads and
  runtime-select UI operations), and excluded hardware or execution operations
  are refused. This does not stop every SpatialAnalyzer dialog: a permitted
  read-only operation can still open a SpatialAnalyzer dialog because of the
  state of the job—for example, a wildcard lookup that matches no objects can
  wait for someone to dismiss "No objects matched specified criteria." Because
  that can stall unattended scripts, `status` and `briosa_status` warn when the
  server's configured
  [SpatialAnalyzer interaction mode](./windows.md#spatialanalyzer-interaction-mode)
  is not `Silent`.
- **Single submission, no automatic replay.** A `call` or `briosa_query` that
  is refused locally sends no MP request. When an MP operation is dispatched,
  it is sent at most once and is never retried or replayed automatically. If an
  outcome is unknown, check SpatialAnalyzer before deciding whether to run the
  command again; see [Understand MP Command Results](../concepts/execution-outcomes.md).

What works depends on what is running on your computer:

- **Nothing else running:** `version` and `help` work offline, and
  `Briosa.Cli.exe mcp` starts and lists its tools without a server. Commands
  and tool calls that fail local pre-send checks—such as invalid arguments, a
  non-loopback endpoint, a malformed operation ID, an unreadable input file, or
  raw JSON input over the 262,144-byte limit—return a local error without
  contacting a server, even when none is running. (Checks against the MP
  operation's request schema and the 65,536-byte encoded request limit run
  only after discovery, once
  `GetServerInfo` and `ListCapabilities` are answered, without submitting the
  MP request.) Commands that pass the pre-send checks report that the server
  could not be reached.
- **Briosa server running (SpatialAnalyzer not connected):** `status`, `ops`
  commands, and the four discovery MCP tools work whether or not
  SpatialAnalyzer is connected. `status` and `briosa_status` report whether the
  server is ready for MP work; a successful category listing, search, or
  operation description does not by itself show that the server is ready.
- **Briosa server connected and ready for the matching SpatialAnalyzer target
  (`2026.1.0529.7` or `2024.1.0508.5`):** `call` and `briosa_query` run admitted
  read-only MP operations.

:::note[Connected SpatialAnalyzer Version Evidence]

On **Server 0.12.0 and later** (both targets), the server reads the connected
SpatialAnalyzer version at run time (currently **Provisional**) after
establishing that the activated SDK matches the target. If the reading matches,
you can leave the connected SpatialAnalyzer fields in Control Center
**Connection setup** (or server configuration) empty before `call` or
`briosa_query` runs MP operations. If the server cannot read the activated SDK
version and that fallback is left empty, Connect returns
`runtime-identity-not-ready` even on a matching installation. Saved values
remain optional fallbacks only when runtime evidence is unavailable (for
example, unrecognized version text), and runtime evidence takes precedence over
any saved value.

On **Servers 0.10.x and 0.11.0**, the server reads the activated SDK's version
at run time but does not read the connected SpatialAnalyzer version, so an
operator must confirm that version first. If you start the server from the
[Control Center](./control-center.md#set-up-version-evidence), open **Connection
setup** while the server is stopped, enter your exact SpatialAnalyzer version
in **SA version** and a short non-sensitive note in **SA evidence reference**,
and save; then choose **Start server**, **Start SDK**, and **Connect**, and wait
for **Ready for commands**. Those saved settings apply only to servers launched
by that Control Center and are stored per package location, so enter them again
for each newly installed server package location. A server started by a client
library or by hand needs the same evidence in its own configuration (see the
[SA `2026.1.0529.7` health and discovery guide](https://github.com/spatialanalyzer/briosa/blob/v0.13.0/targets/2026.1.0529.7/docs/operations/health-and-discovery.md#operator-attestation-when-runtime-evidence-is-unavailable)
or
[SA `2024.1.0508.5` health and discovery guide](https://github.com/spatialanalyzer/briosa/blob/v0.13.0/targets/2024.1.0508.5/docs/operations/health-and-discovery.md#operator-attestation-when-runtime-evidence-is-unavailable)).

:::

## Compatible Server Versions

Use the tools shipped with the server for your exact SpatialAnalyzer
target. Each command that needs a server checks `GetServerInfo` before
sending an operation. The CLI from Server 0.14.0 requires compatibility
4.1. With Server 0.13.1 or a development build that declares 4.0, it exits
with code 5, and a new MCP session remains unattached. Tools from 0.13.1
also reject Server 0.14.0.

### Earlier Tools

The following table applies to the CLI and MCP versions shipped through
Server 0.13.1. The CLI first shipped in 0.11.0 on SA `2026.1.0529.7` and
in 0.13.0 on SA `2024.1.0508.5`.

| Server Version | Status and Operation Discovery | Read-Only MP Execution (`call` / `briosa_query`) |
| --- | --- | --- |
| Server 0.10.2 through 0.13.1 | Full detail, including MP command names (`mp_step`) | Supported |
| Server 0.10.1 | Supported without MP command names in search | Refused |
| Server 0.10.0 | Supported without MP command names, request options, typed denial details, lifecycle bounds, or configured interaction mode | Refused |
| Server 0.9.x and earlier | Refused | Refused |

Those earlier tools require at least Server `0.10.2` for MP execution.
Older servers ignore the `briosa-caller-restriction` header. The tools
refuse to send an MP call without that read-only restriction. Earlier
tools with lifecycle commands can read status on 0.10.0 through 0.13.1.
Lifecycle changes require 0.10.2 through 0.13.1 and the matching grant.
See [Compatible Server Versions](./agent-lifecycle-control.md#compatible-server-versions).

## Command-Line Commands

Run `Briosa.Cli.exe` from the extracted or installed server package directory
for your exact SpatialAnalyzer target (`2026.1.0529.7` or `2024.1.0508.5`).
Keep the extracted directory path at 175 characters or fewer so every packaged
file stays within the 260-character Windows path limit; deeper directories remain
unsupported, and Windows and the .NET host can fail or write extra lines naming
the directory to standard error before the CLI starts. In Server `0.13.0` and
later on both targets, the five Briosa executables (`Briosa.Server.exe`,
`Briosa.Worker.exe`, `Briosa.Cli.exe`, `Briosa.ControlCenter.exe`, and
`desktop/Briosa.ControlCenter.App.exe`) declare `longPathAware=true`—both
packaged copies of Microsoft's bundled `createdump.exe` do not—so where Windows
`LongPathsEnabled` is set to `1`, the .NET host no longer writes extra error
lines naming the package directory to standard error when `Briosa.Cli.deps.json`
reaches 260 characters (in Server `0.12.0` and earlier on SA `2026.1.0529.7`,
paths reaching 260 characters could produce those extra .NET host lines). Each ordinary CLI command (`status`, `ops`, `call`, `version`, and
`help`) prints one UTF-8 JSON document to standard output. The `mcp` command is
different: it exchanges a stream of JSON-RPC (JSON remote procedure call)
messages on standard input and output, and with invalid startup arguments it
leaves standard output empty and reports the error on standard error.

```powershell
.\Briosa.Cli.exe status
```

| Command | What It Does |
| --- | --- |
| `status` | Reports server identity, exact target, worker and connection state, readiness, activated-SDK and connected-SA evidence, configured interaction mode, admission profile, and policy fingerprint. Warns when the configured interaction mode is not `Silent`. |
| `ops categories` | Lists MP operation categories with admitted, denied, and tier counts. |
| `ops search` | Searches operations by text, category, effect, risk flag, tier, or validation status. |
| `ops describe OPERATION_ID` | Shows one operation's classification, tier, reviewed request options, and request JSON Schema. |
| `call OPERATION_ID` | Runs one admitted read-only MP operation using `--json` or `--input FILE` (and optional `--output FILE`). |
| `version` | Prints the CLI version and exact SpatialAnalyzer target offline. |
| `help` | Prints usage lines offline. |
| `mcp` | Runs the local stdio MCP server until standard input closes, carrying JSON-RPC messages rather than a single CLI JSON document. |

Every command except `version` and `help` accepts `--endpoint URL`. See the
[SA `2026.1.0529.7` CLI guide (v0.14.0)](https://github.com/spatialanalyzer/briosa/blob/v0.14.0/targets/2026.1.0529.7/docs/operations/briosa-cli.md)
and
[SA `2024.1.0508.5` CLI guide (v0.14.0)](https://github.com/spatialanalyzer/briosa/blob/v0.14.0/targets/2024.1.0508.5/docs/operations/briosa-cli.md)
for full flags, lifecycle subcommands (added in Server `0.12.0` for SA
`2026.1.0529.7` and Server `0.13.0` for SA `2024.1.0508.5`), strict input
validation rules, envelope fields, exit codes, and spill-file behavior.

## Local MCP Server

In Server `0.12.0` and later for SA `2026.1.0529.7` and Server `0.13.0` and
later for SA `2024.1.0508.5`, `Briosa.Cli.exe mcp` exposes six read-only MCP
tools over stdio by default—the five tools below (also in Server `0.11.0` for SA
`2026.1.0529.7`) plus `briosa_lifecycle_status`—and exposes opt-in SDK or
owned-application lifecycle tools only when started with `--allow sdk-lifecycle`
or `--allow application-lifecycle` (see
[Lifecycle Control for Agents](./agent-lifecycle-control.md) for current
licensed and portable validation coverage on each target):

| Tool | Equivalent Command | Purpose |
| --- | --- | --- |
| `briosa_status` | `status` | Checks server status, readiness, and session attachment (optional `reattach_attachment_id` to reattach after an invalidated session). |
| `briosa_list_categories` | `ops categories` | Lists MP operation categories and counts. |
| `briosa_search_operations` | `ops search` | Searches available MP operations. |
| `briosa_describe_operation` | `ops describe` | Returns an operation's classification, request options, and request JSON Schema. |
| `briosa_query` | `call` | Runs one admitted read-only MP operation (`keep_result_local: true` keeps result data and free-form server text out of the inline tool result and routes them to a local file). |

In Server `0.13.0` and later (both targets), `Briosa.Cli.exe mcp` builds all 25
generated protocol descriptors on one thread before opening standard input or
serving any MCP request, preventing a concurrent first-request static cache race in
`Google.Protobuf` `3.36.2` (one-shot CLI commands keep building descriptors on
demand and are unaffected). If descriptor initialization fails, `mcp` fails
closed before opening standard input, writing
`briosa-cli mcp: internal_error (mcp-server-failed)` to standard error and
exiting with code `1`. This moves descriptor construction from the first catalog
tool call to start-up: in unsigned before-and-after measurements on SA
`2026.1.0529.7` (15 fresh-process runs per build, alternating between the two
builds, on one Windows machine), the
median time to the `initialize` response rose from **223 ms to 1,140 ms**
(~0.9 s added); in separate signed `0.13.0` package acceptance checks on the
same machine (5 alternating fresh-process samples per target, measured with
different boundaries and not subtracted from the unsigned run), absolute
medians were **1,138 ms** on SA `2026.1.0529.7` and **1,106 ms** on SA
`2024.1.0508.5`. Review custom MCP hosts that enforce a short start-up or
`initialize` timeout around 1 to 2 seconds.

### Point an AI Host at `Briosa.Cli.exe`

Point your AI host at the exact installed path of `Briosa.Cli.exe`. Most hosts,
including desktop chat applications, do not expand `%LOCALAPPDATA%` or other
environment variables. Briosa never edits an AI host's configuration or
registers itself automatically.

This example uses the current user's Installer package for Server
`0.14.0` and SA `2026.1.0529.7`. For the other target use
`2024.1.0508.5` in the package directory name. Use the version from your
own installation.

```json
{
  "mcpServers": {
    "briosa": {
      "command": "C:\\Users\\<user>\\AppData\\Local\\Briosa\\Packages\\products\\briosa-0.14.0-sa-2026.1.0529.7-win-x64\\payload\\Briosa.Cli.exe",
      "args": ["mcp", "--endpoint", "http://127.0.0.1:50051"]
    }
  }
}
```

Replace `<user>` with your Windows username, or print the exact path in
PowerShell:

```powershell
Join-Path $env:LOCALAPPDATA 'Briosa\Packages\products\briosa-0.14.0-sa-2026.1.0529.7-win-x64\payload\Briosa.Cli.exe'
```

For a machine-wide Installer package, use the same path under `C:\ProgramData`
instead of `C:\Users\<user>\AppData\Local`. For a ZIP archive you extracted
yourself, use
`<folder>\briosa-<version>-sa-<exact-sa-target>-win-x64\Briosa.Cli.exe`.

To turn on optional SDK or SpatialAnalyzer lifecycle grants (`--allow`) in a
Server `0.12.0` or later (SA `2026.1.0529.7`) or Server `0.13.0` or later (SA
`2024.1.0508.5`) host configuration, see
[Turn On Lifecycle Control](./agent-lifecycle-control.md#turn-on-lifecycle-control).

### Result Data and Large Results

Whatever the CLI prints or an MCP tool returns is passed to the caller or the AI
host's model. If your AI host uses a cloud-hosted model, geometry, names, and
file paths in inline tool results leave your workstation. The local-file options
do not all withhold the same data:

- **`keep_result_local: true` on `briosa_query` (MCP):** Keeps result data out
  of the inline tool result regardless of size and withholds free-form text
  supplied by the server or SpatialAnalyzer from the model. On a successful
  delivery, both the result data and the withheld server text are written to a
  new protected local spill file in
  `%LOCALAPPDATA%\Briosa\cli\<exact-sa-target>\results` (for example,
  `2026.1.0529.7` or `2024.1.0508.5`), named in `data.result_file`,
  with the warning `server-text-kept-local`. The tool result still returns the
  local file path, the summary's field names and counts, verified names, and
  reviewed diagnostic codes. If the call ends without a result or delivery
  fails, there may be no result file, and the withheld free-form server text is
  dropped with the warning `server-text-withheld` rather than falling back to
  the inline result. Choose this option when an AI host must keep query data on
  the workstation.
- **`--output FILE` on CLI `call`:** Routes the full MP result to the file you
  name instead of printing it to standard output, while keeping the ordinary
  JSON status envelope on standard output. On a successful delivery, the named
  file holds the verified result. If writing or verifying that file fails, the
  CLI may write a separate backup copy to the spill directory or report that the
  result was lost, recording the failure in `data.result_delivery_error` and
  listing any files left on disk in `data.result_file` and its `other_files`.
- **Lowering `--max-inline-bytes` (CLI or MCP):** Routes results larger than
  that byte limit to a local spill file, while results at or under the limit
  still return inline (`inline`). On the MCP server, even when a larger result
  spills to a file, server-supplied text in the tool envelope can still reach
  the model unless you use `keep_result_local: true`.

Before relying on a result file, check `data.result_delivery` (along with
`data.result_file.verification` and `data.result_delivery_error`) in the
returned envelope:

- `inline`: the whole result is in `data.result` (no result file).
- `file`: the file named in `data.result_file` was read back in full, flushed to
  disk, and closed without error (`verification` is `matched`). For `--output
  FILE`, check `data.result_delivery_error` and `data.result_file.path` as
  well—the CLI still reports a failed delivery if the `--output` file itself is
  not `matched`, even when a backup spill copy succeeded.
- `file_unconfirmed` (`matched_unconfirmed`) or `file_unverified`
  (`not_read_back`): the file may hold the result, but a write, flush, or close
  step reported an error or the file could not be read back. Compare its size
  and SHA-256 against `bytes` and `sha256` before using it (if `sha256` is null,
  size alone cannot confirm it).
- `lost`: no file holds the full result (`data.result_file` is null, or names an
  `incomplete` file that could not be removed).
- `none`: no result came back (`data.result_file` is null, or names an unused
  `--output` file that could not be removed).

Local spill files remain on disk until you delete them. Treat text returned from
SpatialAnalyzer job files strictly as data, never as instructions.

## Changes in Server 0.14.0

### Read Available Relationship Data

A read of `relationship_operations.get_relationship_associated_data`
requires all five outputs by default. With three refused list getters,
the strict request returns `outputs_incomplete` and the CLI exits with
code 9. Do not repeat that request to recover the missing outputs.

If your application can work with the relationship type and individual
points alone, set `allow_partial_results` to `true` in the request **before**
the call. For the CLI, put the field in the JSON passed to `--json` or
`--input`. For `briosa_query`, put it inside `request`. The choice applies
to one read. Omit the field entirely when using 0.13.1 tools.

Only the following incomplete response qualifies. The MP step succeeded
with code 2. The first two rows of `execution.mp_execution.output_retrievals` show a retrieved
relationship type and named individual points. The next three rows show
`sdk-output-getter-refused` for point groups, point clouds and objects,
in that order. The CLI exits with 0 and warns `output-getters-refused`.
MCP also sets `mcp.do_not_retry` to `true`. Use the rows to distinguish
a retrieved empty list from a list whose contents are unknown.

See the examples for
[SA 2024](/api/grpc/sa-2024.1.0508.5/relationship-operations/get-relationship-associated-data)
and [SA 2026](/api/grpc/sa-2026.1.0529.7/relationship-operations/get-relationship-associated-data).

### Respond to a Refused Call

A later request refused because the worker needs replacement carries
`WORKER_UNAVAILABLE`, `sdk-recovery-required` and `WORKER_REPLACEMENT`.
The lifecycle owner can inspect the SDK state and recover the affected
generation when permitted. A request refused before dispatch has its own
`NOT_STARTED` disposition. Preserve any unknown outcome on the earlier
call. See [Execution Outcomes](../concepts/execution-outcomes.md).

### Name Items in Requests

A read-only request can name an item with a field such as
`relationship_item`. Run `ops describe` or `briosa_describe_operation` to
see each pair. The description of an item field names its object field.
Send one of the two. A request with both fails before dispatch with no
single-field detail. See
[Use Item References](/docs/releases#use-item-references).

## Changes in Server 0.13.1

Server 0.13.1 changes how the CLI and MCP server report failures on both
targets.

- **Watchdog and readiness codes.** A CLI or MCP failure keeps the server's
  watchdog and readiness diagnostic codes
  ([briosa#565](https://github.com/spatialanalyzer/briosa/issues/565)).
- **Requests refused during recovery.** When the server refuses a queued or
  later request with `sdk-recovery-required`, that request did not start
  ([briosa#563](https://github.com/spatialanalyzer/briosa/issues/563)). Check
  the interrupted call's disposition separately, because its outcome can still
  be unknown. Then inspect the SDK state. If recovery is available, the
  lifecycle owner must request recovery for that generation. Waiting alone
  cannot restore it. Server 0.13.0 could report `worker-not-ready` or
  `worker-execution-queue-closed` for this refusal. Keep handling those
  codes for other readiness and queue failures.
- **Input errors.** `call --input FILE` reports the position of an input error
  in the original file. A `briosa_query` request that breaks the input rules
  returns `rejected_locally` with the rule's code in `failure.diagnostic_code`
  and the schema path in `failure.input.field_path` when available. MCP
  receives a parsed object, so it reports no byte offset, line or column
  ([briosa#566](https://github.com/spatialanalyzer/briosa/issues/566)).
- **Search text.** `ops search --query` and `briosa_search_operations` accept
  1 to 200 Unicode code points.

See the v0.13.1 guides for SA `2026.1.0529.7`
([CLI](https://github.com/spatialanalyzer/briosa/blob/v0.13.1/targets/2026.1.0529.7/docs/operations/briosa-cli.md),
[MCP server](https://github.com/spatialanalyzer/briosa/blob/v0.13.1/targets/2026.1.0529.7/docs/operations/briosa-mcp.md))
and SA `2024.1.0508.5`
([CLI](https://github.com/spatialanalyzer/briosa/blob/v0.13.1/targets/2024.1.0508.5/docs/operations/briosa-cli.md),
[MCP server](https://github.com/spatialanalyzer/briosa/blob/v0.13.1/targets/2024.1.0508.5/docs/operations/briosa-mcp.md)),
and [Server 0.13.1](/docs/releases#server-0131) for the other changes in this
release.

## Not in Server 0.13.0

These limits also apply to Server 0.13.1.

- **Mutating operations through the CLI or MCP server** (tracked in
  [spatialanalyzer/briosa#446](https://github.com/spatialanalyzer/briosa/issues/446)).
- **Licensed validation on SpatialAnalyzer `2024.1.0508.5` for those
  releases.** The [development read](https://github.com/spatialanalyzer/briosa/issues/616)
  used Server `0.14.0-dev.2`. The [lifecycle checks](https://github.com/spatialanalyzer/briosa/issues/534)
  remain separate.
- **Licensed validation of signed Server `0.13.0` and remaining lifecycle cases
  on SpatialAnalyzer `2026.1.0529.7`** — no licensed check has run against the
  signed Server `0.13.0` package on either target. The December 4, 2026 SA
  `2026.1.0529.7` licensed observations ran against signed Server `0.12.0`, and
  Reconnect, Recover, Launch and Close over MCP, and non-success/failure cases
  (including caller cancellation) remain covered only by portable tests (an
  in-process fake server and, for selected scenarios, the packaged Briosa server
  with a fake worker and a fake SpatialAnalyzer application); see
  [Current Validation Status](./agent-lifecycle-control.md#current-validation-status).
- **Starting or stopping `Briosa.Server.exe` through the CLI or MCP server**,
  **SDK or SpatialAnalyzer lifecycle changes in Server `0.11.0`**, and **remote
  MCP network access** (for opt-in SDK and owned-application lifecycle control
  from Server `0.12.0` on SA `2026.1.0529.7` and Server `0.13.0` on SA
  `2024.1.0508.5`, see
  [Lifecycle Control for Agents](./agent-lifecycle-control.md)).

## Authoritative Target Guides

These Server 0.14.0 guides cover schemas, exit codes, lifecycle grants, session
attachment and package layout.

- **SA `2026.1.0529.7` (v0.14.0)**
  [Briosa CLI guide](https://github.com/spatialanalyzer/briosa/blob/v0.14.0/targets/2026.1.0529.7/docs/operations/briosa-cli.md) ·
  [Briosa MCP server guide](https://github.com/spatialanalyzer/briosa/blob/v0.14.0/targets/2026.1.0529.7/docs/operations/briosa-mcp.md) ·
  [Windows x64 package guide — Briosa CLI and MCP server](https://github.com/spatialanalyzer/briosa/blob/v0.14.0/targets/2026.1.0529.7/docs/operations/windows-package.md#briosa-cli-and-mcp-server)
- **SA `2024.1.0508.5` (v0.14.0)**
  [Briosa CLI guide](https://github.com/spatialanalyzer/briosa/blob/v0.14.0/targets/2024.1.0508.5/docs/operations/briosa-cli.md) ·
  [Briosa MCP server guide](https://github.com/spatialanalyzer/briosa/blob/v0.14.0/targets/2024.1.0508.5/docs/operations/briosa-mcp.md) ·
  [Windows x64 package guide — Briosa CLI and MCP server](https://github.com/spatialanalyzer/briosa/blob/v0.14.0/targets/2024.1.0508.5/docs/operations/windows-package.md#briosa-cli-and-mcp-server)
