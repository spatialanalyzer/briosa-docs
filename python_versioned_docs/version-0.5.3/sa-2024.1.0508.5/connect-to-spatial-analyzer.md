---
title: connect_to_spatial_analyzer
description: Connect Briosa's running SA SDK instance to local SpatialAnalyzer from Python.
---

# `connect_to_spatial_analyzer`

[SA 2026.1.0529.7](/api/python/connect-to-spatial-analyzer) · [SA 2024.1.0508.5](/api/python/sa-2024.1.0508.5/connect-to-spatial-analyzer)

```python
async def connect_to_spatial_analyzer(
    *,
    timeout: float | None = None,
) -> SpatialAnalyzerSdkLifecycleState: ...
```

Checks activated-SDK identity, calls `ConnectEx("localhost", ...)` on Briosa's
current SDK, proves execution readiness and verifies connected-SA identity (on
Servers 0.12.0 through 0.13.1, through the readiness probe), and opens MP admission.
The client supplies the current SDK generation guard automatically.

```python
sdk = await briosa.connect_to_spatial_analyzer()
```

Run this example inside an `async` function with a started `BriosaClient`
named `briosa`. The [complete example](./lifecycle.md#complete-example) shows
the `asyncio` setup.

On success, SDK state is `READY`, connection state is `CONNECTED`, and
`ready_for_mp` is `True`. The method does not launch SpatialAnalyzer, select a
window, replace the SDK, or accept a remote host.

MP admission also needs the client's latest server snapshot to report
readiness. When this session's startup did not connect the SDK, call
`get_server_snapshot()` after this method succeeds.

The server finishes an accepted connection under its own bounds, even after the
caller stops waiting. After a cancelled or timed-out call, refresh with
`get_spatial_analyzer_sdk_state()` before deciding what to do, and treat
`sdk-lifecycle-transition-in-progress` (`STATE_CONFLICT`, `REFRESH_STATE`) as
"refresh and retry later". See
[After an Abandoned Lifecycle Call](./lifecycle.md#after-an-abandoned-lifecycle-call).

If the SDK reports `APPLICATION_NOT_FOUND`, Python 0.5.3 raises
`BriosaSpatialAnalyzerError` with a [state derived from the failure](./lifecycle.md#application-state-on-sdk-application-errors).
Call `get_spatial_analyzer_state()` to check the current application before
acting on the error.

Other failures use the normal lifecycle, SpatialAnalyzer, SDK, compatibility,
timeout, and cancellation error boundaries. A caller `timeout` raises
`BriosaTransportError` with `transport-deadline-exceeded`.
