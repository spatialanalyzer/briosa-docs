---
title: Health and Discovery
---

# Health and Discovery

Briosa exposes standard gRPC health checks plus a low-sensitivity discovery
service.

## Health Checks

| Service | Use |
| --- | --- |
| `briosa.liveness` | Confirm the public host and lifecycle control plane are serving. |
| `briosa.readiness` | Confirm the current software development kit (SDK) generation may accept Measurement Plan (MP) work. |

Use both. A live but unready host is a valid control state: it can accept
SpatialAnalyzer (SA) and SDK lifecycle RPCs and explain application, ownership, SDK,
connection, identity, incident, recovery, and execution-readiness state.

## Discovery

`briosa.DiscoveryService/GetServerInfo` reports safe build coordinates,
configured exact target, curated SpatialAnalyzer application and ownership
state, SDK/worker/connection state, effective activated-SDK and connected-SA
identity evidence, target isolation mode, and `ready_for_mp`. Starting with
Server 0.12.0 on both targets (`2026.1.0529.7` and `2024.1.0508.5`),
connected-SA identity on a matching station is normally `RUNTIME_VERIFICATION`
(`VERIFIED_MATCH`) from the server's `Make a System String` (`SA Version`)
readiness probe (currently **Provisional**; raw probe text is discarded inside
the worker and never published or logged), with runtime evidence taking
precedence over any saved fallback; Servers 0.10.x and 0.11.0 reported
`OPERATOR_ATTESTATION` (`OPERATOR_ATTESTED_MATCH`). From Server
0.10.1 it also publishes the server's lifecycle wait allowances
(`lifecycle_bounds`), computed from its effective configuration, and the
SpatialAnalyzer interaction mode the server is configured to set after each
Connect. That mode is configuration only: SpatialAnalyzer has no getter for its
live mode. Starting with 0.5.1, clients size an unset startup timeout from the
published allowances.

Use `SpatialAnalyzerSdkLifecycle/GetSpatialAnalyzerSdkState` for the complete
SDK management view, including the most recent termination kind, affected
operation disposition, and current recovery state. That incident remains
available after SDK replacement.

`briosa.DiscoveryService/ListCapabilities` reports only implemented
operations admitted by the current [admission profile](./operation-admission.md),
with flags and overrides applied. The response names the resolved profile and a
value-free `policy_fingerprint`; equal fingerprints mean equal static admission
decisions. Each entry includes its stable operation ID, service and RPC, effect,
replay safety, and execution scope, plus its reviewed risk flags, duration class,
validation status, and admission. Set `include_denied` to also list every
denied operation with the precedence step that denied it. A denied entry never
becomes callable, and a request option can still deny an admitted operation at
call time. From Server 0.10.1, each entry also lists its reviewed request
options, and a denied entry names the policy step that denied it. From Server
0.10.2, every listed entry (admitted or denied) also sets `mp_step` to the exact
SpatialAnalyzer MP command name the operation executes, carrying no argument or
result value and leaving `policy_fingerprint` unchanged. `ListCapabilities`
reports admission under the server's own configuration only and ignores the
`briosa-caller-restriction` header, so an operation listed as admitted can still
be denied at call time when a call sends a caller restriction. See
[Server Discovery](/api/grpc/sa-2026.1.0529.7/discovery#policy-denial-details).

Packaged servers do not enable gRPC server reflection. From Server 0.10.2, each
Windows server package ships `descriptor/briosa.protoset` (byte-identical to the
descriptor in the matching protocol artifact) so tools such as `grpcurl` can
describe and call the server; `ListCapabilities` remains authoritative for which
operations the running server admits. See
[Windows Deployment](./windows.md#protocol-descriptor).

From Server 0.10.1, when the worker's execution consumer fails, the server
closes admission and reports not ready (`worker-execution-consumer-failed`)
through `briosa.readiness`, `GetServerInfo`, `GetSpatialAnalyzerSdkState`, and
the `briosa.ready` gauge in one step.

Discovery deliberately excludes hostnames, ports, process IDs, SDK status
codes, credentials, license information, raw diagnostics, arguments, returned
values, and the installed SA command inventory.

See the [gRPC lifecycle API](/api/grpc/sa-2026.1.0529.7/lifecycle) for the operations that move
between these states.

[Read the source-of-truth health guide](https://github.com/spatialanalyzer/briosa/blob/v0.13.0/targets/2026.1.0529.7/docs/operations/health-and-discovery.md).

## Version Compatibility {/* #behavioral-compatibility */}

`GetServerInfoResponse.compatibility` reports the compatibility metadata that clients check for the exact target. For either supported SpatialAnalyzer release (`2026.1.0529.7` or `2024.1.0508.5`), all published **0.5.x** clients and .NET and JavaScript/TypeScript **0.6.0** work with Servers **0.10.0** through **0.13.1**, and Client **0.4.0** works with Server **0.9.x** (0.9.0 through 0.9.2).

| Server Line | Published Server Releases | Compatible First-Party Clients | Published Client Releases | Notes |
| --- | --- | --- | --- | --- |
| `0.13.x` | `0.13.0`, `0.13.1` | `0.5.x`, `0.6.0` | `0.5.0` through `0.5.2` in all languages, plus `0.5.3` for Python and JavaScript/TypeScript and `0.6.0` for .NET and JavaScript/TypeScript | Current release line. Adds `Briosa.Cli.exe` on SA 2024 (fake-only validation), consistent lifecycle cancellation, long-path awareness on the five Briosa executables, and start-up descriptor initialization. Server `0.13.1` corrects several operation results and inputs and adds startup exit codes |
| `0.12.x` | `0.12.0` | `0.5.x`, `0.6.0` | `0.5.0` through `0.5.2` in all languages, plus `0.5.3` for Python and JavaScript/TypeScript and `0.6.0` for .NET and JavaScript/TypeScript | Earlier compatible release. Includes automatic connected-SA verification on both targets and CLI lifecycle commands on SA 2026 |
| `0.11.x` | `0.11.0` | `0.5.x`, `0.6.0` | `0.5.0` through `0.5.2` in all languages, plus `0.5.3` for Python and JavaScript/TypeScript and `0.6.0` for .NET and JavaScript/TypeScript | Earlier compatible release. Adds `Briosa.Cli.exe` on SA 2026 |
| `0.10.x` | `0.10.0`, `0.10.1`, `0.10.2` | `0.5.x`, `0.6.0` | `0.5.0` through `0.5.2` in all languages, plus `0.5.3` for Python and JavaScript/TypeScript and `0.6.0` for .NET and JavaScript/TypeScript | Earlier compatible releases |
| `0.9.x` | `0.9.0`, `0.9.1`, `0.9.2` | `0.4.x` | `0.4.0` | Keep Server `0.9.2` side by side for `0.4.x` clients |
| `0.7.0`, `0.8.0` | `0.7.0`, `0.8.0` | `0.2.0`, `0.3.0` | `0.2.0`, `0.3.0` | Earlier tested releases |
| `0.6.1` | `0.6.1` | `0.1.1`, `0.2.0`, `0.3.0` | `0.1.1`, `0.2.0`, `0.3.0` | Client `0.1.1` requires exact Server `0.6.1`; `0.2.0` and `0.3.0` accept it as an exception |
| `0.6.0` | `0.6.0` | `0.1.0` | `0.1.0` | Client `0.1.0` requires exact Server `0.6.0` |

Before launch, a 0.5.x or 0.6.0 client checks that the installation matches the exact SA target and declares support for this client, rejecting Server 0.9.x and earlier, while clients 0.4.x and earlier reject Server 0.10.x, 0.11.0, 0.12.0, and 0.13.x. Direct gRPC from the published protocol artifact is also supported: Server 0.13.0 keeps the exact `.proto` files and `descriptor/briosa.protoset` from Server 0.12.0, and bindings generated for Server 0.10.2, 0.11.0, or 0.12.0 continue to work with Server 0.13.0. Server 0.13.1 changes only comments in three `.proto` files for each target, so its descriptor checksum differs and existing bindings keep working. A server minor release can keep the same compatible client versions, as Servers 0.11.0, 0.12.0, and 0.13.0 do, or it can require a client upgrade; each release's notes state which client versions work with it. Compatibility metadata does not indicate a product v1 release, and it does not replace build/source identity or version-evidence checks: in Servers 0.12.0 through 0.13.1, the server reads both the activated SDK and connected SpatialAnalyzer versions at run time on a matching station (with optional saved fallbacks only when runtime evidence is unavailable), whereas Servers 0.10.x and 0.11.0 read only the activated SDK at run time and require an operator to confirm the connected SpatialAnalyzer version. See the complete [SA 2026 discovery reference](/api/grpc/sa-2026.1.0529.7/discovery) or [SA 2024 discovery reference](/api/grpc/sa-2024.1.0508.5/discovery).
