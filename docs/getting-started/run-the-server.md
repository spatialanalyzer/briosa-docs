---
title: Start Briosa and Prepare SpatialAnalyzer
description: Use the default client startup or manage the local Briosa, SDK, and SpatialAnalyzer lifecycles explicitly through gRPC.
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Start Briosa and Prepare SpatialAnalyzer

The first-party clients prepare a complete working session by default. One
startup call launches Briosa, starts its software development kit (SDK),
launches a fresh SpatialAnalyzer (SA) application, connects the two, and waits
until Measurement Plan (MP) commands are ready.

The Briosa server, SDK, and SpatialAnalyzer application still have independent
lifecycles. Direct gRPC users can start and control each resource separately,
and client applications can diagnose or recover the SDK without restarting SA.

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

See [Install the Exact-Target Client](#install-the-exact-target-client)
for commands and [installation selection](/docs/deployment/installation-selection)
for side-by-side installations. Applications on client 0.4.0 need Server 0.9.x
until they [migrate](/docs/server-0-10-and-client-0-5-migration).

:::

## Before You Start

- Follow [Install Briosa](/install) for installer availability and server-package
  management, or use an approved standalone server distribution
- Install and license the supported SpatialAnalyzer release on a Windows x64
  workstation
- Close competing SDK clients and SpatialAnalyzer instances
- Confirm version evidence only when required by your server release:
  - **Servers 0.12.0 through 0.14.0 (SA `2026.1.0529.7` and `2024.1.0508.5`):** On
    both targets, Servers 0.12.0 through 0.14.0 read the connected SpatialAnalyzer
    version at run time (using
    `Make a System String` with `SA Version`, which remains **Provisional**
    until the vendor confirms the text format and its meaning) after
    establishing that the activated SDK matches the target. If the reading
    matches, you can leave the connected SpatialAnalyzer fields in Control
    Center **Connection setup** empty (and the activated SDK fallback empty when
    its version is read at run time). If the server cannot read the activated
    SDK version and that fallback is left empty, Connect returns
    `runtime-identity-not-ready` even on a matching installation. Runtime
    evidence takes precedence over any saved value. If the server reads a
    different release it refuses Connect even when a matching value was saved.
    If it cannot recognize the version text, it requires an independently
    verified matching version and an evidence reference.
  - **Servers 0.10.x and 0.11.x:** Those earlier servers do not read the
    connected SpatialAnalyzer version at run time, so a clean station does not
    reach MP readiness until an operator supplies the verified version and a
    non-sensitive evidence reference (and the activated SDK pair too if its
    runtime version cannot be observed). When starting the server through
    Control Center, stop the server, open **Connection setup**, enter
    **SA version** and **SA evidence reference**, and save (those private
    settings apply per package location and only to servers Control Center
    launches); a server started by a client library or by hand needs the same
    evidence in its own configuration.
  See
  [Control Center version evidence](../deployment/control-center#set-up-version-evidence)
  and the
  [server identity configuration guide](https://github.com/spatialanalyzer/briosa/blob/v0.14.0/targets/2026.1.0529.7/docs/operations/health-and-discovery.md#operator-attestation-when-runtime-evidence-is-unavailable).
- Install the Briosa client package for your programming language

SpatialAnalyzer remains separate software. Briosa does not install it, include
a license, or replace its user interface.

## Install the Exact-Target Client

Each first-party client distribution identifies the exact SpatialAnalyzer
release it supports. The package version remains an independent Briosa client
version; it is not the SpatialAnalyzer version.

The commands below install clients for **Server 0.14.0**. Keep each SA
target in its own application environment. Check the version at the end of
the command and change it to match your server and references.

| Server | References Your Application Sends | .NET | Python | JavaScript/TypeScript |
| --- | --- | --- | --- | --- |
| 0.14.0 | Item | `--version 0.8.0` | `==0.7.0` | `@0.8.0` |
| 0.14.0 | Object | `--version 0.7.0` | `==0.6.0` | `@0.7.0` |
| 0.13.1 | Object | `--version 0.6.0` | `==0.5.3` | `@0.6.0` |

Choose item references for a new application. They change 95 inputs on 90
methods to `CollectionItemName`, and TCP fixture construction returns one.
Review [Use Item References](/docs/releases#use-item-references) before you
move an existing application. Keep the servers in separate directories.
Check the selected installation before changing an application.

With Server 0.14.0 or the matching versions for 0.13.1, all three
clients can omit unused lists for **Set Relationship Associated Data** on
both targets and the bounding points for **Extract Geometry From Point
Clouds** on SA 2026. That operation exists in the SA 2026 packages only.
Supply at least one relationship list. Server 0.13.0 and earlier compatible
servers still require all four lists and the bounding points. You can also
omit the report template in all three clients. JavaScript/TypeScript 0.5.x
requires the template, all four lists and, on SA 2026, the bounding points.
See [Optional Inputs](/docs/releases#optional-inputs).

<Tabs groupId="briosa-client-language" queryString="client-language">
  <TabItem value="dotnet" label=".NET (C#)" default>

```powershell
dotnet add package Briosa.2026.1.0529.7 --version 0.8.0
```

For SA 2024, use `dotnet add package Briosa.2024.1.0508.5 --version 0.8.0`.

The package targets .NET 10 on Windows x64. The assembly has the same
exact-target identity, while C# source continues to use the stable `Briosa`
namespace.

Rebuild with 0.8.0. Change the [95 affected inputs](/docs/releases#use-item-references)
to `CollectionItemName`. Supply `CollectionMachineId.MachineId` even when its
value is zero, including in serialized input. Supply every coordinate and
set `WorldTransform.ScaleFactor` to `1.0` for unit scale.

If upgrading from 0.5.2, also account for the changes in Client 0.6.0.
It changes the signatures of `CreatePictureCalloutAsync` and
`LrApdisActivateMcmCalibrationAsync`, the defaults of five optional arguments
and how a `Vector` is built. Rebuild every application and library that calls
either method. A binary compiled against 0.5.2 can throw
`MissingMethodException` when it runs with Client 0.6.0. After you rebuild,
omitting one of the five arguments leaves its field out of the request, so
pass the earlier value explicitly to keep sending it. A `Vector` needs `X`,
`Y` and `Z`. Review
[Client and Installer Updates](/docs/releases#client-and-installer-updates)
before you upgrade. To stay on Client 0.5.2, keep `--version 0.5.2` and
a compatible older server such as 0.13.1.

  </TabItem>
  <TabItem value="python" label="Python">

```powershell
python -m pip install briosa-2026-1-0529-7==0.7.0
```

For SA 2024, use `python -m pip install briosa-2024-1-0508-5==0.7.0`.

The distribution is target-specific, while Python source continues to use
`import briosa`. Use separate virtual environments for different SA targets.

Python 0.7.0 keeps the [eight enum corrections](/docs/releases#python-enum-corrections)
from 0.5.2. Versions 0.5.0 and 0.5.1 could send those choices incorrectly.
Review earlier results before deciding whether to repeat an
affected operation. Version 0.5.3 also reports
[startup and discovery failures](/docs/releases#python-startup-and-discovery-diagnostics)
in more detail. Change the [95 affected inputs](/docs/releases#use-item-references)
to `CollectionItemName`. From 0.6.0, check list annotations and supply each required
member of a nested value, including zero coordinates and false flags.

  </TabItem>
  <TabItem value="typescript" label="JavaScript / TypeScript">

```powershell
npm install --save-exact briosa@npm:@spatialanalyzer/briosa-2026.1.0529.7@0.8.0
```

For SA 2024, use
`npm install --save-exact briosa@npm:@spatialanalyzer/briosa-2024.1.0508.5@0.8.0`.

The `--save-exact` option records the exact release in `package.json`. The
npm alias installs the target package under the name `briosa`, so application
code imports from `'briosa'`.

Client 0.8.0 supports Node.js 20.19 or later in 20.x, 22.13 or later in 22.x,
23.5 or later in 23.x, and 24.x through 26.x. Its `engines.node` range is
`^20.19.0 || ^22.13.0 || >=23.5.0 <27`. On a Node.js version outside that
range, `npm install` prints an `EBADENGINE` warning. With npm's
`engine-strict` setting turned on, the install stops with an `EBADENGINE`
error. To keep Client 0.5.3 on Node.js 20.19.0 or later, use `@0.5.3` at
the end of the command and a matching server such as 0.13.1. Client 0.8.0
throws a local `TypeError` if a required machine reference member is missing
or one of the [95 affected inputs](/docs/releases#use-item-references) still uses object fields.

ES modules import from `'briosa'` as they did with Client 0.5.x. CommonJS
modules can load the client with `require('briosa')` or with
`await import('briosa')` inside an async function. All three forms load the
same ES module build. In a CommonJS TypeScript file, TypeScript 6.0.3 accepts
`import briosa = require('briosa');` with `module` set to `NodeNext` or
`CommonJS`. With TypeScript 5.6.3 and `NodeNext`, keep
`await import('briosa')`. With `@bufbuild/protobuf` 2.13.0, upgrade to
TypeScript 6.0.3 or set `skipLibCheck` to `true` on 5.6.3. See
[JavaScript Module Loading](/docs/releases#javascript-module-loading).

Version 0.8.0 keeps the larger HTTP/2 receive window introduced in 0.5.2.
A call can [still receive no reply after a large response](/docs/releases#known-issue-a-javascript-call-can-occasionally-receive-no-reply).

  </TabItem>
</Tabs>

## Start from a First-Party Client

<Tabs groupId="briosa-client-language" queryString="client-language">
  <TabItem value="dotnet" label=".NET (C#)" default>

```csharp
using Briosa;

await using var briosa = new BriosaClient();
await briosa.StartAsync();
```

  </TabItem>
  <TabItem value="python" label="Python">

```python
import asyncio

from briosa import BriosaClient


async def main():
    briosa = BriosaClient()
    try:
        await briosa.start()
        # Call Briosa methods here.
    finally:
        await briosa.aclose()


asyncio.run(main())
```

Python client methods are coroutines, so call them inside an `async` function
and run that function with `asyncio.run()`. `aclose()` cleans up the client's
local Briosa resources when the program ends; SpatialAnalyzer stays open.

  </TabItem>
  <TabItem value="typescript" label="JavaScript / TypeScript">

```ts
import { createBriosaClient } from 'briosa';

const briosa = createBriosaClient();
await briosa.start();
```

  </TabItem>
</Tabs>

The parameterless startup call performs the default sequence:

<Steps>

1. Select and launch the exact-target Briosa server on an owned loopback
   endpoint.
2. Start a new disconnected SA SDK instance.
3. Launch a fresh exact-target SpatialAnalyzer application.
4. Connect the SDK to local SpatialAnalyzer.
5. Verify exact runtime identity and MP execution readiness.

</Steps>

The call returns only when supported MP commands are ready. Startup options can
disable individual phases. For example, attach to an eligible SpatialAnalyzer
application that is already running instead of launching another one:

<Tabs groupId="briosa-client-language" queryString="client-language">
  <TabItem value="dotnet" label=".NET (C#)" default>

```csharp
await briosa.StartAsync(new BriosaStartOptions
{
    LaunchSpatialAnalyzer = false,
});
```

  </TabItem>
  <TabItem value="python" label="Python">

```python
import asyncio

from briosa import BriosaClient, BriosaStartOptions


async def main():
    briosa = BriosaClient()
    try:
        await briosa.start(
            BriosaStartOptions(launch_spatial_analyzer=False),
        )
        # Call Briosa methods here.
    finally:
        await briosa.aclose()


asyncio.run(main())
```

  </TabItem>
  <TabItem value="typescript" label="JavaScript / TypeScript">

```ts
await briosa.start({
  launchSpatialAnalyzer: false,
});
```

  </TabItem>
</Tabs>

Each language also exposes controlled application launch options for an initial
local job file, an instrument quick-start for a new job, and minimized startup.
The client API reference documents the complete option shapes and validation
rules.

## Start the Server Manually

Starting the executable directly has intentionally different behavior:

```powershell
./Briosa.Server.exe
```

The process starts only its local gRPC control plane. It does not start the SA
SDK, launch SpatialAnalyzer, or call `ConnectEx`.

A direct gRPC application uses this explicit sequence:

<Steps>

1. Call [`StartSpatialAnalyzerSdk`](/api/grpc/sa-2026.1.0529.7/start-spatial-analyzer-sdk). The
   new SDK is running but disconnected.
2. Optionally call [`LaunchSpatialAnalyzer`](/api/grpc/sa-2026.1.0529.7/launch-spatial-analyzer)
   to launch a fresh exact-target application. Skip this when an eligible SA
   application is already running. The request can select an initial local job
   file or quick-start instrument and can start SA minimized.
3. Call
   [`ConnectToSpatialAnalyzer`](/api/grpc/sa-2026.1.0529.7/connect-to-spatial-analyzer). This is
   the only step that calls `ConnectEx("localhost", ...)` and establishes MP
   readiness.

</Steps>

The same explicit RPCs let operators keep the server running while stopping or
replacing its SDK.

## Diagnose or Recover the SDK

If the SDK engine is closed by another program, Briosa closes MP admission and
records the failure in SDK lifecycle state. Inspect that state before deciding
what to do next:

<Tabs groupId="briosa-client-language" queryString="client-language">
  <TabItem value="dotnet" label=".NET (C#)" default>

```csharp
SpatialAnalyzerSdkLifecycleState sdk =
    await briosa.GetSpatialAnalyzerSdkStateAsync();

if (sdk.RecoveryState == SpatialAnalyzerSdkRecoveryState.RecoveryAvailable)
{
    sdk = await briosa.RecoverSpatialAnalyzerSdkAsync();
    sdk = await briosa.ConnectToSpatialAnalyzerAsync();
}
```

  </TabItem>
  <TabItem value="python" label="Python">

```python
from briosa import SpatialAnalyzerSdkRecoveryMode, SpatialAnalyzerSdkRecoveryState


sdk = await briosa.get_spatial_analyzer_sdk_state()

if sdk.recovery_state is SpatialAnalyzerSdkRecoveryState.RECOVERY_AVAILABLE:
    sdk = await briosa.recover_spatial_analyzer_sdk(
        SpatialAnalyzerSdkRecoveryMode.REPLACE_WITHOUT_REPLAY,
    )
    sdk = await briosa.connect_to_spatial_analyzer()
```

Run this code inside an `async` function, such as `main()` in
[Start from a First-Party Client](#start-from-a-first-party-client), where
`briosa` is the started client.

  </TabItem>
  <TabItem value="typescript" label="JavaScript / TypeScript">

```ts
let sdk = await briosa.getSpatialAnalyzerSdkState();

if (sdk.recoveryState === 'recoveryAvailable') {
  sdk = await briosa.recoverSpatialAnalyzerSdk('replaceWithoutReplay');
  sdk = await briosa.connectToSpatialAnalyzer();
}
```

  </TabItem>
</Tabs>

Recovery replaces the failed SDK and leaves the replacement disconnected. The
follow-up connect call attaches it to local SpatialAnalyzer and proves MP
readiness. If the current SDK is still healthy and only its connection must be
retried, use the language client's reconnect method instead.

Neither action retries an interrupted MP command. If the last incident reports
`STARTED_OUTCOME_UNKNOWN`, reconcile SpatialAnalyzer state before considering
any replay.

See
[Manage Briosa, SDK, and SpatialAnalyzer Lifecycles](../concepts/client-lifecycle)
for ownership, readiness, timeout, cancellation, and cleanup behavior.

## Use Briosa from Another Language

A language does not need a dedicated Briosa package to use the product. Any
runtime with gRPC support can use the published protobuf contracts and connect
to a compatible standalone Briosa server distribution on the same machine.

Use [Install Briosa](/install) for package-management guidance and
[Windows Deployment](../deployment/windows) for standalone package diagnostics
and launch. A distribution is built for one exact SpatialAnalyzer release;
do not reuse it with another release merely because the public command names
look the same.

The current server endpoint is intentionally available only on the local
machine. Do not expose it through a network binding, proxy, or tunnel until
Briosa implements its planned remote authentication, authorization, and
transport-security model. Secure remote execution is
[planned for a future release](https://github.com/spatialanalyzer/briosa/issues/156).

## Testing Briosa from Source

Running the server from a source checkout is a contributor workflow, not the
end-user installation path. Contributors who need to exercise a development
build against a licensed SpatialAnalyzer environment should follow the
[local gRPC server guide](https://github.com/spatialanalyzer/briosa/blob/main/targets/2026.1.0529.7/docs/development/local-grpc-server.md)
in the Briosa server repository.

[Make the first request →](./first-request)
