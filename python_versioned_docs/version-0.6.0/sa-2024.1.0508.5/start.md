---
title: start
description: Launch the local Briosa server and perform the default SpatialAnalyzer startup procedure from Python.
---

# `start`

[SA 2026.1.0529.7](/api/python/start) · [SA 2024.1.0508.5](/api/python/sa-2024.1.0508.5/start)

Launches a local Briosa server, starts its disconnected SDK, launches a fresh
exact-target SpatialAnalyzer application, connects the SDK locally, and waits
until MP execution is ready.

## Signature

```python
async def start(
    self,
    options: BriosaStartOptions | None = None,
) -> None: ...
```

Passing `None` uses `BriosaStartOptions()`.

## Startup Options

| Field | Default | Meaning |
| --- | --- | --- |
| `server_selection` | `BriosaServerSelection()` | [Per-application server selection](./installation-selection.md). |
| `start_spatial_analyzer_sdk` | `True` | Start a new disconnected SDK generation. |
| `launch_spatial_analyzer` | `True` | Launch a fresh exact-target SpatialAnalyzer application. |
| `connect_to_spatial_analyzer` | `True` | Connect the new SDK generation and establish MP readiness. |
| `launch_options` | Empty | Controlled initial job, instrument quick-start, and window-state options. |
| `startup_timeout` | `120.0` | Bounds the complete requested startup procedure, in seconds. |

`connect_to_spatial_analyzer=True` requires
`start_spatial_analyzer_sdk=True`. Non-default launch options require
`launch_spatial_analyzer=True`.

The 120-second startup budget covers the server's default worst case of about
100 seconds for a start that launches SpatialAnalyzer, with a 20-second margin.
An explicit `startup_timeout`, including `120.0`, is always used as given.
When you construct `BriosaStartOptions` without it, Server 0.10.1 and later
publish lifecycle bounds. Once the client has verified such a server, the
budget becomes the server's startup allowance for the selected phases plus 20
seconds, counted from the start of `start()`, and never less than two minutes.
With Server 0.10.0, which publishes no allowance, it stays at two minutes, so
if you raise that server's `Briosa:Worker:StartupTimeout`,
`Briosa:Worker:ReadinessProbeTimeout`, or
`Briosa:SpatialAnalyzer:ApplicationStartupTimeout`, raise the budget too. See
[Client Construction](./lifecycle.md#client-construction). When the budget
expires, `start()` raises `BriosaStartupError` with diagnostic
`startup-timeout`. The server finishes a step it has accepted, so the abandoned
start may still produce a ready generation. Calling `start()` again waits for the
same start, and other lifecycle calls fail with `client-start-in-progress` until
it ends; then read the SDK state before retrying.

## Example

```python
import asyncio

from briosa import BriosaClient


async def main():
    briosa = BriosaClient()
    try:
        await briosa.start()
        working_directory = await briosa.get_working_directory()
    finally:
        await briosa.aclose()


asyncio.run(main())
```

To attach to an eligible SpatialAnalyzer application that is already running:

```python
from briosa import BriosaStartOptions


await briosa.start(
    BriosaStartOptions(launch_spatial_analyzer=False),
)
```

Make this call in place of `start()` in the [example](#example) above.

To start only the Briosa control plane:

```python
import asyncio

from briosa import BriosaClient, BriosaStartOptions


async def main():
    briosa = BriosaClient()
    try:
        await briosa.start(
            BriosaStartOptions(
                start_spatial_analyzer_sdk=False,
                launch_spatial_analyzer=False,
                connect_to_spatial_analyzer=False,
            ),
        )
        sdk = await briosa.get_spatial_analyzer_sdk_state()
        application = await briosa.get_spatial_analyzer_state()
    finally:
        await briosa.aclose()


asyncio.run(main())
```

This session has no SDK, so it admits no MP commands. The example reads SDK
and application state instead; the [lifecycle methods](./lifecycle.md#methods)
start the remaining phases when you need them.

## Server Logging

`BriosaStartOptions.logging` accepts an optional `BriosaLoggingOptions`:

```python
from briosa import BriosaLoggingOptions, BriosaLogLevel, BriosaStartOptions

await briosa.start(
    BriosaStartOptions(
        logging=BriosaLoggingOptions(
            minimum_level=BriosaLogLevel.DEBUG,
            console_enabled=False,
            max_file_size_mib=20,
            retained_file_count=10,
        ),
    ),
)
```

Make this call in place of `start()` in the [example](#example) above.

Additional fields are `category_levels`, `file_enabled`, `file_directory`,
`max_age_days`, and `max_total_size_mib`. Levels use `BriosaLogLevel`.

`max_total_size_mib` must be at least `max_file_size_mib`. When you set
both, the client raises `ValueError` if the total is smaller. When you set one,
the server checks it against the other limit in its own configuration. For
example, `max_file_size_mib=300` conflicts with a server that keeps its
default total of 200 MiB. The server then refuses to start with exit code 2,
which Client 0.5.3 reports as `server-configuration-invalid`. Client 0.5.2
reports `server-process-exited`. Servers 0.10.0 through 0.13.1 use exit
code 2 for this conflict.

These controls require builds containing
[the observability implementation](https://github.com/spatialanalyzer/briosa/issues/165).
Omitted fields preserve server configuration. Values are validated before
launch; the server validates the effective combined configuration. Custom
directories must be absolute Windows paths. Logging controls apply when this
client launches its server and cannot reconfigure a running process.

See [Server Logging and Telemetry](/docs/deployment/logging) for defaults,
retention behavior, and the metadata boundary at every verbosity level.

## Behavior

- Selects and launches the exact-target local server on an owned loopback
  endpoint.
- Watches the launched server process until it accepts the replies to
  `GetServerInfo` and `ListCapabilities`, and uses the exit code if it detects
  an exit during those checks.
- Verifies server and protocol identity.
- Performs only the SDK-start, SpatialAnalyzer-launch, and connection phases
  selected in `BriosaStartOptions`, in that order.
- Supplies `launch_options` to the application launch phase.
- Verifies SDK/SA identity and execution readiness when connection is requested.
- Loads the admitted capability surface and binds the client to the current
  event loop.

Success means every requested phase completed. It does not imply MP readiness
when connection was deliberately disabled.

Manually starting `Briosa.Server.exe` starts no SDK or SA application; raw gRPC
callers invoke those lifecycle RPCs explicitly.

If you call `start()` directly and a phase fails after the server becomes
available, the client preserves the control plane for state inspection and
recovery. `stop()` remains available to clean up resources owned by that client
session.

When [context entry](./asynchronous-context-management.md) starts the session,
a failed entry cleans it up automatically.

## Errors

See [Startup Failures](./installation-selection.md#startup-failures) for the
diagnostics reported when no installation is selected or the selected
installation changes. [Early Server Exits](./installation-selection.md#early-server-exits)
covers a launched server that exits before the client accepts its
`GetServerInfo` and `ListCapabilities` replies.

| Error | Meaning |
| --- | --- |
| `BriosaStartupError` | The server or default startup procedure could not complete. The diagnostic is `startup-timeout` when the startup budget expires. It is `server-configuration-invalid`, `server-endpoint-bind-failed` or `server-process-exited` when the client detects an exit during the initial checks. |
| `BriosaSpatialAnalyzerError` | A fresh exact-target application could not be launched, or the connection phase found no SpatialAnalyzer application. The second case carries a [derived state](./lifecycle.md#application-state-on-sdk-application-errors). |
| `BriosaSpatialAnalyzerSdkError` | SDK startup or connection failed. |
| `BriosaTransportError` | A request failed in transport. For example, the server may stop while the SDK starts, after the client has accepted the initial replies. |
| `BriosaCompatibilityError` | Server, SDK, or connected SA identity does not match the package target. |
| `BriosaLifecycleError` | The client is used from another event loop. |
| `ValueError` | Startup options contain an invalid combination or malformed value. |
| `asyncio.CancelledError` | This task stopped waiting. The start continues until it completes or its budget expires. Calling `start()` again waits for the same start, and other lifecycle calls fail with `client-start-in-progress` until it ends; then read the SDK state before retrying. |
