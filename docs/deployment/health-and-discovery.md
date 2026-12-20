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

Read the server's health guides for
[SA 2026](https://github.com/spatialanalyzer/briosa/blob/v0.14.0/targets/2026.1.0529.7/docs/operations/health-and-discovery.md)
and [SA 2024](https://github.com/spatialanalyzer/briosa/blob/v0.14.0/targets/2024.1.0508.5/docs/operations/health-and-discovery.md).

## Version Compatibility {/* #behavioral-compatibility */}

Check `GetServerInfoResponse.compatibility` together with the exact SA
target. The following table applies separately to `2026.1.0529.7` and
`2024.1.0508.5`. The same client version can mean different things in
different languages. For example, Python 0.6.0 needs Server 0.14.0, while
.NET and JavaScript/TypeScript 0.6.0 need an earlier server.

| Server Line | Published Server Releases | .NET | JavaScript/TypeScript | Python |
| --- | --- | --- | --- | --- |
| `0.14.x` | `0.14.0` | `0.7.0`, `0.8.0` | `0.7.0`, `0.8.0` | `0.6.0`, `0.7.0` |
| `0.13.x` | `0.13.0`, `0.13.1` | `0.5.0`–`0.5.2`, `0.6.0` | `0.5.0`–`0.5.3`, `0.6.0` | `0.5.0`–`0.5.3` |
| `0.12.x` | `0.12.0` | `0.5.0`–`0.5.2`, `0.6.0` | `0.5.0`–`0.5.3`, `0.6.0` | `0.5.0`–`0.5.3` |
| `0.11.x` | `0.11.0` | `0.5.0`–`0.5.2`, `0.6.0` | `0.5.0`–`0.5.3`, `0.6.0` | `0.5.0`–`0.5.3` |
| `0.10.x` | `0.10.0`, `0.10.1`, `0.10.2` | `0.5.0`–`0.5.2`, `0.6.0` | `0.5.0`–`0.5.3`, `0.6.0` | `0.5.0`–`0.5.3` |

Server 0.14.0 declares 4.1. .NET and JavaScript/TypeScript 0.8.0 and Python
0.7.0 require 4.1 or a later 4.x revision. .NET and JavaScript/TypeScript
0.7.0 and Python 0.6.0 require 4.0 or a later 4.x revision.

Earlier releases used the following combinations.

| Server Line | Published Server Releases | Compatible First-Party Clients | Published Client Releases | Notes |
| --- | --- | --- | --- | --- |
| `0.9.x` | `0.9.0`, `0.9.1`, `0.9.2` | `0.4.x` | `0.4.0` | Keep Server `0.9.2` side by side for `0.4.x` clients |
| `0.7.0`, `0.8.0` | `0.7.0`, `0.8.0` | `0.2.0`, `0.3.0` | `0.2.0`, `0.3.0` | Earlier tested releases |
| `0.6.1` | `0.6.1` | `0.1.1`, `0.2.0`, `0.3.0` | `0.1.1`, `0.2.0`, `0.3.0` | Client `0.1.1` requires exact Server `0.6.1`; `0.2.0` and `0.3.0` accept it as an exception |
| `0.6.0` | `0.6.0` | `0.1.0` | `0.1.0` | Client `0.1.0` requires exact Server `0.6.0` |

The installation check runs before launch. A client that requires 4.0
rejects a 3.3 server even when you pin its path. A 3.3 client cannot select
a server that declares 4.0 or 4.1. A client that requires 4.1 also rejects a
server that declares 4.0. Keep both server lines installed if your
applications need different contracts. See
[Installation Selection](./installation-selection).

If you generate gRPC bindings directly, use the
[protocol artifact](./protocol-artifacts) from the same target and release.
For Server 0.14.0, regenerate the bindings and explicitly supply required
nested values, including zero and `false`. Check for compatibility 4.1 or
later before you send an [item field](/docs/releases#use-item-references).
The protobuf package stays
`briosa`. Server 0.13.0 kept the protocol files from Server 0.12.0, and
0.13.1 changed only comments in three files for each target. Bindings
generated for 0.10.2, 0.11.0 or 0.12.0 still work with 0.13.1.

Check the server build and both runtime identities separately. Server
0.12.0 and later read both the activated SDK and connected SpatialAnalyzer
versions at run time. A saved fallback applies only when an identity is
unavailable. Servers 0.10.x and 0.11.x read only the activated SDK version
at run time and require an operator to confirm the connected SpatialAnalyzer
version. See the [SA 2026 discovery reference](/api/grpc/sa-2026.1.0529.7/discovery)
or [SA 2024 discovery reference](/api/grpc/sa-2024.1.0508.5/discovery).
