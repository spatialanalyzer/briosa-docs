---
title: Installation Selection and Discovery
description: Client 0.7.0 server selectors, inert discovery, selection reports, and startup failures for SA 2024.1.0508.5.
---

# Installation Selection and Discovery

[SA 2026.1.0529.7](/api/python/installation-selection) · [SA 2024.1.0508.5](/api/python/sa-2024.1.0508.5/installation-selection)

These APIs are documented for client **0.7.0**. Import them from the same exact-target package as the client. Discovery reads local installation evidence without launching the server, SDK, or SpatialAnalyzer. It does not prove runtime readiness.

## Discovery and Resolution

```python
from pathlib import Path
from typing import Literal
Scope = Literal["machine", "user", "portable"]

def discover_installations(selection: BriosaServerSelection | None = None) -> BriosaDiscoveryReport: ...
def resolve_installation(selection: BriosaServerSelection | None = None) -> BriosaInstallation: ...
```

Discovery returns structurally valid installations, diagnostics for rejected or inaccessible locations, the selected compatible installation if one exists, and a selection failure code otherwise. A discovered installation is not necessarily eligible. Resolve returns the selected installation or raises `BriosaStartupError` with the selection code. Invalid selector values raise `ValueError`.

## Selection Model

Set `server_selection` on `BriosaStartOptions`; its default is `BriosaServerSelection()`. Executable path and installation ID are mutually exclusive. Paths, including package-store search roots and an explicit SA executable, must be absolute local paths, not UNC paths. Version constraints must be valid semantic versions; minimum is inclusive and maximum is exclusive. Exclusions remove individual versions. Scope lists must be nonempty and contain only machine, user, or portable.

Without constraints the client considers all three scopes, excludes prereleases, and chooses the highest compatible stable release. Exclusion and search-root lists default to empty. Prerelease and legacy environment override flags default to false. An invalid explicit selection fails without fallback. Search roots identify package stores containing the committed products layout, not arbitrary executable directories. Elevated automatic selection only admits protected machine installations.

Client 0.7.0 requires Server 0.14.0 with compatibility 4.1 or a later revision
of 4 for its exact SA target. Before launch, the client checks that the
installation matches the target and declares support for this client. It
checks the running server again during discovery. An explicit version,
installation ID or executable path must pass the same checks. Server
`0.14.0-dev.2`, which declares 4.0, and Servers 0.13.1 and earlier fail
selection with `server-installation-incompatible`.

| Client | Compatible Servers |
| --- | --- |
| 0.7.0 | 0.14.0 |
| 0.6.0 | 0.14.0 and `0.14.0-dev.2` |
| 0.5.0 through 0.5.3 | 0.10.0, 0.10.1, 0.10.2, 0.11.0, 0.12.0, 0.13.0 and 0.13.1 |
| 0.4.0 | 0.9.x |

Client 0.6.0 accepts revision 0 or later of compatibility major 4.
Its `CollectionObjectName` inputs cannot name an event, a TCP fixture or another item-only type.

The servers install side by side, so applications on different client versions
can share a machine. A patch update to the server keeps the same clients
working. A minor update may require a client upgrade. A version number alone
does not make an installation eligible.

On a fresh start, automatic selection removes incompatible installations and
then chooses the newest stable release that remains. If Servers 0.13.1 and
0.14.0 are both installed, Client 0.7.0 selects 0.14.0. Prerelease servers
such as `0.14.0-dev.4` need `allow_prerelease=True`, even when you pin the
version or path. Generated artifacts use the protocol checkpoint
`0.14.0-dev.4`. Runtime selection uses the installation's compatibility
declaration.
A local `0.14.0-dev.3` checkpoint declares 4.1 with only the TCP fixture
changes. A revision check cannot detect that, so use
`0.14.0-dev.4` or a later build of the final sources.

An `executable_path` pin always has `portable` scope, including a path
inside a package store. Include `"portable"` in `allowed_scopes` to allow it.
A path pin bypasses the protection check that elevated automatic discovery
applies to machine installations. To keep a store installation's own scope
and that check, pin it with `installation_id`.

`BRIOSA_SERVER_PATH` is ignored unless the legacy override flag is enabled and no direct selector is supplied. Prefer per-application selection. The chosen installation stays fixed for the session and recovery. Startup checks the live server identity against the selected evidence before SDK or SA activity; server-client compatibility never bypasses exact-target checks, policy, ownership, or readiness.

### `BriosaServerSelection`

```python
@dataclass(frozen=True, slots=True)
class BriosaServerSelection:
    executable_path: Path | None = None
    installation_id: str | None = None
    version: str | None = None
    minimum_version: str | None = None
    maximum_version_exclusive: str | None = None
    excluded_versions: tuple[str, ...] = ()
    search_roots: tuple[Path, ...] = ()
    allowed_scopes: tuple[Scope, ...] = ("machine", "user", "portable")
    allow_prerelease: bool = False
    use_legacy_environment_override: bool = False
    spatial_analyzer_executable_path: Path | None = None
```

### `BriosaInstallation`

```python
@dataclass(frozen=True, slots=True)
class BriosaInstallation:
    installation_id: str
    executable_path: Path
    version: str
    source_revision: str
    spatial_analyzer_target: str
    runtime_identifier: str
    contract_major: int
    contract_revision: int
    manifest_sha256: str
    scope: Scope
```

### `BriosaDiscoveryDiagnostic`

```python
@dataclass(frozen=True, slots=True)
class BriosaDiscoveryDiagnostic:
    path: str
    code: str
```

### `BriosaDiscoveryReport`

```python
@dataclass(frozen=True, slots=True)
class BriosaDiscoveryReport:
    installations: tuple[BriosaInstallation, ...]
    diagnostics: tuple[BriosaDiscoveryDiagnostic, ...]
    selected: BriosaInstallation | None
    diagnostic_code: str | None
```

## Startup Failures

`resolve_installation()` and `start()` raise `BriosaStartupError` with the
selection code when no installation is selected. `discover_installations()`
returns the same code as `diagnostic_code`.

| Situation | Diagnostic Code |
| --- | --- |
| The `executable_path` pin points to an installation with a missing required file or invalid metadata | `server-installation-invalid` |
| The `executable_path` pin names a valid installation and `allowed_scopes` excludes `portable` | `server-installation-incompatible` |
| No installation matches the `installation_id` pin and discovery found other installations | `server-installation-incompatible` |
| Discovery found no installation and no errors | `server-distribution-not-found` |
| The protection check alone excluded every installation in elevated discovery | `server-installation-unprotected` |

The client reads an `executable_path` pin before it applies
`allowed_scopes`, so a missing executable reports
`server-installation-invalid` whatever the scopes are. When the pin is valid
and `allowed_scopes` excludes `portable`, the client adds guidance to the
error message. The message says that a path pin requires `portable` and
suggests `installation_id` for a store installation. It contains no path,
and `diagnostic_code` stays `server-installation-incompatible`. A stale
`installation_id` pin gets no such guidance.

Excluding a scope during automatic installation discovery adds no diagnostic
by itself. An invalid registration can still produce a diagnostic.

Elevated automatic discovery considers machine installations only. Each
otherwise valid installation that fails the protection check gets a
`server-installation-unprotected` diagnostic in the report. Client 0.5.2
dropped these installations without a diagnostic and reported
`server-distribution-not-found` when none remained. If discovery finds no
candidates and detects a missing required file or invalid server metadata,
the selection code is `server-installation-invalid`.

Discovery checks that the executable exists. A damaged executable can pass
this check. If Windows refuses to launch it, `start()` reports
`server-process-start-failed`.

During a package store scan, the client recognizes the Briosa Installer's
own product by its receipt and skips it. If that is all it finds, discovery
reports `server-distribution-not-found`. Client 0.5.2 reported
`server-installation-invalid` for that store. A server
product whose executable is missing is still invalid.

If the installation differs when the client checks it again before launch,
`BriosaStartupError` reports `server-installation-changed`.

### Early Server Exits

The installation search launches nothing. The checks in this section begin
after `start()` launches the selected server. The client then calls
`GetServerInfo` and `ListCapabilities` and watches the server process until
it accepts both replies. If the client detects an exit before accepting both
replies, it raises `BriosaStartupError` with the following diagnostic.

| Server Exit Code | Diagnostic Code |
| --- | --- |
| 2 | `server-configuration-invalid` |
| 3 | `server-endpoint-bind-failed` |
| Any other, or unavailable | `server-process-exited` |

Clients 0.5.0 through 0.5.2 report `server-process-exited` for every early
exit they detect, including Server 0.13.1 exit codes 2 and 3. If you upgrade
from one of them and your code handles `server-process-exited`, handle the two
new codes as well.

Server 0.13.1 exits with code 2 for invalid configuration and with code 3
when it cannot bind its endpoint. Servers 0.10.0 through 0.13.0 use code 2
only for invalid logging or telemetry settings and never use code 3. A busy
port can therefore produce `server-process-exited` with those servers. Server
0.14.0 uses the same codes as Server 0.13.1. A
[logging override](./start.md#server-logging) that conflicts with the
server's own limits is one cause of code 2.

The early exit diagnostic carries no setting, path, port or
server output. Check the server's standard error if you captured it. Some
configuration failures appear there only. Check the server logs if startup
reached logging. See
[Startup Refusals](/docs/deployment/windows#startup-refusals).

The client checks the process again before accepting the replies. If it
observes an exit then, it reports the exit even if a listener answered.
If nothing answers and the launched server keeps running, `start()` reports
`startup-timeout` when the startup budget expires. Client 0.5.2 checked for
an exit only between attempts and could report `startup-timeout` after its
server had exited.

The exit-code mapping ends when the client accepts both replies. A later
failure is reported by the call that was in progress. For example, a
transport failure while the SDK starts can raise `BriosaTransportError`.

## Inspect a Selection Without Starting SA

```python
from briosa import BriosaServerSelection, discover_installations

report = discover_installations(BriosaServerSelection(minimum_version="0.14.0"))
for diagnostic in report.diagnostics:
    print(diagnostic.code)
if report.selected is not None:
    print(report.selected.version)
else:
    print(report.diagnostic_code)
```

Diagnostic paths are explicitly requested local data. Avoid publishing them in logs or support reports. See [Installation Selection](/docs/deployment/installation-selection) and [Diagnostics](/docs/deployment/diagnostics) for deployment guidance.

[Released Source](https://github.com/spatialanalyzer/briosa-py/blob/v0.7.0/targets/2024.1.0508.5/src/briosa/installation_models.py)
