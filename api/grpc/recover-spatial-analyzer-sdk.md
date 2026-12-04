---
title: RecoverSpatialAnalyzerSdk
description: Replace a lost or faulted SpatialAnalyzer SDK generation without connecting or replaying an MP command.
---

# `RecoverSpatialAnalyzerSdk`

[SA 2026.1.0529.7](/api/grpc/recover-spatial-analyzer-sdk) · [SA 2024.1.0508.5](/api/grpc/sa-2024.1.0508.5/recover-spatial-analyzer-sdk)

Replaces Briosa's failed SDK generation after any required operator action is
complete. SpatialAnalyzer and the public Briosa server remain running.

## Method

```text
briosa.SpatialAnalyzerSdkLifecycle/RecoverSpatialAnalyzerSdk
```

## Request

```protobuf
message RecoverSpatialAnalyzerSdkRequest {
  int32 expected_sdk_generation = 1;
  SpatialAnalyzerSdkRecoveryMode mode = 2;
}
```

`mode` must be `REPLACE_WITHOUT_REPLAY`. The generation guard must identify the
current faulted generation.

## Response

```protobuf
message RecoverSpatialAnalyzerSdkResponse {
  SpatialAnalyzerSdkLifecycleState state = 1;
}
```

On success, a new SDK generation is `RUNNING` and `DISCONNECTED`, with
`ready_for_mp: false`. The previous incident remains available in
`last_incident`.

## Behavior

1. Briosa verifies the failed-generation guard and recovery state.
2. It cleans up surviving resources owned by that generation.
3. It starts a new worker and SDK instance.
4. It publishes the replacement as running and disconnected.

Recovery does not call `ConnectEx`, verify connected-SA identity, run the
execution-readiness probe (`Make a System String` with `SA Version`), or replay
an MP command. Call [`ConnectToSpatialAnalyzer`](./connect-to-spatial-analyzer.md)
afterward when a local SDK-addressable application is available. Note that an
attached generation held back by a connected-SA identity mismatch or
unrecognized probe text is not faulted: call
[`StopSpatialAnalyzerSdk`](./stop-spatial-analyzer-sdk.md) rather than recovery
after resolving the cause.

## gRPC Status

| Status | Failure Kind | Meaning |
| --- | --- | --- |
| `OK` | — | A new disconnected SDK generation replaced the failed one. |
| `INVALID_ARGUMENT` | `VALIDATION` | The generation is invalid or mode is not `REPLACE_WITHOUT_REPLAY`. |
| `ABORTED` | `STATE_CONFLICT` | The SDK generation changed or another transition is active. |
| `FAILED_PRECONDITION` | `RECOVERY_NOT_REQUIRED` | The SDK is stopped, running normally, or already recovering. |
| `FAILED_PRECONDITION` | `OPERATOR_ACTION_REQUIRED` | The environment is not yet safe for replacement. |
| `UNAVAILABLE` | `SDK_RECOVERY_FAILED` | The replacement SDK could not be started. |
| `DEADLINE_EXCEEDED` | `TIMEOUT` | The recovery bound expired. Query state before retrying. |
| `CANCELLED` | `CALLER_CANCELLED` | The caller cancelled its wait. `sdk-lifecycle-request-withdrawn` means nothing changed; `sdk-lifecycle-caller-stopped-waiting` means the accepted transition continues detached, so query SDK state before another transition. |
| `DEADLINE_EXCEEDED` | `CALLER_DEADLINE_EXCEEDED` | The caller's gRPC deadline ended its wait, with the same two diagnostics. |

Recovery never changes an earlier `STARTED_OUTCOME_UNKNOWN` disposition.
