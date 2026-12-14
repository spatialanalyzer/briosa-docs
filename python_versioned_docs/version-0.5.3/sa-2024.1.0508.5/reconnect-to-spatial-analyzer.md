---
title: reconnect_to_spatial_analyzer
description: Re-establish an unhealthy local SpatialAnalyzer connection using Briosa's current live SDK instance from Python.
---

# `reconnect_to_spatial_analyzer`

[SA 2026.1.0529.7](/api/python/reconnect-to-spatial-analyzer) · [SA 2024.1.0508.5](/api/python/sa-2024.1.0508.5/reconnect-to-spatial-analyzer)

```python
async def reconnect_to_spatial_analyzer(
    *,
    timeout: float | None = None,
) -> SpatialAnalyzerSdkLifecycleState: ...
```

Reconnect calls `ConnectEx("localhost", ...)` again on the current live SDK
generation, repeats verification, and never replays an MP command.

```python
from briosa import SpatialAnalyzerConnectionState


sdk = await briosa.get_spatial_analyzer_sdk_state()

if sdk.connection_state is not SpatialAnalyzerConnectionState.CONNECTED:
    sdk = await briosa.reconnect_to_spatial_analyzer()
```

Run this example inside an `async` function with a started `BriosaClient`
named `briosa`. The [complete example](./lifecycle.md#complete-example) shows
the `asyncio` setup.

If the SDK process or worker is unhealthy, recover it first and explicitly
connect the replacement. As after a connection, MP admission needs a server
snapshot that reports readiness; call `get_server_snapshot()` when this
session's startup did not connect.

The server finishes an accepted reconnection under its own bounds, even after
the caller stops waiting; see
[After an Abandoned Lifecycle Call](./lifecycle.md#after-an-abandoned-lifecycle-call).
If the SDK reports `APPLICATION_NOT_FOUND`, Python 0.5.3 raises
`BriosaSpatialAnalyzerError` with a [state derived from the failure](./lifecycle.md#application-state-on-sdk-application-errors).
Call `get_spatial_analyzer_state()` to check the current application before
acting on the error.

Other failures use the normal lifecycle, SpatialAnalyzer, SDK, compatibility,
timeout, and cancellation error boundaries. A caller `timeout` raises
`BriosaTransportError` with `transport-deadline-exceeded`.
