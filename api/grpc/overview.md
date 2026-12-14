---
title: Briosa gRPC API
sidebar_label: Briosa gRPC API
description: Released Briosa gRPC services, protobuf contracts, and supported SpatialAnalyzer MP commands for SA 2026.1.0529.7.
slug: /
---

# Briosa gRPC API

[SA 2026.1.0529.7](/api/grpc) · [SA 2024.1.0508.5](/api/grpc/sa-2024.1.0508.5)

This reference documents **Briosa Server 0.12.0** for exact SpatialAnalyzer
target **2026.1.0529.7**. It covers lifecycle services, MP operations,
request and result types, and execution outcomes. Servers **0.13.0** and
**0.13.1** use the same wire schema. You can keep your generated bindings.
The method pages identify the new behavior in Server 0.13.1, including
which fields the server now lets you omit. See the
[upgrade notes](/docs/releases#server-0131) for changes to runtime checks,
startup failures and recovery.

Download the server through [Install Briosa](/install). Use the
[.NET](/api/dotnet), [Python](/api/python), or
[JavaScript/TypeScript](/api/javascript) reference for the idiomatic client
source APIs. For this target, use .NET or Python 0.5.2 or JavaScript 0.5.3.
Earlier clients in the 0.5.x line also work with these servers. Upgrade
Python for the [enum corrections](/docs/releases#client-and-installer-updates).
Client 0.4.0 works with Server 0.9.x.

:::warning[Local-Only API]

The client, server, SDK, and SpatialAnalyzer run on the same Windows machine.
The public endpoint is loopback-only. Secure remote connections remain
[planned for a future release](https://github.com/spatialanalyzer/briosa/issues/156).

:::

## Changes in Server 0.12.0

Server 0.12.0 is a compatible update to Servers 0.10.2 and 0.11.0 (and includes
everything from Servers 0.10.1, 0.10.2, and 0.11.0 when upgrading from 0.10.0).
Server 0.11.0 kept the same protobuf and public API schemas as Server 0.10.2,
so the [Server 0.10.2 reference](/api/grpc/sa-2026.1.0529.7/0.10.2) also
describes Server 0.11.0. In Server 0.12.0, all protobuf messages, fields,
enums, and RPCs are unchanged; only two comment blocks in `discovery.proto` were
updated (giving `descriptor/briosa.protoset` a new SHA-256 checksum). Bindings
generated from the 0.10.2 or 0.11.0 exact-target protocol artifact continue to
work with Server 0.12.0 (and bindings from 0.10.0 or 0.10.1 remain compatible).
Keep a gRPC client receive limit of at least 4 MiB to receive results up to the
1 MiB worker budget.

- **Automatic connected SpatialAnalyzer version verification (both targets).**
  During `ConnectToSpatialAnalyzer`, after verifying that the activated SDK
  matches the target and attaching with `ConnectEx`, the readiness probe runs
  `Make a System String` with `SA Version` (and no format string) to prove
  command execution and read the connected SpatialAnalyzer release (currently
  **Provisional**; raw text is discarded inside the worker). Once the server
  establishes that the activated SDK matches the target and the probe reading
  matches, `GetServerInfo` reports `RUNTIME_VERIFICATION` and `VERIFIED_MATCH`
  with no saved connected-SA operator attestation required (if the server cannot
  read the activated SDK version and that fallback is left empty, Connect
  returns `runtime-identity-not-ready` without running the probe). Runtime
  evidence takes
  precedence over any saved fallback: a recognized mismatch leaves a live,
  stoppable, unverified attachment and fails Connect with `FAILED_PRECONDITION`,
  `IDENTITY_MISMATCH`, diagnostic `runtime-identity-not-ready`, and guidance
  `CORRECT_ENVIRONMENT`. Saved connected-SA evidence remains an optional
  fallback used only when the probe returns unrecognized text (warning event
  `1204`, `ConnectedSaVersionUnrecognized`). See
  [Server Discovery](./discovery.md) and
  [`ConnectToSpatialAnalyzer`](./connect-to-spatial-analyzer.md).
- **CLI and MCP lifecycle commands (SA `2026.1.0529.7` Windows package only).**
  `Briosa.Cli.exe` (introduced in Server 0.11.0) adds read-only lifecycle status
  by default (`lifecycle status` and `briosa_lifecycle_status`, working with
  Server 0.10.0 or later) and opt-in SDK and owned-application lifecycle
  controls (`--allow sdk-lifecycle` and `--allow application-lifecycle`,
  requiring Server 0.10.2 or later). On December 4, 2026, core lifecycle paths
  (`lifecycle status`, Start, Connect, Stop, and one read-only query over the
  CLI and MCP; Launch and Close over the CLI) passed on one licensed SA
  `2026.1.0529.7` station, while Reconnect, Recover, Launch and Close over MCP,
  and non-success/failure cases remain covered only by portable tests (an
  in-process fake server and, for selected scenarios, the packaged Briosa server
  with a fake worker and a fake SpatialAnalyzer application). See
  [Briosa CLI and MCP Server](/docs/deployment/cli-and-mcp) and
  [Lifecycle Control for Agents](/docs/deployment/agent-lifecycle-control#current-validation-status).

No RPC or MP operation was added or removed, and `policy_fingerprint` is
unchanged. `GetServerInfoResponse.compatibility` reports `major` `3` and
`revision` `3`. See [Release Status](/docs/releases) for the full release
summary.

## Lifecycle Services

The public server can be live without an active SpatialAnalyzer application or
SDK. The [lifecycle services](./lifecycle.md) manage these resources separately:

- `briosa.SpatialAnalyzerLifecycle` observes, launches, and closes an owned application.
- `briosa.SpatialAnalyzerSdkLifecycle` starts, connects, reconnects, stops,
  diagnoses, and recovers the isolated SDK generation.

MP execution requires verified runtime identities and a ready execution channel.
Starting or recovering the SDK leaves it disconnected. Stopping the server
never implicitly closes SpatialAnalyzer. Recovery does not replay an earlier
command or establish its unknown outcome.

## MP Operations

Browse **MP Commands** in the sidebar or find an exact MP label in the
[command catalog](/mp-command-catalog). Each operation documents its RPC,
arguments, defaults, results, and validation qualification.

`DiscoveryService/ListCapabilities` reports the operations that the running
server's admission profile admits, with each operation's reviewed risk flags,
duration class, validation status, and admission. Each operation page shows the
profiles that admit it, its risk flags, and its duration class; see
[Operation Admission](/docs/deployment/operation-admission). Inclusion in this
reference does not override those controls or imply that an operation is ready
to run in the current session.

Server 0.10.0 removed nine operations on these exact targets: eight
failed end to end on both targets (three of them reached MP code `2` but returned
no usable list), and the ninth was removed unverified because no operator could
complete the selection. Their pages remain as unavailable views that explain the
removal and link to the contract that Server 0.9.2 and earlier serve.

The server contains both read-only and mutating operations. Follow each
operation's replay guidance; do not retry an ambiguously completed command
automatically. See [Execution Outcomes](/docs/concepts/execution-outcomes).

## Release and Validation Status

This is a released **v0.x API**, with explicit validation limits. Portable tests
and local licensed observations do not establish complete real-SA validation
for every command. Hardware, external software, interactive workflows, and
fixture-dependent operations retain their individual At Risk qualifications.
See [Release Status](/docs/releases) for the current v1.0 gates.

`RunCribSheet`, `ProjectObjects`, and `StopProjection` are documented proposals
that remain unavailable in Servers 0.12.0, 0.13.0 and 0.13.1 for this target.

The [released protobuf source](https://github.com/spatialanalyzer/briosa/tree/v0.12.0/targets/2026.1.0529.7/proto/briosa)
and handwritten runtime registration define the implemented API. Catalog
membership and retained message types do not create an RPC.

## Exact Target

This section covers **SA 2026.1.0529.7**. Select [SA 2024.1.0508.5](/api/grpc/sa-2024.1.0508.5) for its released signatures and types.

## Discovery and Shared Values

See [Server Discovery](./discovery.md) for identity, compatibility, and capability RPCs; see [MP Value Types](./value-types.md) for exact-target protobuf values.
