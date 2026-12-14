---
title: recover_spatial_analyzer_sdk
description: Replace a lost or faulted SDK without connecting or replaying an MP command from Python.
---

# `recover_spatial_analyzer_sdk`

[SA 2026.1.0529.7](/api/python/recover-spatial-analyzer-sdk) · [SA 2024.1.0508.5](/api/python/sa-2024.1.0508.5/recover-spatial-analyzer-sdk)

```python
async def recover_spatial_analyzer_sdk(
    mode: SpatialAnalyzerSdkRecoveryMode,
    *,
    timeout: float | None = None,
) -> SpatialAnalyzerSdkLifecycleState: ...
```

`mode` must be `REPLACE_WITHOUT_REPLAY`. On success, the replacement SDK is
`RUNNING` and `DISCONNECTED`; the previous failure remains in `last_incident`.

Since Python 0.5.2, `timeout` covers the SDK state read and the recovery request.
The client skips the read if it has cached the SDK state. It uses the remaining
time for the request. If the read uses up the timeout, the client raises
`BriosaTransportError` with `transport-deadline-exceeded` without sending the
recovery request. If the server has already accepted the request, inspect SDK
state before taking further action.

```python
from briosa import SpatialAnalyzerSdkRecoveryMode


sdk = await briosa.recover_spatial_analyzer_sdk(
    SpatialAnalyzerSdkRecoveryMode.REPLACE_WITHOUT_REPLAY,
)
sdk = await briosa.connect_to_spatial_analyzer()
```

Run this example inside an `async` function with a started `BriosaClient`
named `briosa`. The [complete example](./lifecycle.md#complete-example) shows
the `asyncio` setup.

Recovery does not call `ConnectEx` or replay or resolve an earlier command.
Failures use `ValueError`, the lifecycle and SDK error boundaries,
`BriosaTransportError` with `transport-deadline-exceeded` when the caller
`timeout` expires, or normal task cancellation. The server continues recovery
after the caller stops waiting, as
[After an Abandoned Lifecycle Call](./lifecycle.md#after-an-abandoned-lifecycle-call)
describes.
