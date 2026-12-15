---
title: SpatialAnalyzer Programming in C#, Python, and TypeScript
sidebar_label: Run Your First MP Command
description: Run your first SpatialAnalyzer MP command with Briosa. Follow C#, Python, and TypeScript examples to start a session and read the working directory.
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Run Your First MP Command

This example calls SpatialAnalyzer's `Get Working Directory` Measurement Plan
(MP) command and returns the result through a Briosa client library. The default
startup call prepares the server, software development kit (SDK), and a fresh
SpatialAnalyzer (SA) application before the MP command runs.

Before continuing, install and license the supported SpatialAnalyzer release,
close competing SA and SDK instances, and complete the
[startup prerequisites](./prerequisites).

:::note[Clients 0.5.3 and 0.6.0 with Server 0.13.1]

Client packages are available for SA 2024.1.0508.5 and SA 2026.1.0529.7.
Install .NET 0.6.0, Python 0.5.3, or JavaScript/TypeScript 0.6.0 for your exact SA
release. All published 0.5.x and 0.6.0 clients work with Servers 0.10.0 through 0.13.1
for that target. Client 0.4.0 works with Server 0.9.x. You can also use direct
gRPC from the published protocol artifact. Use Server
0.13.1 for new installations. On both targets, you can also inspect a running
server from the command line or a local Model Context Protocol (MCP) host with
[`Briosa.Cli.exe`](/docs/deployment/cli-and-mcp). CLI and MCP validation on
SA `2024.1.0508.5` used fakes. No licensed CLI or MCP check has run against
signed Server 0.13.0 or 0.13.1 on either target.

Before launch, clients 0.5.x and 0.6.0 check that
the installation matches the exact SA target and declares support for the client, and
reject Server 0.9.x and earlier. Before you move an application from 0.5.x
to .NET 0.6.0 or JavaScript/TypeScript 0.6.0, read the cautions under
[Install the Exact-Target Client](/docs/getting-started/run-the-server#install-the-exact-target-client). See
[Release Status](/docs/releases) for package links and validation limits,
[installation selection](/docs/deployment/installation-selection) for per-application choices,
and the [Server 0.10 and Client 0.5 migration guide](/docs/server-0-10-and-client-0-5-migration) to upgrade from client 0.4.0.

:::

## Call `Get Working Directory`

Select your programming language:

<Tabs groupId="briosa-client-language" queryString="client-language">
  <TabItem value="dotnet" label=".NET (C#)" default>

```csharp
using Briosa;

await using var briosa = new BriosaClient();
await briosa.StartAsync();

string workingDirectory = await briosa.GetWorkingDirectoryAsync();
```

  </TabItem>
  <TabItem value="python" label="Python">

```python
import asyncio

from briosa import BriosaClient


async def main():
    async with BriosaClient() as briosa:
        working_directory = await briosa.get_working_directory()


asyncio.run(main())
```

  </TabItem>
  <TabItem value="typescript" label="JavaScript / TypeScript">

```ts
import {
  createBriosaClient,
  getWorkingDirectory,
} from 'briosa';

await using briosa = createBriosaClient();
await briosa.start();

const workingDirectory = await getWorkingDirectory(briosa);
```

  </TabItem>
</Tabs>

The startup call launches the exact-target Briosa server, starts its
disconnected SDK, launches a fresh exact-target SpatialAnalyzer application,
connects the SDK, and waits for MP execution readiness. The MP call then
returns the command's `Directory` output as an ordinary language-native string.

These examples use each language's asynchronous resource scope so the local
Briosa server, SDK generation, and client resources are cleaned up when the
scope ends, including when an exception leaves the scope. SpatialAnalyzer is
left running and retains any open work.

In a long-running application, the Briosa client normally lives for the
application's lifetime. Start it once, handle individual MP command failures
without automatically stopping it, and dispose of it during application
shutdown.

Use the language client's startup options when you need to attach to an
eligible application that is already running or deliberately delay SDK,
application, or connection startup.

:::caution[Treat Returned Values as Application Data]

Working directories and other MP results may contain project or customer
information. Do not paste returned values into screenshots, public issues, or
validation reports.

:::

## Call Briosa Through gRPC Directly

The first-party clients are the recommended application experience, but they
are not required. A language with gRPC support can generate a client from the
published Briosa protobuf contracts and call the same operation:

```text
briosa.FileOperations/GetWorkingDirectory
```

Before making that call, a direct gRPC application must:

<Steps>

1. Start a compatible local Briosa server.
2. Call `StartSpatialAnalyzerSdk`.
3. Optionally call `LaunchSpatialAnalyzer` when it needs a fresh application.
4. Call `ConnectToSpatialAnalyzer` and require `ready_for_mp = true`.

</Steps>

Starting the server or SDK alone is not enough. See the
[gRPC lifecycle API](/api/grpc/sa-2026.1.0529.7/lifecycle) and
[Health and Discovery](../deployment/health-and-discovery) for the complete
contract.

For a local development server with gRPC reflection enabled, `grpcurl` can make
the MP call after those lifecycle steps complete:

```powershell
grpcurl -plaintext -d '{}' 127.0.0.1:50051 briosa.FileOperations/GetWorkingDirectory
```

Packaged servers do not enable gRPC server reflection. From Server 0.10.2, each
Windows server package ships `descriptor/briosa.protoset` so `grpcurl` can call
it with `-protoset descriptor/briosa.protoset`; see
[Windows Deployment](../deployment/windows#protocol-descriptor).

The authoritative protobuf contracts are published by the
[Briosa server repository](https://github.com/spatialanalyzer/briosa/tree/main/targets/2026.1.0529.7/proto/briosa).

[Browse supported operations →](/api)

## Create and Read Points in SA

The [Briosa tutorials](https://github.com/spatialanalyzer/briosa-examples)
walk through creating two points, reading their coordinates, and measuring their
distance in your open SA job. Start with an empty job, choose a language, and run
the short program; Briosa creates the demo points for you:

<LinkCards>

- [.NET](https://github.com/spatialanalyzer/briosa-examples/tree/main/point-inspection/dotnet)
- [TypeScript](https://github.com/spatialanalyzer/briosa-examples/tree/main/point-inspection/typescript)
- [Python](https://github.com/spatialanalyzer/briosa-examples/tree/main/point-inspection/python)
- [Direct gRPC](https://github.com/spatialanalyzer/briosa-examples/tree/main/point-inspection/grpc)

</LinkCards>
