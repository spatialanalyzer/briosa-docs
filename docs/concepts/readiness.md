---
title: Readiness Is More Than Connection
---

# Readiness Is More Than Connection

The Briosa server performs these checks when a caller connects or reconnects
its running SA SDK to SpatialAnalyzer. Starting or recovering an SDK leaves it
disconnected and does not run the readiness checks. Application code does not
need to call health or discovery services before every MP command after a
connection is fully verified.

See [Start, Use, and Stop Briosa](./client-lifecycle) for the application-facing
lifecycle.

`ConnectEx` success is connection evidence, not proof that the SDK execution
channel can run an MP.

Experiments with SA `2026.1.0529.7` showed that several SDK clients can report
successful connections while a second client blocks indefinitely during
`ExecuteStep`.

For both SA targets, use the [matching client](/docs/releases#server-0140).
Server 0.14.0 advertises compatibility 4.1. The earlier 0.13.1 server
advertises 3.3. The first-party clients check compatibility before launch.
Only a running server can check the SDK and application for readiness.

Starting with **Server 0.12.0**, Briosa checks the following conditions
in order before admitting MP work.

1. the worker process is control-ready;
2. the activated SDK identity exactly matches the target;
3. the SDK is connected to SpatialAnalyzer; and
4. The bounded probe completes successfully. The connected release matches the
   target by runtime reading or, if the returned text is unrecognized, by
   matching saved evidence.

The Server 0.12.0 and later probe runs the worker-internal MP step `Make a System String`
with `SA Version` (and no format string) through the normal serialized SDK path.
It confirms MP code `2` and expected output shape, parses the canonical
four-part version, and discards the raw probe text inside the worker without
logging or publishing it. Reading the connected version from `SA Version`
remains **Provisional** on both targets until the vendor confirms the text
format and its meaning.

- **Recognized match:** The runtime reading supplies connected-SA evidence. MP
  admission opens after the remaining readiness checks pass, including
  application of any configured interaction mode. (If the server cannot read the
  activated SDK version and that fallback is left empty, Connect returns
  `runtime-identity-not-ready` without running the probe, even on a matching
  installation.)
- **Recognized mismatch:** Runtime evidence takes precedence over any saved
  value. Connect fails with `FAILED_PRECONDITION` (`IDENTITY_MISMATCH`,
  diagnostic `runtime-identity-not-ready`, guidance `CORRECT_ENVIRONMENT`), the
  SDK stays attached, and an otherwise permitted MP call returns `UNAVAILABLE`
  before execution. Stop
  the SDK, make sure the matching SpatialAnalyzer release is the first eligible
  instance to open, then start the SDK and connect again.
- **Unrecognized version text:** When the probe completes with MP code `2` but
  returns text in an unrecognized format, the server logs warning event `1204`
  (`ConnectedSaVersionUnrecognized`) and admits MP work only when a matching
  saved connected-SA version and non-sensitive evidence reference are
  configured. See [Diagnostics and Recovery](../deployment/diagnostics.md).

On **Servers 0.10.x and 0.11.0**, both exact-match identities (including
operator-supplied connected-SA evidence) were required before running a bounded
`Get Working Directory` probe that confirmed MP success and discarded the
directory value.

## Health Names

| Service Name | Meaning |
| --- | --- |
| `briosa.liveness` | The public host and lifecycle control plane are serving. Worker and SA state do not affect it. |
| `briosa.readiness` | The current SDK generation is ready to accept MP work. |

Use the explicit names for deployment checks. Restarting a healthy host merely
because SpatialAnalyzer is unavailable can make diagnosis harder.

If the probe times out or reports an ambiguous execution state, Briosa closes
MP admission, marks the worker generation degraded, and reports that operator
action is required. Reconnect is rejected in that state with
`SDK_RECOVERY_REQUIRED` and `RECOVER_SDK_WITHOUT_REPLAY` guidance: correct the
condition, recover the SDK, and then call connect. Recovery does not replay the
failed probe or any user MP command.
