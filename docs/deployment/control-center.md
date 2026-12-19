---
title: Windows Control Center
description: Monitor and manage a local Briosa server from the Windows notification area.
---

# Windows Control Center

Control Center provides a tray icon, server status, readable activity, and local
lifecycle controls. Its light and dark themes match Briosa Installer, with Windows
high-contrast settings taking priority.

:::note Availability
Control Center is included in [Briosa 0.5.1](https://github.com/spatialanalyzer/briosa/releases/tag/v0.5.1)
and later Windows server packages. Briosa Installer **0.2.0** and later provide
the **Open Control Center** action. Get both through [Install Briosa](/install).
Use Control Center from the same package as your server. Both Server
**0.14.0** and **0.13.1** include it for SA **2024.1.0508.5** and
**2026.1.0529.7**. [Match your client to the server](./installation-selection).
Control Center 0.10.0 shows **Status unavailable** with Server 0.10.1 and later.
:::

## Open Control Center

In Briosa Installer, select an installed server and choose **Open Control Center**.
This verifies the package and opens its window. Choose **Start server** when ready.
The action appears only for packages that include the companion.

From an extracted server package:

```powershell
.\Briosa.ControlCenter.exe --show
```

Launching without `--show` starts a managed API host in the background. An
interactive launch of packaged `Briosa.Server.exe`, including a client-library
launch, automatically creates a hidden tray monitor. Windows may put its icon
in the notification-area overflow.

Right-click the icon for status, activity, endpoint copying, and available actions.
Closing the window hides it. **Exit tray application** leaves the server running.
Reopening the same package reconnects to its running server.

## Understand Status and Ownership

**Overview** separates the API host, software development kit (SDK),
SpatialAnalyzer application, version evidence, and execution readiness. Starting
the host leaves the SDK stopped.
Separately open a licensed exact-target SpatialAnalyzer installation, then select
**Start SDK** and **Connect** in a managed Control Center.

Existing [readiness requirements](../concepts/readiness.md) apply. Attachment
alone does not mean commands can run. Lost observation marks retained values
stale and disables management controls.

| Server Ownership | Available Controls |
| --- | --- |
| Started by Control Center | State-dependent SDK actions and server stop/restart |
| Started by a client or another launcher | Monitoring, activity, endpoint copying, and support export |

Reopening can recover management of a server that Control Center previously
started. A matching port or executable name alone never grants ownership.

In Server 0.13.1 and later, when the server refuses to start, the status names the
reason (**Server startup failed · invalid configuration** or **Server startup
failed · endpoint unavailable**) with the next step. A monitor shows the same
reason for the server it watches. A server from an earlier release records no
reason, so Control Center shows only that it stopped and where to look. See
[Startup Refusals](./windows.md#startup-refusals).

In Control Center 0.14.0, a timeout on the status pipe during startup
triggers another status check within the same 20-second limit. Control
Center starts the server once. If the process is still running when the
limit expires, refresh its status before taking further action.

## Set Up Version Evidence

Briosa observes the executable version of the SDK process it activates. Windows
can select an older registered SDK even when the correct SpatialAnalyzer (SA)
application is open. An observed mismatch blocks connection and cannot be
overridden by configuration.

Starting with **Server 0.12.0** on both targets (`2026.1.0529.7` and
`2024.1.0508.5`), Briosa reads the connected SpatialAnalyzer version at run time
after establishing that the activated SDK matches the target. During
**Connect**, the readiness probe runs `Make a System String` with `SA Version`
to prove command execution and verify the connected SpatialAnalyzer release.
When the activated SDK matches and the connected-SA reading matches, you can
leave the connected SpatialAnalyzer fields in **Connection setup** empty (and
the activated SDK fallback empty when its version is read at run time), and
**Overview** reaches **Ready for commands** once the remaining readiness checks
pass, including application of any configured interaction mode. If the server cannot read the
activated SDK version and that fallback is left empty, **Connect** returns
`runtime-identity-not-ready` without running the connected-SA probe, even on a
matching installation. Reading the connected version from `SA Version` remains
**Provisional** on both targets until the vendor confirms the text format and
its meaning.

In Control Center 0.12.0 and later, **Connection setup** holds two independent optional
fallbacks (collapsed by default):

- Use the **activated SDK** fallback only if Briosa cannot read the activated
  process version.
- Use the **connected SA** fallback only if the readiness probe succeeds but
  returns version text Briosa cannot recognize.

With the managed server stopped, enter the verified version and a short
non-sensitive evidence reference (each fallback needs both fields or neither),
then save. In Control Center 0.13.1 and later, a fallback version needs four numeric
components, such as `2026.1.0529.7`. Runtime version evidence takes precedence over saved values in both
directions: a saved value cannot override a runtime mismatch, and a saved value
naming another release does not block a runtime match.

On **Servers 0.10.x and 0.11.x**, the server does not read the connected
SpatialAnalyzer version at run time, so it reports ready for Measurement Plan
(MP) commands only after an operator confirms that version. On those earlier
releases, stop the managed server, open **Connection setup**, enter your
verified running SpatialAnalyzer version in **SA version** and a short
non-sensitive note in **SA evidence reference**, save, then start the server,
start the SDK, and connect. Verify which SA instance owns SDK communication when
several are open.

Saved **Connection setup** settings apply only to future servers launched by
that Control Center and are stored privately per package location, so enter
fallback values again after installing a new server version; they do not edit
the installed package or another launcher's server. A server started by a client
library or by hand reads fallback or earlier-server evidence from its own
configuration (see the
[health and discovery guide](https://github.com/spatialanalyzer/briosa/blob/v0.13.0/targets/2026.1.0529.7/docs/operations/health-and-discovery.md#operator-attestation-when-runtime-evidence-is-unavailable)).
Empty field pairs preserve existing server/environment configuration. Recheck
saved evidence after changing SDK registration or the SA application.
References are excluded from worker environments, logs, and support exports.

### Recover From Version Mismatches and Unavailable Identity

- **Activated SDK mismatch verified at run time:** Stop the SDK and run the
  matching SA installation's `SpatialAnalyzerSDK-register-server.bat` with
  administrator rights. This changes COM registration for other SDK clients too;
  Control Center never changes registration automatically. Start a new SDK
  generation afterward. Reconnect cannot change the activated executable or
  supply missing evidence.
- **Connected SA mismatch verified at run time (Server 0.12.0 and later):** Runtime
  evidence cannot be overridden by a saved value. Stop the SDK, make sure the
  matching SpatialAnalyzer release is the first eligible instance to open so it
  owns SDK communication, then start the SDK and connect again. The server can
  stay running.
- **Connected SA identity unavailable while connected (Server 0.12.0 and later):** Check
  the server log for `ConnectedSaVersionUnrecognized` (event `1204`) for the
  current SDK generation. That event confirms the probe succeeded with MP code
  `2` but Briosa could not recognize the version text. If you see it,
  independently verify which SpatialAnalyzer instance owns SDK communication; if
  its release matches the target, stop the server, save the version and evidence
  reference in **Connection setup**, start the server again, start the SDK, and
  connect. If the probe failed or timed out, refresh **Overview** and follow its
  recovery guidance.
- **Operator-attested SDK or connected SA mismatch:** Stop the server and clear
  or correct the fallback at its source. For **Connection setup** or a server
  configuration file, clear or correct both fields there and start the server
  again. For environment variables, clear or correct both variables in the
  launching environment, choose **Exit tray application**, and relaunch Control
  Center from the corrected environment before starting the server again (the
  tray process retains the environment it had when it started). Then start the
  SDK and connect.

## Recover or Stop

- **Connect** attaches a started SDK. **Reconnect** is available when the current
  generation's connection state permits it. It is rejected while an attached
  generation is not ready for commands, and Control Center shows the typed
  diagnostic; stop the SDK and start a new generation after correcting the cause.
- **Recover SDK** replaces a faulted generation without connecting or replaying.
  Correct competing-client or environment problems first.
- **Restart server** waits for confirmed shutdown before starting a replacement.
  Its SDK begins stopped; clients must establish the new runtime generation.
- **Stop server** shuts down the managed host and worker. SpatialAnalyzer stays open.

In Control Center 0.13.1 and later, a lifecycle action stays tied to the server and SDK
generation shown when you chose it. Control Center refreshes status after an
interrupted request. A request that times out leaves completion uncertain, so
review the refreshed status before choosing another action.

Unconfirmed actions are never automatically retried. An earlier unknown command
outcome remains separate from restored availability. Inspect SpatialAnalyzer
before deciding whether to run the command again; see
[Execution Outcomes](../concepts/execution-outcomes.md).

## Read Activity and Export Support Information

**Activity** shows curated metadata from the existing per-instance logs. Search
by operation, diagnostic code, or correlation ID; filter severity, pause updates,
jump to the latest event, and use Ctrl+C to copy selected rows.

The viewer retains at most 2,000 recent events. Logs are best effort: a missing
record cannot establish whether a command ran. See
[Server Logging and Telemetry](logging.md) for file retention settings.

Normal health reports while commands are unavailable are informational readiness
entries. Health-check exceptions remain errors.

**Details & support** includes offline package diagnostics and a ZIP export of
safe version, lifecycle, and recent activity information. Exports exclude endpoint
addresses, local paths, configuration, credentials, raw exceptions, and MP values.
Exporting saves a local file; it does not upload anything.

This page also contains notification preferences and **App theme**: Windows,
Light, or Dark. Preferences live outside the package and survive its removal.

## Run Without a Tray Icon

For unattended or headless launches:

```powershell
.\Briosa.Server.exe --Briosa:Desktop:Mode=Disabled
```

The equivalent environment setting is `Briosa__Desktop__Mode=Disabled`.
Default `Auto` mode requires an interactive Windows session and an installed
companion. Installation and updates remain separate from startup. Close Control
Center and stop its server before repairing or removing an in-use package.

Fake-worker and Windows user interface (UI) and package tests cover the desktop flow. A
[2026-09-15 local licensed check](https://github.com/spatialanalyzer/briosa/blob/v0.13.0/targets/2026.1.0529.7/docs/testing/evidence/control-center-local-2026-09-15.md)
verified connection and read-only commands against SA `2026.1.0529.7`, and local
licensed checks of unsigned packages on
[2026-12-01 (SA `2026.1.0529.7`)](https://github.com/spatialanalyzer/briosa/blob/v0.13.0/targets/2026.1.0529.7/docs/testing/evidence/connected-sa-version-packaged-match-2026-12-01.md)
and
[2026-12-02 (SA `2024.1.0508.5`)](https://github.com/spatialanalyzer/briosa/blob/v0.13.0/targets/2024.1.0508.5/docs/testing/evidence/connected-sa-version-packaged-match-2026-12-02.md)
verified both the activated SDK and connected SA versions at run time and
reached **Ready for commands** with both **Connection setup** groups empty. The
readiness probe stays **Provisional** on both targets until the vendor confirms
the version text it reads. None of these checks establishes live fault-recovery
behavior or compatibility with other releases.
