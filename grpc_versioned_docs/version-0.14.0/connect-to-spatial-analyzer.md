---
title: ConnectToSpatialAnalyzer
description: Connect Briosa's running SA SDK instance to the local SDK-addressable SpatialAnalyzer application.
---

# `ConnectToSpatialAnalyzer`

[SA 2026.1.0529.7](/api/grpc/connect-to-spatial-analyzer) · [SA 2024.1.0508.5](/api/grpc/sa-2024.1.0508.5/connect-to-spatial-analyzer)

Uses Briosa's current SDK generation to connect to the local SpatialAnalyzer
application that owns the SDK communication ports.

## Method

```text
briosa.SpatialAnalyzerSdkLifecycle/ConnectToSpatialAnalyzer
```

## Request

```protobuf
message ConnectToSpatialAnalyzerRequest {
  int32 expected_sdk_generation = 1;
}
```

| Field | Required | Meaning |
| --- | --- | --- |
| `expected_sdk_generation` | Yes | Current disconnected SDK generation returned by SDK startup or state inspection. |

## Response

```protobuf
message ConnectToSpatialAnalyzerResponse {
  SpatialAnalyzerSdkLifecycleState state = 1;
}
```

On success, SDK state is `READY`, connection state is `CONNECTED`, execution
readiness is `EXECUTION_READY`, and `ready_for_mp` is `true`.

## Preconditions

- The supplied SDK generation is current, running, and disconnected.
- A local SpatialAnalyzer application currently owns the required SDK ports.
- No other lifecycle transition is active.

Several SA windows may be open. The SDK chooses the local port-owning
application; Briosa does not select a process or window.

## Behavior

1. Briosa closes MP admission while connection is being established and checks
   the activated SDK identity (a known activated-SDK mismatch fails before
   attachment with `FAILED_PRECONDITION`, `IDENTITY_MISMATCH`, diagnostic
   `activated-sdk-version-mismatch`, and guidance `CORRECT_ENVIRONMENT`).
2. The worker calls `ConnectEx("localhost", ...)` on its owned SDK instance.
3. Once the activated SDK identity matches the target, Briosa runs the bounded
   execution-channel readiness probe (`Make a System String` with `SA Version`
   and no format string; currently **Provisional**), which proves command
   execution and reads the connected SpatialAnalyzer release (discarding raw
   text inside the worker). Runtime evidence takes precedence over any saved
   fallback: a recognized mismatch leaves a live, stoppable, unverified
   attachment and fails Connect with `FAILED_PRECONDITION`, `IDENTITY_MISMATCH`,
   diagnostic `runtime-identity-not-ready`, and guidance `CORRECT_ENVIRONMENT`;
   unrecognized text logs warning event `1204` (`ConnectedSaVersionUnrecognized`)
   and admits MP work only when a matching saved connected-SA fallback is
   configured.
4. When `Briosa:SpatialAnalyzer:InteractionMode` is configured to a value other
   than `Unchanged` and the probe accepts the connected SA identity, Briosa
   applies that interaction mode within the same readiness-probe bound.
5. MP admission opens only after every check succeeds.

`ConnectEx` success is attachment evidence, not readiness proof. This RPC does
not launch SpatialAnalyzer or replace the SDK generation.

## gRPC Status

| Status | Failure Kind | Meaning |
| --- | --- | --- |
| `OK` | — | The SDK is connected, verified, and ready for MP execution. |
| `INVALID_ARGUMENT` | `VALIDATION` | The SDK generation is zero or malformed. |
| `ABORTED` | `STATE_CONFLICT` | The SDK generation changed or another transition is active. |
| `FAILED_PRECONDITION` | `SDK_NOT_RUNNING` | No live SDK generation is available. |
| `FAILED_PRECONDITION` | `SDK_ALREADY_CONNECTED` | The SDK is already connected or ready. |
| `NOT_FOUND` | `APPLICATION_NOT_FOUND` | No local SDK-addressable SpatialAnalyzer application is available. |
| `FAILED_PRECONDITION` | `IDENTITY_MISMATCH` | The activated SDK or connected application does not exactly match the target. |
| `FAILED_PRECONDITION` | `OPERATOR_ACTION_REQUIRED` | A competing client or ambiguous readiness probe requires operator action. |
| `UNAVAILABLE` | `SDK_CONNECTION_FAILED` | `ConnectEx` or connection verification failed. |
| `DEADLINE_EXCEEDED` | `TIMEOUT` | The connection or readiness bound expired. |
| `CANCELLED` | `CALLER_CANCELLED` | The caller cancelled its wait. `sdk-lifecycle-request-withdrawn` means nothing changed; `sdk-lifecycle-caller-stopped-waiting` means the accepted transition continues detached, so query SDK state before another transition. |
| `DEADLINE_EXCEEDED` | `CALLER_DEADLINE_EXCEEDED` | The caller's gRPC deadline ended its wait, with the same two diagnostics. |

After a non-validation failure, inspect
[`GetSpatialAnalyzerSdkState`](./get-spatial-analyzer-sdk-state.md) before
connecting again.
