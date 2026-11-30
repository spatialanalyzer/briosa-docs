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
identity evidence, target isolation mode, and `ready_for_mp`. From Server
0.10.1 it also publishes the server's lifecycle wait allowances
(`lifecycle_bounds`), computed from its effective configuration, and the
SpatialAnalyzer interaction mode the server is configured to set after each
Connect. That mode is configuration only: SpatialAnalyzer has no getter for its
live mode. Clients 0.5.1 and 0.5.2 size an unset startup timeout from the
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

[Read the source-of-truth health guide](https://github.com/spatialanalyzer/briosa/blob/v0.11.0/targets/2026.1.0529.7/docs/operations/health-and-discovery.md).

## Version Compatibility {/* #behavioral-compatibility */}

`GetServerInfoResponse.compatibility` reports the compatibility metadata that clients check for the exact target. Clients **0.5.0** and **0.5.1**, and JavaScript/TypeScript client **0.5.2**, work with Servers **0.10.0** through **0.11.0**, and Client **0.4.0** works with Server **0.9.x** (0.9.0 through 0.9.2); before launch, client 0.5.x checks that the installation matches the exact SA target and declares support for this client, rejecting Server 0.9.x and earlier, while clients 0.4.x and earlier reject Server 0.10.x and 0.11.0. Server 0.11.0 keeps the same public protocol and compatibility fields as Server 0.10.2 (`compatibility.major` `3` and `compatibility.revision` `2`), while `GetServerInfo` reports the new server version and source revision. Earlier pairings: Servers **0.7.0** and **0.8.0** work with clients **0.2.0** and **0.3.0**, and Server **0.6.0** works only with client **0.1.0**. Client 0.1.1 pins the exact Server 0.6.1 build; clients 0.2.0 and 0.3.0 also accept that reviewed build as an exception. Direct gRPC from the published protocol artifact is also supported. A server minor release can keep the same compatible client versions, as Server 0.11.0 does, or it can require a client upgrade; each release's notes state which client versions work with it. Compatibility metadata does not indicate a product v1 release, and it does not replace build/source identity or version-evidence checks (in Server 0.11.0, the server reads the activated SDK's version itself at run time, while an operator confirms the connected SpatialAnalyzer version and the server compares that supplied evidence with its exact target). See the complete [SA 2026 discovery contract](/api/grpc/sa-2026.1.0529.7/discovery) or [SA 2024 discovery contract](/api/grpc/sa-2024.1.0508.5/discovery).
