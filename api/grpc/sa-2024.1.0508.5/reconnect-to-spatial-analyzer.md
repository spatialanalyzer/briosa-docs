---
title: ReconnectToSpatialAnalyzer
description: Re-establish the connection between Briosa's live SA SDK instance and local SpatialAnalyzer.
---

# `ReconnectToSpatialAnalyzer`

[SA 2026.1.0529.7](/api/grpc/reconnect-to-spatial-analyzer) · [SA 2024.1.0508.5](/api/grpc/sa-2024.1.0508.5/reconnect-to-spatial-analyzer)

Reattempts the local SpatialAnalyzer connection for Briosa's current live SDK
generation. Use it when the SDK process remains healthy but its SA connection
is disconnected or has been shown unhealthy.

## Method

```text
briosa.SpatialAnalyzerSdkLifecycle/ReconnectToSpatialAnalyzer
```

## Request

```protobuf
message ReconnectToSpatialAnalyzerRequest {
  int32 expected_sdk_generation = 1;
}
```

The generation guard prevents a delayed reconnect request from affecting a
replacement SDK generation.

## Response

```protobuf
message ReconnectToSpatialAnalyzerResponse {
  SpatialAnalyzerSdkLifecycleState state = 1;
}
```

On success, the same SDK generation is connected, verified, and ready for MP
execution.

## Behavior

1. Briosa closes MP admission.
2. It verifies that the worker and SDK process are still healthy and checks
   activated-SDK identity (if the generation is already attached and held back
   by identity, Reconnect fails with `FAILED_PRECONDITION`, `IDENTITY_MISMATCH`,
   diagnostic `runtime-identity-not-ready`, and guidance `STOP_SDK_FIRST`).
3. The existing SDK instance calls `ConnectEx("localhost", ...)` again.
4. Once the activated SDK identity matches, Briosa runs the bounded
   execution-channel readiness probe (`Make a System String` with `SA Version`,
   currently **Provisional**) to prove execution and verify the connected
   SpatialAnalyzer release (applying any configured interaction mode if the
   probe accepts the identity).
5. MP admission reopens only after every check succeeds.

This method does not replace a missing or faulted SDK process. Use
[`RecoverSpatialAnalyzerSdk`](./recover-spatial-analyzer-sdk.md) to create a
replacement, then call `ConnectToSpatialAnalyzer` explicitly. Reconnect never
replays an interrupted MP command.

## gRPC Status

| Status | Failure Kind | Meaning |
| --- | --- | --- |
| `OK` | — | The current SDK generation is connected and ready. |
| `INVALID_ARGUMENT` | `VALIDATION` | The SDK generation is zero or malformed. |
| `ABORTED` | `STATE_CONFLICT` | The SDK generation changed or another transition is active. |
| `FAILED_PRECONDITION` | `RECONNECT_NOT_REQUIRED` | The SDK is already connected and ready. |
| `FAILED_PRECONDITION` | `SDK_RECOVERY_REQUIRED` | The SDK process or worker is unhealthy and must be recovered first. |
| `NOT_FOUND` | `APPLICATION_NOT_FOUND` | No local SDK-addressable SpatialAnalyzer application is available. |
| `FAILED_PRECONDITION` | `IDENTITY_MISMATCH` | Runtime identity evidence does not exactly match the target. |
| `UNAVAILABLE` | `SDK_CONNECTION_FAILED` | Reconnection or readiness verification failed. |
| `DEADLINE_EXCEEDED` | `TIMEOUT` | The reconnect bound expired. |
| `CANCELLED` | `CALLER_CANCELLED` | The caller cancelled its wait. `sdk-lifecycle-request-withdrawn` means nothing changed; `sdk-lifecycle-caller-stopped-waiting` means the accepted transition continues detached, so query SDK state before another transition. |
| `DEADLINE_EXCEEDED` | `CALLER_DEADLINE_EXCEEDED` | The caller's gRPC deadline ended its wait, with the same two diagnostics. |
