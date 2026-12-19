---
title: Diagnostics and Recovery
---

# Diagnostics and Recovery

Start with safe state names from health and discovery. Do not capture complete
logs or application values in a public report.

See [Server Logging and Telemetry](./logging.md) for the per-user log location,
startup controls, retention limits, and interpretation of execution records.

| Observed State | Meaning | Action |
| --- | --- | --- |
| Liveness serves; no software development kit (SDK) or SpatialAnalyzer (SA) application is active | A manually started Briosa server is control-ready | Start the SDK, optionally launch SA, and then connect |
| SA is running; SDK state is `STOPPED` | No SDK generation is active | Start the SDK generation |
| SDK is `RUNNING` and `DISCONNECTED` | The SDK is healthy but not attached to SpatialAnalyzer | Start or locate one eligible exact-target application, then connect |
| SDK state is `STARTING`, `CONNECTING`, `VERIFYING`, or `RECOVERING` | A lifecycle transition is still in progress | Wait within the documented bound, then refresh SDK state |
| SDK state is `FAULTED`; recovery is available | The SDK process, worker, or control channel was lost | Review `last_incident`, reconcile an unknown command outcome when present, recover without replay, then connect |
| SDK is healthy but its connection is lost | The current generation may be reused | Correct the underlying condition, then reconnect |
| SDK state is `FAULTED`; operator action is required | Briosa cannot safely replace the generation yet | Correct the condition identified by the diagnostic code, recover, and then connect |
| Identity evidence is unavailable | Briosa cannot establish one exact runtime identity | On Server 0.12.0 and later: Check `activated_sdk_identity` first. If it is unavailable, independently verify the activated SDK version and save its version and evidence reference. If the activated SDK matches and event `1204` is present for this generation, independently verify the SA instance that owns SDK communication. If its version matches, save the connected-SA version and evidence reference. Stop the server before changing either fallback, then start the server, start the SDK, and connect. On Servers 0.10.x and 0.11.x, supply the verified connected-SA version and reference before connecting. Do not invent evidence |
| Either identity is a mismatch | Activated SDK or connected SA differs from the configured target | On Server 0.12.0 and later, runtime evidence wins over any saved value. For an activated SDK mismatch verified at run time, stop the SDK, run the matching SA installation's `SpatialAnalyzerSDK-register-server.bat` as administrator, and start a new SDK generation. For a connected SA mismatch verified at run time, stop the SDK, make sure the matching SA release is the first eligible instance to open so it owns SDK communication, then start the SDK and connect again (the server can stay running). For an operator-attested mismatch, stop the server, clear or correct the fallback at its source, and start again |
| Competing client suspected / operator action required | The execution-channel proof failed ambiguously | Stop competing SDK clients, establish one clean exact-target application, then reconnect or recover and connect as directed |
| SDK incident disposition is `STARTED_OUTCOME_UNKNOWN` | A command may have reached SpatialAnalyzer before the SDK was lost | Reconcile application state before considering replay; SDK recovery does not resolve the command |
| Operation is absent from capabilities | Current runtime policy does not admit it | Review policy; reflection is not authorization |

Safe reports can include the Briosa build coordinates, configured exact target,
operation ID, application and SDK state names, SDK termination kind, identity
source/match states, execution disposition, replay-safety classification, and
timestamp.

Do not include hostnames, process IDs, SDK status codes, local paths,
credentials, license information, evidence contents, raw Measurement Plan (MP) arguments, returned
values, or complete logs.

When an SDK lifecycle call in Python 0.5.3 or later fails because no SpatialAnalyzer
application was found, the error's application state comes from that failure.
It shows `NOT_RUNNING` with no application generation. Python 0.5.2 could
attach an earlier reading that still showed a running application. Read the
application state again before acting on either.

## Client Installation Selection Failures

From version 0.5.0, the first-party clients check installation evidence
before starting the server. Use the client's discovery report to see which
installations it rejected and why. This check can run without starting a server.

For Server 0.14.0, use .NET or JavaScript/TypeScript 0.8.0 or Python 0.7.0.
.NET and JavaScript/TypeScript 0.7.0 and Python 0.6.0 also work with it.
For Server 0.13.1, use .NET or JavaScript/TypeScript 0.6.0 or Python 0.5.3.
See [Installation Selection](./installation-selection) for earlier versions.

| Code | Action |
| --- | --- |
| `server-distribution-not-found` | Install the exact-target distribution with Installer 0.3.0 or later, rescan its registered store, or [select an extracted ZIP](./installation-selection#select-an-extracted-zip) by its absolute path. A version pin alone does not find one. |
| `server-installation-invalid` | Verify or repair the selected package, manifest, receipt, and executable path. Python 0.5.2 also reports this code for the Briosa Installer's own product in a package store. Python 0.5.3 and later skip that product. |
| `server-installation-incompatible` | Check the SA target, client and server versions, exclusions and allowed scopes. A Python `executable_path` pin needs `"portable"` in `allowed_scopes`. Python 0.5.3 and later explain when the scope excludes an otherwise valid pin. A missing executable fails first with `server-installation-invalid`. |
| `server-installation-ambiguous` | Resolve conflicting installation identities or constrain the application to one valid installation. |
| `server-installation-unprotected` | Check the installation's permissions. Use a protected machine installation for an elevated client. Python 0.5.2 reports `server-distribution-not-found` when the protection check alone excludes every installation. |
| `server-installation-changed` | The selected files changed before launch. Finish installation or repair, then start a new session and resolve again. |
| `server-installation-identity-mismatch` | The live server does not match selected installation evidence. Stop it, verify the package and launch path, and resolve a fresh session. |
| `server-sa-target-mismatch` | Use the server for the client package's exact SA target. |
| `server-protocol-package-mismatch` | Verify the expected protocol identity and repair the mismatched distribution. |

When an owned server exits during startup, .NET 0.5.2 and later, Python
0.5.3 and later, and JavaScript/TypeScript 0.5.3 and later map exit
code 2 to `server-configuration-invalid` and exit code 3 to
`server-endpoint-bind-failed`. Server 0.13.1 and later use 2 for invalid
configuration and 3 for failure to bind the endpoint. See
[Startup Refusals](./windows.md#startup-refusals). Servers 0.10.0 through 0.13.0
use 2 only for invalid observability settings and never report 3. Check for a
busy port if you see `server-process-exited` from one of those servers.

Python 0.5.3 and later apply this mapping until the client accepts the first
`GetServerInfo` and `ListCapabilities` replies from the server it launched.
Any other early exit, or an exit whose code is unavailable, gives `server-process-exited`. If
the server keeps running and nothing answers on its port, the client reports
`startup-timeout` when the startup budget expires. After both replies, a
transport failure in a later step such as starting the SDK can raise
`BriosaTransportError`.

Python 0.5.2 reports `server-process-exited` for both exit codes, including
on Server 0.13.1. It can also report `startup-timeout` after its server has
exited when another program holds the port without answering. Check the
server's standard error if you captured it.
Some configuration failures appear there only. If logging started, also
look for the `StartupFailed` event (1002).

Do not bypass a failed explicit selection by silently starting a different version. See [Installation Selection](./installation-selection) for migration from legacy environment overrides.
