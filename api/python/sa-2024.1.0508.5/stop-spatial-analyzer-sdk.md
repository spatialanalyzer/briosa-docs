---
title: stop_spatial_analyzer_sdk
description: Stop Briosa's current SpatialAnalyzer SDK generation while leaving SpatialAnalyzer running from Python.
---

# `stop_spatial_analyzer_sdk`

[SA 2026.1.0529.7](/api/python/stop-spatial-analyzer-sdk) · [SA 2024.1.0508.5](/api/python/sa-2024.1.0508.5/stop-spatial-analyzer-sdk)

Closes MP admission and stops Briosa's current SDK generation without closing
SpatialAnalyzer or the public Briosa server.

## Signature

```python
async def stop_spatial_analyzer_sdk(
    *,
    timeout: float | None = None,
) -> SpatialAnalyzerSdkLifecycleState: ...
```

## Parameters

| Parameter | Type | Default | Meaning |
| --- | --- | --- | --- |
| `timeout` | `float \| None` | `None` | Optional caller wait timeout in seconds. |

The client supplies the current SDK generation guard automatically.

Since Python 0.5.2, `timeout` covers the SDK state read and the stop request.
The client skips the read if it has cached the SDK state. It uses the remaining
time for the request. If the read uses up the timeout, the client raises
`BriosaTransportError` with `transport-deadline-exceeded` without sending the
stop request. If the server has already accepted the request, inspect SDK
state before taking further action.

## Returns

On success, SDK state is `STOPPED`, MP readiness is false, and there is no
current SDK generation.

## Example

```python
sdk = await briosa.stop_spatial_analyzer_sdk()

# SpatialAnalyzer and the Briosa server are still running.
```

Run this example inside an `async` function with a started `BriosaClient`
named `briosa`. The [complete example](./lifecycle.md#complete-example) shows
the `asyncio` setup.

## Raises

| Exception | Meaning |
| --- | --- |
| `BriosaLifecycleError` | The client is not started or another transition is active. |
| `BriosaSpatialAnalyzerSdkError` | No matching SDK generation exists, it changed, or shutdown failed. |
| `BriosaTransportError` | The caller timeout expired (`transport-deadline-exceeded`); inspect SDK state. |
| `asyncio.CancelledError` | The task was cancelled; inspect SDK state. |

The method never closes SpatialAnalyzer and never makes an interrupted MP
command safe to replay.
