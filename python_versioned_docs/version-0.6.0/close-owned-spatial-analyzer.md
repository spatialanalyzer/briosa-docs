---
title: close_owned_spatial_analyzer
description: Close a stopped-SDK SpatialAnalyzer application launched by the current Briosa server from Python.
---

# `close_owned_spatial_analyzer`

[SA 2026.1.0529.7](/api/python/close-owned-spatial-analyzer) · [SA 2024.1.0508.5](/api/python/sa-2024.1.0508.5/close-owned-spatial-analyzer)

Closes only the exact SpatialAnalyzer application launched by the connected
Briosa server.

## Signature

```python
async def close_owned_spatial_analyzer(
    *,
    timeout: float | None = None,
) -> SpatialAnalyzerLifecycleState: ...
```

## Parameters

| Parameter | Type | Default | Meaning |
| --- | --- | --- | --- |
| `timeout` | `float \| None` | `None` | Optional caller wait timeout in seconds. |

The client supplies the latest application generation guard automatically.

The guard comes from the application state the client last received from
`get_spatial_analyzer_state()`, a launch or a close. With no retained state,
the client reads it first. An
[SDK application error](./lifecycle.md#application-state-on-sdk-application-errors)
leaves the retained state unchanged. After such an error, call
`get_spatial_analyzer_state()` before closing so the guard matches the
current application.

## Returns

On success, application state is `NOT_RUNNING`, ownership is `NONE`, and the
application generation is `None`.

## Example

```python
await briosa.stop_spatial_analyzer_sdk()
application = await briosa.close_owned_spatial_analyzer()
```

Run this example inside an `async` function with a started `BriosaClient`
named `briosa`. The [complete example](./lifecycle.md#complete-example) shows
the `asyncio` setup.

## Preconditions

- The application is still owned by this Briosa server.
- The SA SDK is stopped.
- No other lifecycle transition is active.

## Raises

| Exception | Meaning |
| --- | --- |
| `BriosaLifecycleError` | The client is not started or another transition is active. |
| `BriosaSpatialAnalyzerError` | The application is external, changed, still has an active SDK, or did not close. |
| `BriosaTransportError` | The caller timeout expired (`transport-deadline-exceeded`); inspect application state. |
| `asyncio.CancelledError` | The task was cancelled; inspect application state. |

The method never closes an externally started application or another program's
SDK process.
