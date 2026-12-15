---
sidebar_position: 1
title: Program SpatialAnalyzer with Briosa
sidebar_label: Why Briosa?
description: Learn how Briosa brings familiar SpatialAnalyzer MP commands to the programming language and tools you already use.
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Use Familiar MP Commands from Any Programming Language

Briosa lets you build applications and scripts that work with SpatialAnalyzer
using the Measurement Plan (MP) commands and terminology you already know. If
you are comfortable building Measurement Plans in SpatialAnalyzer, Briosa is
designed to feel familiar from the start.

Instead of limiting your integration to the languages that work most naturally
with the OLE Automation interface of the SpatialAnalyzer (SA) software
development kit (SDK), Briosa makes supported MP commands
available through a consistent, language-neutral API. First-party client
libraries for .NET, Python, and JavaScript will make those commands feel at home
in three of the most widely used application runtimes. Other languages can use
the same API through standard gRPC tooling.

This makes it easier to bring SpatialAnalyzer into the rest of your software:

- Automate supported MP tasks from scripts and applications
- Use the same recognizable MP concepts across different programming languages
- Start with a first-party client in .NET, Python, or JavaScript instead of
  building directly on the raw protocol
- Give multiple applications a consistent way to work with SpatialAnalyzer
- Add SpatialAnalyzer capabilities without making every application an SA SDK
  integration project

:::note[Local-Only Today]

Current Briosa releases, including the planned v1 contract, run beside
SpatialAnalyzer on the same Windows machine. The client communicates with the
Briosa server through a loopback endpoint, and Briosa connects its SDK to the
local SpatialAnalyzer application. Secure connections to Briosa servers on
other machines are [planned for a future release](https://github.com/spatialanalyzer/briosa/issues/156),
not supported today.

:::

## First-Party Clients for Popular Runtimes

Briosa is more than a server protocol. The project publishes dedicated client
libraries for .NET, Python, and JavaScript so developers in those ecosystems
can install and use Briosa like a normal application dependency.

Each client preserves the familiar MP command names and shared Briosa
behavior while presenting them in a form that suits its language:

- An idiomatic asynchronous .NET client
- An asynchronous Python client
- An idiomatic JavaScript client for Node.js applications

The clients also provide a consistent experience for connecting to
Briosa, supplying command inputs, receiving typed results, and handling errors.
Developers do not need to assemble those pieces separately for every
application.

Because the clients share the same Briosa API, teams can choose the language
that best fits each application without creating three different
SpatialAnalyzer integrations. Languages without a dedicated Briosa client can
still use the standard gRPC contracts directly.

## The Same MP Command, Two Ways

Consider the current SpatialAnalyzer MP command `Get Working Directory`. With
the SA SDK directly, application code must structure and evaluate the complete
MP sequence. A simplified C# example, assuming the SDK is already activated and
connected correctly, looks like this:

```csharp title="Direct SA SDK"
sdk.SetStep("Get Working Directory");

if (!sdk.ExecuteStep())
{
    throw new InvalidOperationException("The SDK rejected ExecuteStep.");
}

var mpResultCode = 0;
if (!sdk.GetMPStepResult(ref mpResultCode))
{
    throw new InvalidOperationException("The MP result could not be retrieved.");
}

if (mpResultCode is not (2 or 4))
{
    throw new InvalidOperationException($"The MP failed with result code {mpResultCode}.");
}

var partialSuccess = mpResultCode == 4;

var directory = string.Empty;
if (!sdk.GetStringArg("Directory", ref directory))
{
    throw new InvalidOperationException("The Directory output could not be retrieved.");
}
```

The first-party client implementations turn that same MP command into an ordinary
asynchronous call in each language. Assuming the client has already started and
is ready, select a language to compare the intended call shape:

<Tabs groupId="briosa-client-language" queryString="client-language">
  <TabItem value="dotnet" label=".NET (C#)" default>

```csharp
string workingDirectory = await briosa.GetWorkingDirectoryAsync();
```

  </TabItem>
  <TabItem value="python" label="Python">

```python
working_directory = await briosa.get_working_directory()
```

This line runs inside an `async` function. See
[Run Your First MP Command](/docs/getting-started/first-request?client-language=python)
for the complete program, including its `asyncio` setup.

  </TabItem>
  <TabItem value="typescript" label="JavaScript / TypeScript">

```ts
const workingDirectory = await getWorkingDirectory(briosa);
```

  </TabItem>
</Tabs>

The command name remains recognizable, and the result is returned directly in
the form each application expects. Briosa owns the SDK sequence, checks the MP
result, retrieves the output, and translates failures into the selected
client's documented error model.

:::note[Clients 0.5.3 and 0.6.0 with Server 0.13.1]

Client packages are available for SA 2024.1.0508.5 and SA 2026.1.0529.7.
Install .NET 0.6.0, Python 0.5.3, or JavaScript/TypeScript 0.6.0 for your exact SA
release. All published 0.5.x and 0.6.0 clients work with Servers 0.10.0 through 0.13.1
for that target. Client 0.4.0 works with Server 0.9.x. You can also use direct
gRPC from the published protocol artifact. Use Server
0.13.1 for new installations. It reads the connected SpatialAnalyzer version
automatically on both targets and ships `Briosa.Cli.exe`. This command-line
interface (CLI) and local Model Context Protocol (MCP) server supports read-only
session inspection and opt-in lifecycle controls. The SA `2024.1.0508.5`
package first included these controls in Server 0.13.0, with validation against
fakes only. One licensed SA `2026.1.0529.7` station exercised core paths on
signed Server 0.12.0. No licensed CLI or MCP check has run against the
signed Server 0.13.0 or 0.13.1 packages on either target.
Before launch, clients 0.5.x and 0.6.0 check
that the installation matches the exact SA target and declares support for the
client, and reject Server 0.9.x and earlier. Before you move an application
from 0.5.x to .NET 0.6.0 or JavaScript/TypeScript 0.6.0, read the cautions under
[Install the Exact-Target Client](/docs/getting-started/run-the-server#install-the-exact-target-client). See
[Release Status](/docs/releases) for package links and validation limits,
[Briosa CLI and MCP Server](/docs/deployment/cli-and-mcp) for `Briosa.Cli.exe`,
[installation selection](/docs/deployment/installation-selection) for per-application choices,
and the [Server 0.10 and Client 0.5 migration guide](/docs/server-0-10-and-client-0-5-migration) to upgrade from client 0.4.0.

:::

## If You Know MPs, You Already Know the Vocabulary

Briosa preserves SpatialAnalyzer's MP terminology wherever the target
programming language permits it. Commands remain organized around familiar SA
operation groups, and their inputs and outputs reflect the concepts shown in
the MP editor.

You do not need to learn a second Briosa-specific model for collections,
frames, units, instruments, relationships, or other SpatialAnalyzer concepts.
Briosa's role is to make those concepts easier to use from ordinary application
code.

## Why Use Briosa Instead of the SA SDK Directly?

The SA SDK remains a capable way to automate SpatialAnalyzer, especially from
.NET and Visual C++ applications designed around its OLE Automation interface.
It is less natural to consume from many other programming environments, and a
direct integration must take responsibility for the details of connecting to
and safely operating SpatialAnalyzer.

Briosa solves that integration problem once and gives each application a
simpler interface. The application chooses a programming language, uses the
matching Briosa client or a standard gRPC client, and calls the supported MP
operations it needs.

Briosa takes care of the shared responsibilities behind those calls, including:

- Connecting to a compatible SpatialAnalyzer environment
- Determining when SpatialAnalyzer is ready to accept work
- Coordinating individual MP commands so they do not overlap inside the SDK
- Reporting which MP operations are currently available
- Containing and recovering from failures at the SA SDK boundary

That shared boundary is especially valuable when several applications or teams
need to work with SpatialAnalyzer. They can build against the same operation
contracts instead of creating and maintaining separate SDK integrations.

:::important[SpatialAnalyzer Is Still Required]

Briosa does not contain or replace SpatialAnalyzer, the SA SDK, or a license.
You must install, license, and run a compatible SpatialAnalyzer release
separately.

:::

## A Deliberate, Documented Command Library

Briosa exposes reviewed MP operations rather than a generic pass-through to
every command. Each supported operation has a clear contract, tested behavior,
and user documentation, so applications do not need to interpret low-level MP
arguments and results for themselves.

The [MP Command Catalog](/mp-command-catalog) documents the
complete command catalog for each targeted SpatialAnalyzer release—not only the
commands Briosa currently supports. It shows which commands are Current, Next,
Undecided, Uncommitted, Excluded, or unavailable through the SDK, along with
the rationale and recommended alternatives where applicable.

Briosa Server 0.13.1 provides independent distributions for SpatialAnalyzer
`2024.1.0508.5` and `2026.1.0529.7`. See the
[gRPC API reference](/api/grpc) and [MP Command Catalog](/mp-command-catalog)
for released operations, runtime admission rules, and validation qualifications.

## Get Started

- [Check the prerequisites](./getting-started/prerequisites)
- [Run the matching Briosa server](./getting-started/run-the-server)
- [Make the first request](./getting-started/first-request)
- [Understand the client lifecycle](./concepts/client-lifecycle)
- [Browse the MP Command Catalog](/mp-command-catalog)

The committed API contracts and operation registry in the
[Briosa server repository](https://github.com/spatialanalyzer/briosa) define
the currently implemented API. The server reference identifies its released product version. Client references
remain explicitly unreleased until their packages are published.
