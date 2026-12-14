---
title: aclose and async with
description: Perform final Python client cleanup through aclose or asynchronous context management.
---

# `aclose` and `async with`

[SA 2026.1.0529.7](/api/python/asynchronous-context-management) · [SA 2024.1.0508.5](/api/python/sa-2024.1.0508.5/asynchronous-context-management)

Python provides explicit final cleanup and asynchronous context management.

## Signatures

```python
async def aclose(self) -> None: ...

async def __aenter__(self) -> Self: ...

async def __aexit__(
    self,
    exc_type: type[BaseException] | None,
    exc: BaseException | None,
    traceback: TracebackType | None,
) -> None: ...
```

## Behavior

- `__aenter__()` calls `start()` and returns the same client. On a new client,
  default startup launches a fresh SA application and connects the SDK.
- If entry starts a session and then fails or is cancelled, it waits for
  bounded cleanup before propagating the failure. Python skips `__aexit__()`
  when entry fails. A cleanup failure leaves the original cause intact.
- If entry joins a separate `start()`, the caller that started the session
  can still inspect a failed startup and call `stop()`.
- `__aexit__()` calls `aclose()`, including when an exception leaves the block.
- `aclose()` follows the same cleanup rules as `stop()`.
- Final cleanup never calls `close_owned_spatial_analyzer()` automatically.
- Every SpatialAnalyzer application remains running.
- `aclose()` is safe to call more than once.
- Starting or using the client after final close raises `BriosaLifecycleError`.

## Recommended Usage

```python
import asyncio

from briosa import BriosaClient


async def main():
    async with BriosaClient() as briosa:
        working_directory = await briosa.get_working_directory()


asyncio.run(main())
```

## Close the Launched Application Explicitly

```python
async with BriosaClient() as briosa:
    try:
        working_directory = await briosa.get_working_directory()
    finally:
        await briosa.stop_spatial_analyzer_sdk()
        await briosa.close_owned_spatial_analyzer()
```

Run this example inside an `async` function, as in
[Recommended Usage](#recommended-usage).

The `finally` block is needed only because this example explicitly chooses to
close SpatialAnalyzer. It is not required for ordinary client resource cleanup.
