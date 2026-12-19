---
title: Select Compatible Side-by-Side Installations
description: Discover exact-target Briosa installations and choose a compatible server separately for each application.
---

# Select Compatible Side-by-Side Installations

Clients 0.2.0 and later separate the protocol artifact used to build a
client from the Briosa server distribution it can run. One workstation can keep
SpatialAnalyzer (SA) 2024.1.0508.5 and SA 2026.1.0529.7 products, including several Briosa versions
for either target. Each application makes its own selection.

:::note[Match the Server and Client]

Choose one row for your exact SpatialAnalyzer release, `2024.1.0508.5` or
`2026.1.0529.7`. Install the server and the package for your language.

| Server | Compatibility | .NET | Python | JavaScript/TypeScript |
| --- | --- | --- | --- | --- |
| [0.14.0](/docs/releases#server-0140) | 4.1 | 0.8.0 | 0.7.0 | 0.8.0 |
| [0.14.0](/docs/releases#server-0140) | 4.1 | 0.7.0 | 0.6.0 | 0.7.0 |
| [0.13.1](/docs/releases#server-0131) | 3.3 | 0.6.0 | 0.5.3 | 0.6.0 |

Use the first row for a new application. Its clients send
[item references](/docs/releases#use-item-references) for 95 inputs and
require compatibility 4.1 or a later 4.x revision. The clients in the second
row send object references and accept 4.0 or a later 4.x revision.

The clients check the target and compatibility before launch. A path or
version pin cannot make a client work with a server outside its row.
Use the [CLI and MCP server](/docs/deployment/cli-and-mcp) or the gRPC
protocol artifact from the same server release.

See [Install the Exact-Target Client](/docs/getting-started/run-the-server#install-the-exact-target-client)
for commands. Applications on client 0.4.0 need Server 0.9.x
until they [migrate](/docs/server-0-10-and-client-0-5-migration).

:::

## Which Versions Must Match?

| Coordinate | Required Relationship |
| --- | --- |
| Client package SA target | Exactly matches the selected server product |
| Activated software development kit (SDK) and connected SA | Each exactly matches the server target before execution |
| Declared client compatibility | Same contract major and at least the minimum revision required by the client |
| Server package version | Meets the application's optional version constraints |
| Generation artifact | Remains pinned for reproducible client builds |
| Running server provenance | Matches the selected installation's manifest |

Server-client compatibility covers lifecycle, errors, execution outcomes,
presence, capabilities, admission, and ownership. A matching protobuf package
or version number alone is insufficient. Server **0.14.0** declares
compatibility **4.1**.

- .NET and JavaScript/TypeScript **0.8.0** and Python **0.7.0** require
  **4.1** or a later 4.x revision and send
  [item references](/docs/releases#use-item-references). They reject a
  development build that declares 4.0, such as `0.14.0-dev.2`.
- .NET and JavaScript/TypeScript **0.7.0** and Python **0.6.0** require
  **4.0** or a later 4.x revision and send object references.

All of these clients reject **0.13.1** even if you pin its path.

All published **0.5.x** clients and .NET and JavaScript/TypeScript **0.6.0**
work with Servers **0.10.0** through **0.13.1**. They reject Server 0.14.0.
Client **0.4.0** works with Server **0.9.x** (0.9.0 through 0.9.2).
Check the [release notes](/docs/releases) before upgrading either package.


Servers **0.7.0** and **0.8.0** work with clients **0.2.0** and **0.3.0**, and
Server **0.6.0** works only with client **0.1.0**. Client 0.1.1 pins the exact
Server 0.6.1 build; clients 0.2.0 and 0.3.0 also accept that reviewed build as
an exception. Other servers without
compatibility metadata are rejected. Direct gRPC from the published protocol
artifact is also supported.

## Automatic Selection

Explicit startup reads the 64-bit Briosa Registry index and committed package
stores. Registry entries point to installations; receipts, manifests, and
integrity checks substantiate those hints. Canonical stores remain discoverable
when older installers have not registered them. Custom stores can be registered
with the installer or supplied as explicit search roots.

The client filters by exact target, Windows x64 product, compatibility, scope,
and application constraints, then chooses the highest eligible stable release.
Prereleases require opt-in. Identical copies prefer machine scope, then user
scope, then portable scope and a stable normalized-path order. Conflicting
provenance at the same release precedence is an ambiguity error.

An elevated client automatically considers only protected machine installations.
Discovery is offline and does not launch a server, activate COM, or contact SA.
Constructing a client also has no startup side effects.

## Select Per Application

For a .NET application referencing `Briosa.2026.1.0529.7`:

```csharp
using Briosa;

var selection = new BriosaServerSelection
{
    Version = "0.14.0",
    SearchRoots = [@"D:\Briosa Packages"],
};
var report = BriosaInstallations.Discover(selection);

await using var client = new BriosaClient();
await client.StartAsync(new BriosaStartOptions
{
    ServerSelection = selection,
    LaunchSpatialAnalyzer = false,
});
```

For Node.js with the exact-target package installed under the `briosa` alias:

```typescript
import { createBriosaClient, discoverInstallations } from 'briosa';

const serverSelection = { version: '0.14.0' };
const report = await discoverInstallations(serverSelection);
const client = createBriosaClient();
try {
  await client.start({ serverSelection, launchSpatialAnalyzer: false });
  // Use required capabilities only after readiness succeeds.
} finally {
  await client.stop();
}
```

For Python in an environment containing one exact-target distribution:

```python
import asyncio

from briosa import BriosaClient, BriosaServerSelection, BriosaStartOptions


async def main():
    selection = BriosaServerSelection(version="0.14.0")
    client = BriosaClient()
    try:
        await client.start(BriosaStartOptions(
            server_selection=selection,
            launch_spatial_analyzer=False,
        ))
        # Use required capabilities only after readiness succeeds.
    finally:
        await client.aclose()


asyncio.run(main())
```

Pass custom startup options to `start()` rather than entering `async with`,
which starts the client with default options.

These examples attach to an already-running eligible SA application. A separate
application targeting SA 2024 uses its SA 2024 package and its own selector.
Python environments and Node applications should each contain one target's
client. No global "active Briosa" setting is needed.

Selectors also support an installation ID or absolute executable path,
inclusive minimum/exclusive maximum versions, exclusions, permitted scopes, and
prerelease opt-in. An ID and executable path are mutually exclusive. Invalid
explicit choices fail; the client does not silently choose another installation.

In .NET 0.5.2 and later and JavaScript/TypeScript 0.5.3 and later, include
the portable scope when specifying an executable path. Check the discovery report for exclusions
and for [installation protection errors](./diagnostics).

In Python, an `executable_path` pin always has the `portable` scope, even for
a file inside a package store, so include `"portable"` in `allowed_scopes`.
The client checks the executable first. A pin whose executable is missing
fails with `server-installation-invalid`. A valid pin that `allowed_scopes`
excludes fails with `server-installation-incompatible`. Python 0.5.3 and
later explain the scope requirement and suggest `installation_id` for a store
installation. A path pin bypasses the protection check. An `installation_id`
pin keeps its store scope and, for an elevated client, that check. Python
0.5.3 and later also list each unprotected machine installation in the discovery
report and skip the Briosa Installer's own product in a package store.

The selection stays fixed throughout the session, including recovery. Suppose
you install both Server 0.13.1 and 0.14.0 for the same SA target. On a fresh
start with automatic selection, Python 0.5.3 chooses 0.13.1 and Python 0.6.0
and 0.7.0 choose 0.14.0. A Python 0.5.3 application pinned to `0.12.0` keeps using
that installation. Change the pin when you upgrade the client.

### Select an Extracted ZIP

Automatic selection ignores a ZIP that you extract to a folder such as
`C:\Briosa`. A version pin alone does not make that folder eligible. A search
root works only for a folder that uses the Installer package store layout.
Set these options in each application that starts the extracted server.

| Setting | .NET | Python | JavaScript/TypeScript |
| --- | --- | --- | --- |
| Absolute path of the extracted `Briosa.Server.exe` | `ExecutablePath` | `executable_path` | `executablePath` |
| Include `portable` if you restrict scopes | `AllowedScopes` | `allowed_scopes` | `allowedScopes` |
| Leave the installation ID unset | `InstallationId` | `installation_id` | `installationId` |
| Match the extracted server if you pin a version | `Version` | `version` | `version` |

Choose the folder for your exact SA release.

- SA 2024 uses `C:\Briosa\briosa-0.14.0-sa-2024.1.0508.5-win-x64\Briosa.Server.exe`
- SA 2026 uses `C:\Briosa\briosa-0.14.0-sa-2026.1.0529.7-win-x64\Briosa.Server.exe`

The server starts the `Briosa.Worker.exe` beside it by default. Remove an
older `Briosa:Worker:ExecutablePath` setting or
`Briosa__Worker__ExecutablePath` environment variable, or point it at the
worker in the same folder.

A client starts the selected server on its own loopback port. If you start a
server yourself, it listens on `127.0.0.1:50051` by default. Give each server
that runs at the same time its own `Briosa:Endpoint:Port`. Pass that address
to the matching CLI with `--endpoint`.

## Find the SpatialAnalyzer Application

The server resolves an exact-target installed SA executable from Windows
installation evidence and its file version. Multiple copies of the same exact
release require an explicit application path. Clients can pass that path as
per-process startup configuration; it is not an arbitrary executable-launch RPC.

Installed application evidence, activated SDK identity, and connected SA
identity are independent. Briosa does not run `/Regserver`, switch the registered
SDK, or close another SA window. See
[Several SpatialAnalyzer Releases](/docs/concepts/exact-targets#using-several-spatialanalyzer-releases-on-one-machine)
for SDK registration and execution ownership.

Side-by-side installation does not guarantee concurrent Measurement Plan (MP) execution across SA
instances. Exact runtime identities and the bounded readiness probe remain
mandatory.

## Migrate Existing Scripts

Existing packages retain their original runtime requirements:

| Client Version | Server Selection |
| --- | --- |
| 0.1.0 | Its exact pinned Server 0.6.0 build for the package's SA target (rejects Server 0.6.1) |
| 0.1.1 | Its exact pinned Server 0.6.1 build for the package's SA target |
| 0.2.0 | Servers 0.7.0 and 0.8.0, plus the reviewed Server 0.6.1 exception |
| 0.3.0 | Servers 0.7.0 and 0.8.0 (plus the reviewed Server 0.6.1 exception); [MP argument name migration](/docs/mp-argument-name-migration) |
| 0.4.0 | Servers 0.9.0 through 0.9.2 (`0.9.x`); [runtime redesign migration](/docs/runtime-redesign-migration) |
| 0.5.0 | Servers 0.10.0 through 0.13.1. See [Server 0.10 and Client 0.5 migration](/docs/server-0-10-and-client-0-5-migration) |
| 0.5.1 | Servers 0.10.0 through 0.13.1. Adds the Server 0.10.1 discovery and policy-denial details |
| 0.5.2 (.NET and Python) | Servers 0.10.0 through 0.13.1. Check [which inputs the server requires](/docs/releases#optional-inputs) before omitting a list. |
| 0.5.2 (JavaScript/TypeScript) | Servers 0.10.0 through 0.13.1. Same API as 0.5.1. |
| 0.5.3 (JavaScript/TypeScript) | Servers 0.10.0 through 0.13.1. The startup timeout now includes discovery on Windows. |
| 0.5.3 (Python) | Servers 0.10.0 through 0.13.1. Same operations and inputs as 0.5.2, with more specific [startup and discovery diagnostics](/docs/releases#python-startup-and-discovery-diagnostics). |
| 0.6.0 (.NET) | Servers 0.10.0 through 0.13.1. Has breaking changes for applications built with 0.5.2. See [Release Status](/docs/releases) before upgrading. |
| 0.6.0 (JavaScript/TypeScript) | Servers 0.10.0 through 0.13.1. Supports Node.js 20.19 or later in 20.x, 22.13 or later in 22.x, 23.5 or later in 23.x, and 24.x through 26.x. Check [which inputs the server requires](/docs/releases#optional-inputs) before omitting a list. |
| 0.6.0 (Python) | Server 0.14.0. Requires compatibility 4.0 or a later 4.x revision. Uses object references for the 95 inputs. |
| 0.7.0 (.NET and JavaScript/TypeScript) | Server 0.14.0. Requires compatibility 4.0 or a later 4.x revision. Uses object references for the 95 inputs. |
| 0.7.0 (Python) | Server 0.14.0. Requires compatibility 4.1 or a later 4.x revision. Sends [item references](/docs/releases#use-item-references). |
| 0.8.0 (.NET and JavaScript/TypeScript) | Server 0.14.0. Requires compatibility 4.1 or a later 4.x revision. Sends [item references](/docs/releases#use-item-references). |

Installing a new server does not broaden an old client's compatibility. Keep
the old distribution installed until applications using it have migrated.

Replace ambient `BRIOSA_SERVER_PATH` with a per-start selection option. The new
client line ignores that variable by default. A temporary explicit
`UseLegacyEnvironmentOverride` / `useLegacyEnvironmentOverride` /
`use_legacy_environment_override` option enables it; direct selectors take
precedence.

Keep each extracted portable distribution complete, including its manifest and
worker. [Select it by its absolute server path](#select-an-extracted-zip). Use
the installer's registration rescan or an explicit search root for committed
custom stores rather than setting a shared environment variable.

Keep old distributions while older applications depend on them. Rollback means
selecting a previous compatible installation for that application, or restoring
its previous client package. It never replaces a running session's distribution.
Follow [Roll Back Without Replaying Work](/docs/releases#roll-back-without-replaying-work)
to return to Server 0.13.1 or to an earlier client.

## Diagnose Selection Without Starting SA

The discovery report exposes validated installations, the selected descriptor,
and rejection codes. Distinguish:

- Nothing installed in the requested locations.
- Installations were found, but none matched the exact SA target, declared support for this client, and satisfied the application's selection constraints.
- Conflicting installations with ambiguous provenance.
- Damaged or stale metadata.
- A launched server whose live identity differs from the selected manifest.

Detailed paths are available in explicitly requested discovery reports. Ordinary
operational logs continue to avoid sensitive paths and arguments. Verify
capabilities after server identity admission: generating a method does not prove
it is enabled in the current worker generation.

## Compatibility Evidence

The [authoritative matrix](https://github.com/spatialanalyzer/briosa/blob/main/compatibility/matrix.json)
distinguishes tested package pairs from declared compatibility. Packaged clients
run against packaged servers with fake SDK workers; licensed SA observations
are recorded separately. A future release is never described as already tested.

Server releases after the initial bootstrap must pass the
[retained published-client gate](https://github.com/spatialanalyzer/briosa/blob/main/compatibility/README.md).
Discovery and lifecycle behavior are defined by the
[shared contract](https://github.com/spatialanalyzer/briosa/blob/main/docs/architecture/installation-selection-and-compatibility.md).

## API References and Inert Diagnostics

The [.NET](/api/dotnet/sa-2026.1.0529.7/installation-selection), [Python](/api/python/sa-2026.1.0529.7/installation-selection), and [JavaScript/TypeScript](/api/javascript/sa-2026.1.0529.7/installation-selection) references document every selector field, discovery report, and resolve API, with examples that inspect a selection without starting SA. Their SA 2024 counterparts are available in the target section of each reference. Discovery separates rejected candidate diagnostics from the overall selection failure; a structurally valid installation is not necessarily compatible.
