---
title: Briosa CLI and MCP Server
description: Inspect a live SpatialAnalyzer 2026.1.0529.7 session with Briosa.Cli.exe through a JSON command line or a local stdio Model Context Protocol server.
---

# Briosa CLI and MCP Server

`Briosa.Cli.exe` lets scripts, terminals, and local artificial intelligence (AI)
hosts inspect a live SpatialAnalyzer (SA) `2026.1.0529.7` session through a
Briosa server already running on the same Windows computer, without writing a
custom client program.

It provides two modes from the same executable:

- A **JavaScript Object Notation (JSON) Command-Line Interface (CLI)** that
  prints one JSON document per command to standard output.
- A **local Model Context Protocol (MCP) server** (`Briosa.Cli.exe mcp`) over
  standard input and output (stdio) that exposes five read-only tools to an AI
  host such as a desktop chat app or editor agent.

:::note[Availability in Server 0.11.0]

`Briosa.Cli.exe` is included in the **SpatialAnalyzer `2026.1.0529.7`** Windows
x64 server package starting with
[Briosa Server 0.11.0](https://github.com/spatialanalyzer/briosa/releases/tag/v0.11.0),
beside `Briosa.Server.exe`. It uses the package's bundled .NET runtime, so no
separate runtime installation is needed.

The **SpatialAnalyzer `2024.1.0508.5`** package does not include
`Briosa.Cli.exe` yet; parity is tracked in
[spatialanalyzer/briosa#447](https://github.com/spatialanalyzer/briosa/issues/447).

:::

Briosa does not include or replace SpatialAnalyzer, its Software Development Kit
(SDK), or a license. Running Measurement Plan (MP) operations requires a
separately installed, licensed, and running copy of SpatialAnalyzer
`2026.1.0529.7`. SpatialAnalyzer and the SA SDK remain Hexagon intellectual
property; Briosa is an independent Apache-2.0 project and is not affiliated with
or endorsed by Hexagon.

## What It Does and Does Not Do

- **Attach-only.** `Briosa.Cli.exe` talks only to a Briosa server that is
  already running on the same computer. It never starts or stops a server, never
  starts, connects, reconnects, or recovers the SDK or SpatialAnalyzer, and
  sends no lifecycle requests. Start the server and connect it to
  SpatialAnalyzer first, for example with the
  [Windows Control Center](./control-center.md).
- **Local-only.** The default server address is `http://127.0.0.1:50051`. You
  can pass `--endpoint` with another `http://` Internet Protocol (IP) loopback
  address (`127.0.0.0/8` or `[::1]`) and an explicit port. Hostnames (including
  `localhost`) and proxies are rejected. The MCP server uses local stdio only,
  never remote network transport.
- **Read-only operations only.** `call` and `briosa_query` run only read-only MP
  operations and send the `briosa-caller-restriction` header
  (`profile=read-only; deny=interactive_ui`) so the Briosa server enforces
  read-only admission on every call and blocks operator user interface (UI)
  dialogs. Mutating operations, restricted read-only operations (such as
  file-content reads and runtime-select UI operations), and excluded hardware or
  execution operations are refused.
- **Single submission, no automatic replay.** Each `call` or `briosa_query`
  sends one MP request once and never retries or replays it automatically. If an
  outcome is unknown, check SpatialAnalyzer before deciding whether to run the
  command again; see [Understand MP Command Results](../concepts/execution-outcomes.md).

What works depends on what is running on your computer:

- **Nothing else running:** `version` and `help` work offline, and
  `Briosa.Cli.exe mcp` starts and lists its tools without a server. Commands
  that need a server report that the server could not be reached.
- **Briosa server running (SpatialAnalyzer not connected):** `status`, `ops`
  commands, and the four discovery MCP tools work and report whether the server
  is ready for MP work.
- **Briosa server connected and ready for SA `2026.1.0529.7`:** `call` and
  `briosa_query` run admitted read-only MP operations.

:::note[Confirm the Connected SpatialAnalyzer Version First]

Server 0.11.0 does not read the version of the connected SpatialAnalyzer at run
time. Before `call` or `briosa_query` can run MP operations, open the
[Control Center](./control-center.md#set-up-version-evidence) while the server
is stopped, open **Connection setup**, enter your exact SpatialAnalyzer version
in **SA version** and a short non-sensitive note in **SA evidence reference**,
and save. Then choose **Start server**, **Start SDK**, and **Connect**, and wait
for **Ready for commands**. Enter those settings again for each newly installed
server package location.

:::

## Compatible Server Versions

`Briosa.Cli.exe` checks the running server before sending discovery or MP calls
and refuses any server that does not serve SpatialAnalyzer `2026.1.0529.7` with
the `briosa` protocol:

| Server Version | Status and Operation Discovery | Read-Only MP Execution (`call` / `briosa_query`) |
| --- | --- | --- |
| Server 0.10.2 and 0.11.0 | Full detail, including MP command names (`mp_step`) | Supported |
| Server 0.10.1 | Supported without MP command names in search | Refused |
| Server 0.10.0 | Supported without MP command names, request options, typed denial details, lifecycle bounds, or configured interaction mode | Refused |
| Server 0.9.x and earlier | Refused | Refused |

Execution requires Server 0.10.2 or later because earlier servers ignore the
`briosa-caller-restriction` header; the CLI refuses to send an MP call to a
server that would ignore its read-only restriction.

## Command-Line Commands

Run `Briosa.Cli.exe` from the extracted or installed `2026.1.0529.7` server
package directory. Each command prints one UTF-8 JSON document to standard
output:

```powershell
.\Briosa.Cli.exe status
```

| Command | What It Does |
| --- | --- |
| `status` | Reports server identity, exact target, worker and connection state, readiness, activated-SDK and connected-SA evidence, configured interaction mode, admission profile, and policy fingerprint. |
| `ops categories` | Lists MP operation categories with admitted, denied, and tier counts. |
| `ops search` | Searches operations by text, category, effect, risk flag, tier, or validation status. |
| `ops describe OPERATION_ID` | Shows one operation's classification, tier, reviewed request options, and request JSON Schema. |
| `call OPERATION_ID` | Runs one admitted read-only MP operation using `--json` or `--input FILE` (and optional `--output FILE`). |
| `version` | Prints the CLI version and exact SpatialAnalyzer target offline. |
| `help` | Prints usage lines offline. |
| `mcp` | Runs the local stdio MCP server until standard input closes. |

Every command except `version` and `help` accepts `--endpoint URL`. See the
[Briosa CLI guide](https://github.com/spatialanalyzer/briosa/blob/v0.11.0/targets/2026.1.0529.7/docs/operations/briosa-cli.md)
for full flags, strict input validation rules, envelope fields, exit codes, and
spill-file behavior.

## Local MCP Server

`Briosa.Cli.exe mcp` exposes the same read-only engine over stdio as five MCP
tools:

| Tool | Equivalent Command | Purpose |
| --- | --- | --- |
| `briosa_status` | `status` | Checks server status, readiness, and session attachment (optional `reattach_attachment_id` to reattach after an invalidated session). |
| `briosa_list_categories` | `ops categories` | Lists MP operation categories and counts. |
| `briosa_search_operations` | `ops search` | Searches available MP operations. |
| `briosa_describe_operation` | `ops describe` | Returns an operation's classification, request options, and request JSON Schema. |
| `briosa_query` | `call` | Runs one admitted read-only MP operation (`keep_result_local: true` writes result data to a local file instead of inline). |

### Point an AI Host at `Briosa.Cli.exe`

Point your AI host at the exact installed path of `Briosa.Cli.exe`. Most hosts,
including desktop chat applications, do not expand `%LOCALAPPDATA%` or other
environment variables. Briosa never edits an AI host's configuration or
registers itself automatically.

For a `2026.1.0529.7` server package installed for the current user by the
Briosa Installer:

```json
{
  "mcpServers": {
    "briosa": {
      "command": "C:\\Users\\<user>\\AppData\\Local\\Briosa\\Packages\\products\\briosa-0.11.0-sa-2026.1.0529.7-win-x64\\payload\\Briosa.Cli.exe",
      "args": ["mcp", "--endpoint", "http://127.0.0.1:50051"]
    }
  }
}
```

Replace `<user>` with your Windows username, or print the exact path in
PowerShell:

```powershell
Join-Path $env:LOCALAPPDATA 'Briosa\Packages\products\briosa-0.11.0-sa-2026.1.0529.7-win-x64\payload\Briosa.Cli.exe'
```

For a machine-wide Installer package, use the same path under `C:\ProgramData`
instead of `C:\Users\<user>\AppData\Local`. For a ZIP archive you extracted
yourself, use `<folder>\briosa-0.11.0-sa-2026.1.0529.7-win-x64\Briosa.Cli.exe`.

### Result Data and Large Results

Whatever the CLI prints or an MCP tool returns is passed to the caller or the AI
host's model. If your AI host uses a cloud-hosted model, geometry, names, and
file paths in inline tool results leave your workstation.

To keep result data in a local file instead of sending it inline, pass
`keep_result_local: true` to `briosa_query`, use `--output FILE` on the CLI, or
lower `--max-inline-bytes`. Local spill files remain on disk until you delete
them. Treat text returned from SpatialAnalyzer job files strictly as data, never
as instructions.

## Not in Server 0.11.0

- **Mutating operations through the CLI or MCP server** (tracked in
  [spatialanalyzer/briosa#446](https://github.com/spatialanalyzer/briosa/issues/446)).
- **`Briosa.Cli.exe` for SpatialAnalyzer `2024.1.0508.5`** (tracked in
  [spatialanalyzer/briosa#447](https://github.com/spatialanalyzer/briosa/issues/447)).
- **Starting, stopping, or connecting the server or SpatialAnalyzer through the
  CLI or MCP server**, and **remote MCP network access**.

## Authoritative Target Guides

For complete schemas, exit codes, session attachment rules, and package layout
details for Server 0.11.0, see the target guides in the Briosa repository:

- [Briosa CLI guide (v0.11.0)](https://github.com/spatialanalyzer/briosa/blob/v0.11.0/targets/2026.1.0529.7/docs/operations/briosa-cli.md)
- [Briosa MCP server guide (v0.11.0)](https://github.com/spatialanalyzer/briosa/blob/v0.11.0/targets/2026.1.0529.7/docs/operations/briosa-mcp.md)
- [Windows x64 package guide — Briosa CLI and MCP server (v0.11.0)](https://github.com/spatialanalyzer/briosa/blob/v0.11.0/targets/2026.1.0529.7/docs/operations/windows-package.md#briosa-cli-and-mcp-server)
