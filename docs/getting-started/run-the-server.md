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

:::note[Clients 0.5.3 and 0.6.0 with Server 0.13.1]

Client packages are available for SA 2024.1.0508.5 and SA 2026.1.0529.7.
Install .NET 0.6.0, Python 0.5.3, or JavaScript/TypeScript 0.6.0 for your exact SA
release. All published 0.5.x and 0.6.0 clients work with Servers 0.10.0 through 0.13.1
for that target. Client 0.4.0 works with Server 0.9.x. You can also use direct
gRPC from the published protocol artifact. Use Server
0.13.1 for new installations. Before launch, clients 0.5.x and 0.6.0 check that
the installation matches the exact SA target and declares support for the client, and
reject Server 0.9.x and earlier. Before you move an application from 0.5.x
to .NET 0.6.0 or JavaScript/TypeScript 0.6.0, read the cautions under
[Install the Exact-Target Client](#install-the-exact-target-client). See
[Release Status](/docs/releases) for package links and validation limits,
[installation selection](/docs/deployment/installation-selection) for per-application choices,
and the [Server 0.10 and Client 0.5 migration guide](/docs/server-0-10-and-client-0-5-migration) to upgrade from client 0.4.0.

:::

## Before You Start

- Follow [Install Briosa](/install) for installer availability and server-package
  management, or use an approved standalone server distribution
- Install and license the supported SpatialAnalyzer release on a Windows x64
  workstation
- Close competing SDK clients and SpatialAnalyzer instances
- Confirm version evidence only when required by your server release:
  - **Servers 0.12.0 through 0.13.1 (SA `2026.1.0529.7` and `2024.1.0508.5`):** On
    both targets, Servers 0.12.0 through 0.13.1 read the connected SpatialAnalyzer
    version at run time (using
    `Make a System String` with `SA Version`, which remains **Provisional**
    until the vendor confirms the text format and its meaning) after
    establishing that the activated SDK matches the target. If the reading
    matches, you can leave the connected SpatialAnalyzer fields in Control
    Center **Connection setup** empty (and the activated SDK fallback empty when
    its version is read at run time). If the server cannot read the activated
    SDK version and that fallback is left empty, Connect returns
    `runtime-identity-not-ready` even on a matching installation. Runtime
    evidence takes precedence over any saved value: if the server reads a
    different release, it refuses Connect even when a matching value was saved;
    if it cannot recognize the version text, it requires an independently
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
  [server identity configuration guide](https://github.com/spatialanalyzer/briosa/blob/v0.13.0/targets/2026.1.0529.7/docs/operations/health-and-discovery.md#operator-attestation-when-runtime-evidence-is-unavailable).
- Install the Briosa client package for your programming language

SpatialAnalyzer remains separate software. Briosa does not install it, include
a license, or replace its user interface.

## Install the Exact-Target Client

Each first-party client distribution identifies the exact SpatialAnalyzer
release it supports. The package version remains an independent Briosa client
version; it is not the SpatialAnalyzer version.

Use Server **0.13.1** for the same exact target as your client. You can select
compatible server updates without rebuilding the application. Keep each SA
target in its own application environment.

With Server 0.13.1, the current .NET, Python and JavaScript/TypeScript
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
dotnet add package Briosa.2026.1.0529.7 --version 0.6.0
```

For SA 2024, use `dotnet add package Briosa.2024.1.0508.5 --version 0.6.0`.

The package targets .NET 10 on Windows x64. The assembly has the same
exact-target identity, while C# source continues to use the stable `Briosa`
namespace.

Client 0.6.0 has breaking changes for applications built with Client 0.5.2.
It changes the signatures of `CreatePictureCalloutAsync` and
`LrApdisActivateMcmCalibrationAsync`, the defaults of five optional arguments
and how a `Vector` is built. Rebuild every application and library that calls
either method. A binary compiled against 0.5.2 can throw
`MissingMethodException` when it runs with Client 0.6.0. After you rebuild,
omitting one of the five arguments leaves its field out of the request, so
pass the earlier value explicitly to keep sending it. A `Vector` needs `X`,
`Y` and `Z`. Review
[Client and Installer Updates](/docs/releases#client-and-installer-updates)
before you upgrade. To stay on Client 0.5.2 for now, keep `--version 0.5.2`
in the command.

  </TabItem>
  <TabItem value="python" label="Python">

```powershell
python -m pip install briosa-2026-1-0529-7==0.5.3
```

For SA 2024, use `python -m pip install briosa-2024-1-0508-5==0.5.3`.

The distribution is target-specific, while Python source continues to use
`import briosa`. Use separate virtual environments for different SA targets.

Python 0.5.2 corrected [eight enum choices](/docs/releases#python-enum-corrections)
that 0.5.0 and 0.5.1 could send incorrectly, and 0.5.3 keeps those
corrections. Review earlier results before deciding whether to repeat an
affected operation. Version 0.5.3 also reports
[startup and discovery failures](/docs/releases#python-startup-and-discovery-diagnostics)
in more detail.

  </TabItem>
  <TabItem value="typescript" label="JavaScript / TypeScript">

```powershell
npm install --save-exact briosa@npm:@spatialanalyzer/briosa-2026.1.0529.7@0.6.0
```

For SA 2024, use
`npm install --save-exact briosa@npm:@spatialanalyzer/briosa-2024.1.0508.5@0.6.0`.

The `--save-exact` option records the exact release in `package.json`. The
npm alias installs the target package under the name `briosa`, so application
code imports from `'briosa'`.

Client 0.6.0 supports Node.js 20.19 or later in 20.x, 22.13 or later in 22.x,
23.5 or later in 23.x, and 24.x through 26.x. Its `engines.node` range is
`^20.19.0 || ^22.13.0 || >=23.5.0 <27`. On a Node.js version outside that
range, `npm install` prints an `EBADENGINE` warning. With npm's
`engine-strict` setting turned on, the install stops with an `EBADENGINE`
error. Client 0.5.3 accepts Node.js 20.19.0 or later and remains installable
with `@0.5.3` at the end of the command.

ES modules import from `'briosa'` as they did with Client 0.5.x. CommonJS
modules can load the client with `require('briosa')` or with
`await import('briosa')` inside an async function. All three forms load the
same ES module build. In a CommonJS TypeScript file, TypeScript 6.0.3 accepts
`import briosa = require('briosa');` with `module` set to `NodeNext` or
`CommonJS`. With TypeScript 5.6.3 and `NodeNext`, keep
`await import('briosa')`. With `@bufbuild/protobuf` 2.13.0, upgrade to
TypeScript 6.0.3 or set `skipLibCheck` to `true` on 5.6.3. See
[JavaScript Module Loading](/docs/releases#javascript-module-loading).

Version 0.6.0 keeps the larger HTTP/2 receive window introduced in 0.5.2.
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
