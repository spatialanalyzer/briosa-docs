---
title: Protocol Artifacts for Raw gRPC Clients
description: Choose, verify, and use the exact-target Server 0.13.1 protobuf distribution.
---

# Protocol Artifacts for Raw gRPC Clients

First-party clients package their own transport bindings. Raw gRPC applications can generate bindings from the separately released protocol ZIP. Choose the exact SpatialAnalyzer (SA) target before generating code; target differences include fields, enum choices, defaults, and available RPCs.

## Choose and Verify the Artifact

Download the ZIP for your exact target from the [Server 0.13.1 release](https://github.com/spatialanalyzer/briosa/releases/tag/v0.13.1).

- `briosa-protocol-0.13.1-sa-2024.1.0508.5.zip`
- `briosa-protocol-0.13.1-sa-2026.1.0529.7.zip`

Server 0.13.1 keeps every RPC, message, field and enum value from Server 0.13.0 on both exact targets. Only comments changed, in `operation_outcomes.proto`, `relationship_operations.proto` and `view_control.proto` for each target. The comments describe the validation and omission behavior listed in [Server 0.13.1](/docs/releases#server-0131). The three edited files and `descriptor/briosa.protoset` have different checksums from their 0.13.0 counterparts. Bindings generated for Server 0.13.0 keep working with Server 0.13.1.

For both targets, the 0.12.0 and 0.13.0 protocol files and descriptors are byte-identical. Server 0.12.0 updated two comment blocks in each target's `discovery.proto`. The messages, fields, enums and RPCs have stayed the same since 0.10.2.

Existing bindings from 0.10.0 and 0.10.1 remain compatible. To use the fields added in 0.10.2, regenerate from the 0.13.1 artifact or any artifact since 0.10.2 for the same target. These additions include `OperationError.request_validation`, `OperationCapability.mp_step` and the caller-restriction values and fields on `PolicyDenialRule` and `PolicyDenialDetails`. An upgrade from 0.10.0 also adds the Server 0.10.1 discovery and denial fields. Sending `briosa-caller-restriction` uses ordinary gRPC metadata and needs no regenerated bindings.

From Server 0.10.2, the artifact's Buf protobuf descriptor set (`descriptor/briosa.protoset`) is also bundled byte-for-byte in the matching Windows server package so tools such as `grpcurl` can describe and call packaged servers without gRPC server reflection. It describes the schema only (`ListCapabilities` reports which operations the running server admits, with each entry's `mp_step`) and carries few comments; use the protocol artifact to generate a client.

Download its adjacent `.sha256` and `.provenance.json` files. In PowerShell, calculate `Get-FileHash -Algorithm SHA256 <zip-path>` and compare the complete digest with the checksum before extracting. Inspect provenance for the release, source revision, and exact target. A matching checksum establishes file agreement; use the official release as the provenance source.

The matching source revision is recorded in the verified release provenance. Keep the artifact identity and source revision with your generated client build.

## Generate and Use a Client

Extract the complete archive and locate its protobuf import root containing `briosa/`. Configure your language's protobuf and gRPC plugins with that directory as an include path, then generate the required services and imported messages together. Do not combine proto files from different targets or releases. Follow the chosen plugin's instructions for its runtime dependencies.

Use the artifact for the exact SA target that the server reports in discovery. Both targets use the `briosa` package and mostly the same message names, but a same-named message can differ on the wire where the SA releases differ. For example, `ConstructObjectsFromSurfaceFacesRuntimeSelectRequest` takes an object-type choice and a point offset for SA 2026.1.0529.7, and seven per-shape Booleans for SA 2024.1.0508.5, so a request built from the wrong target's artifact can be misread instead of rejected. First-party clients bind one exact target and check the server's target before any call.

Run the matching Windows server locally and inspect [Server Discovery](/api/grpc/sa-2026.1.0529.7/discovery) ([SA 2024](/api/grpc/sa-2024.1.0508.5/discovery)) before software development kit (SDK) or SA activity. Implement the required lifecycle, exact-target checks, capability/readiness checks, cancellation, and execution-outcome handling. Raw bindings do not supply the first-party clients' installation selector or lifecycle policy automatically.

Server 0.13.1 accepts inbound gRPC messages of at most **64 KiB (65,536 bytes)**
for either exact target. This is the encoded request size. Requests above the
limit are rejected at the transport boundary before Measurement Plan (MP) operation mapping.

Results can be larger. From Server 0.10.1, the worker's result budget is
**1 MiB (1,048,576 bytes)** (raised from 64 KiB in Server 0.10.0); the public
protobuf message can differ in size. Set your gRPC client's receive limit to at
least **4 MiB** to receive results up to that budget. If the completed worker
result frame exceeds 1 MiB, the call returns `DATA_LOSS` with disposition
`COMPLETED`, replay guidance `DO_NOT_REPLAY`, and the original MP result code.
When no output getter faulted, the failure kind is `OUTPUT_RETRIEVAL_FAILURE`
with diagnostic `worker-output-encoding-rejected`. If an output getter also
faulted, the failure kind is `SDK_CALL_FAULTED`. Outputs retained in the frame
are reported as retrieved, and outputs dropped for size carry
`worker-output-encoding-rejected`.

## Build Pins and Runtime Compatibility

The protocol ZIP's version and source pin identify the schema used to build your client. All published 0.5.x clients and .NET and JavaScript/TypeScript 0.6.0 work with Servers 0.10.0 through 0.13.1 for the matching SA target. Client 0.4.0 keeps using Server 0.9.x. The Server 0.13.0 release checks used a fake worker for each target and covered clients 0.5.0 and 0.5.1 in all three languages plus JavaScript/TypeScript 0.5.2. See [Release Status](/docs/releases#package-verification) for the later packages. A matching schema alone does not establish runtime compatibility. A raw client must implement and validate its own admission handling, including the [admission profile](./operation-admission.md) that discovery reports. Never retry uncertain MP work automatically.

SpatialAnalyzer must be separately installed, running when MP work executes, and licensed. Briosa is independent and does not imply Hexagon endorsement or support.
