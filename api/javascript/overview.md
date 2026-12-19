---
title: Briosa for JavaScript and TypeScript API
sidebar_label: Briosa for JavaScript and TypeScript API
description: Automate SpatialAnalyzer from Node.js with Briosa. Reference JavaScript and TypeScript client lifecycle, MP commands, typed results, and errors.
slug: /
---

# Briosa for JavaScript and TypeScript API

[SA 2026.1.0529.7](/api/javascript) · [SA 2024.1.0508.5](/api/javascript/sa-2024.1.0508.5)

This section follows the public API of the Briosa JavaScript and TypeScript
client library. Use it to look up client lifecycle, operation methods, result
types, errors, timeouts, and cancellation behavior for Node.js applications.

This is the **0.8.0** client reference for **SA 2026.1.0529.7**.
Use the [SA 2024 reference](/api/javascript/sa-2024.1.0508.5) for the other released exact target. Arguments, choices, and command availability can differ.

Check `node --version` before upgrading. Clients 0.6.0 through 0.8.0 support Node.js
`^20.19.0 || ^22.13.0 || >=23.5.0 <27`. That includes 20.x from 20.19,
22.x from 22.13, 23.x from 23.5, and all of 24.x, 25.x and 26.x.
Outside that range npm normally warns with `EBADENGINE` and installs the
package. With `engine-strict=true`, npm stops with `EBADENGINE`.

Install the package for your exact SA release under the `briosa` alias.
Use `--save-exact` to keep the version pinned in `package.json`.

```shell
npm install --save-exact briosa@npm:@spatialanalyzer/briosa-2026.1.0529.7@0.8.0
```

In an ES module (ESM), use `import { createBriosaClient } from 'briosa'`.
In CommonJS, use `const { createBriosaClient } = require('briosa')`.
You can also keep `await import('briosa')` inside an async function.
All three load the same ES module, so classes and enums share their identity.

Client 0.5.x supports Node.js 20.19.0 or later. If you need 21.x, 22.0
through 22.12, 23.0 through 23.4, or 27 or later, you can keep the
`@0.5.3` pin with Servers 0.10.0 through 0.13.1 until you change Node.js
versions. In CommonJS with 0.5.x,
use dynamic import. Synchronous `require('briosa')` fails with
`ERR_PACKAGE_PATH_NOT_EXPORTED`.

:::note[Local Connections]

The client launches Briosa on the same Windows machine as SpatialAnalyzer.
MP commands require a separately installed, licensed and running copy of
SpatialAnalyzer for the exact target.

:::

Start with the [`BriosaClient` lifecycle](/api/javascript/lifecycle) to
understand default startup, explicit SDK and SA control, command admission,
recovery, stop, restart, and cleanup.

For task-oriented examples, start with
[Run your first MP command](/docs/getting-started/first-request). For the
underlying service contract, use the [gRPC API Reference](/api/grpc).

[View the JavaScript client repository](https://github.com/spatialanalyzer/briosa-js)

## Upgrading from Client 0.7.0 to 0.8.0

**Client 0.8.0 requires Server 0.14.0 with compatibility 4.1 or a later
revision of 4 for the same exact SA target.** It checks the installation before
launch and the running server again at discovery. It rejects
`0.14.0-dev.2`, which declares 4.0, and Server 0.13.1 and earlier, even when
you pin a version or an executable path. Keep Client 0.7.0 for a server
that declares 4.0.
A local `0.14.0-dev.3` checkpoint declares 4.1 with only the TCP fixture
changes. A revision check cannot detect that, so use
`0.14.0-dev.4` or a later build of the final sources.
Node.js support and module loading are the same as in Client 0.7.0.

### Typed Item Inputs

Client 0.8.0 changes 95 inputs on 90 functions and methods from
`CollectionObjectName` to [`CollectionItemName`](./value-types.md#collectionitemname).
`constructTcpFixture` also returns a `CollectionItemName`. The inputs name
relationships, events, dimensions, scale bars, charts, SA reports, report
templates, report items, the relationship watch window, calibration appliance
nodes and TCP fixtures. Function, method and property names stay the same, as
do defaults, results and all other inputs. Required inputs stay required.
TypeScript reports each call that needs a change.

```ts
import { ItemType, getRelationshipType } from 'briosa';

// Client 0.7.0 took objectName and objectType: ObjectType.any here.
const relationshipType = await getRelationshipType(briosa, {
  relationshipName: {
    collectionName: 'Inspection',
    itemName: 'PlaneFit',
    itemType: ItemType.relationship,
  },
});
```

- Set `itemType` by name and never as a number. The same number means
  different types, so 17 is a Plane among objects and an Ellipse among items.
  A numeric `itemType`, including `0`, raises a local `TypeError`.
- If you omit `itemType`, the server uses `Any`, which can select another item
  with the same name. `ItemType.any` sends `Any` explicitly. No item type names
  the watch window, so use `ItemType.any` for `relationshipWatchWindowProperties`
  of `showHideRelationshipWatch`.
- In plain JavaScript, a reference with `objectName` or `objectType` raises a
  local `TypeError` before any call, even when it also has `itemName`. In a list
  the message names the position, such as `itemsToReport[1]`, and one object
  refuses the whole call.
- `itemsToReport` of `appendItemsToSaReport` and `geometryRelationships` of
  `briosa.instrumentOperations.locateInstrumentBestFitNominalGeometry` are
  ordered lists. The client sends the entries in order with their own types.
- `saReportTemplate` of `makeNewSaReport` stays optional. Omit it to skip the
  template. `newSaReportName` stays required.
- Geometry in these calls stays `CollectionObjectName`. So do inputs that have
  not been confirmed as items, such as the node of
  `getCalibrationApplianceNodeData`. TypeScript shows the type each one takes.

### Reusing a Returned TCP Fixture

A reference that one call returns can go straight into the next call.

:::warning[Changes the Job]

This example creates a TCP fixture and adds a nominal point to it. Both calls
change the open job, and construction carries a destructive risk flag. Check
admission and run it only on a disposable job.

:::

```ts
import { ItemType } from 'briosa';

const tcpFixture = await briosa.instrumentOperations.constructTcpFixture({
  requestedTcpFixture: {
    collectionName: 'Fixtures',
    itemName: 'Tool',
    itemType: ItemType.tcpFixture,
  },
  pointMatchThreshold: 0.25,
});
await briosa.instrumentOperations.addNominalPointToTcpFixture({
  tcpFixture,
  nominalPointName: 'P1',
  nominalPointLocation: { x: 0, y: 0, z: 0 },
});
```

The returned name can differ from the requested one. If construction fails
after the MP step ran, the fixture may already exist. See
[Returned References and Completed Failures](./lifecycle.md#returned-references-and-completed-failures).
Inspect the job and never repeat construction, even after an upgrade or a
rollback.

Portable tests send each changed input to a local test server on both targets
and check the bytes that arrive. No licensed run has checked these calls on
either SpatialAnalyzer release.

## Upgrading from Client 0.6.0 to 0.7.0

**Client 0.7.0 requires Server 0.14.0 for the same exact SA target.** It
rejects Server 0.13.1 and earlier before launch, even when you pin a version
or an executable path. Keep Client 0.6.0 for applications that use Servers
0.10.0 through 0.13.1. The servers install side by side, and each client
selects one it supports. See
[Installation Selection and Discovery](./installation-selection.md).

The [package upgrade guide](https://github.com/spatialanalyzer/briosa-js/blob/v0.8.0/targets/2026.1.0529.7/README.md#client-070-and-server-0140)
summarizes the changes. Node.js support and module loading are the same as in
Client 0.6.0.

Client 0.7.0 accepts compatibility 4.0 or a later revision of 4, so it
also works with Server 0.14.0 at 4.1. Its `CollectionObjectName` inputs
cannot name an event, a TCP fixture or another item-only type. Use Client
0.8.0 for those inputs.

### Explicit Values in Nested Inputs

Server 0.14.0 rejects a request before dispatch when a required member of a
nested value is missing. An explicit `0`, `false` or unit scale counts as
supplied.

| Value | Members to Supply |
| --- | --- |
| [`CollectionInstrumentId`](./value-types.md#collectioninstrumentid) and [`CollectionMachineId`](./value-types.md#collectionmachineid) | A nonblank collection name and the ID, on every entry in a list |
| [`Vector`](./value-types.md#vector) | All three coordinates |
| [`FilterProximitySettings`](./value-types.md#filterproximitysettings) | All six distances, all three modes and both flags |
| [`WorldTransform`](./value-types.md#worldtransform) | The transform and the scale factor, with `1` for unit scale |

For `CollectionMachineId`, the client now throws a local `TypeError` when
`collectionName` or `machineId` is missing, `undefined` or `null`. This check
also covers plain JavaScript and TypeScript values that bypass type checking.
Optional inputs on MP functions remain optional.

### Relationship Reads with Unavailable Lists

[`getRelationshipAssociatedData`](./relationship-operations.md#get-relationship-associated-data)
still requires all five outputs. The new
`getRelationshipAssociatedDataWithOutputs` takes `allowPartialResults: true`
and returns one retrieval record per output. It accepts a points-only result
when SpatialAnalyzer refuses the other three lists. Each refused list is
`undefined`. A list that was retrieved empty is `[]`.

Server 0.14.0 reports `fixturePending` for this operation, including the strict
read. This status is part of the shipped discovery data. Admission is
unchanged. A filter that keeps only `noRecordedGap` operations omits both
reads.

### Caller Restrictions and SDK Recovery

`PolicyDenialDetails` now identifies restrictions that a caller attached to
its own request. Its `rule` stays `'unknown'` for these denials, so check
`callerRule`. See [Caller Restrictions](./lifecycle.md#caller-restrictions).

When an SDK generation needs replacement, Server 0.14.0 refuses later calls
with `workerReplacement` guidance. Server 0.13.1 reported `waitForReadiness`
with the same `sdk-recovery-required` code. Update code that waits after
this failure. See
[SDK Recovery and Earlier Calls](./lifecycle.md#sdk-recovery-and-earlier-calls).

## Changes in Client 0.6.0

Client 0.6.0 keeps the fixes in 0.5.3 and adds synchronous CommonJS loading.
The [0.6.0 release notes](https://github.com/spatialanalyzer/briosa-js/releases/tag/v0.6.0)
cover the upgrade. Existing calls that supply all inputs keep sending the
same values. Check the server version before omitting an input. The
[Server 0.13.1 release notes](https://github.com/spatialanalyzer/briosa/releases/tag/v0.13.1)
cover the changes to relationship operations. Clients 0.7.0 and 0.8.0 keep
these optional inputs and require Server 0.14.0.

| Method | Inputs You Can Omit | Server Versions |
| --- | --- | --- |
| [`makeNewSaReport`](./reporting-operations.md#make-new-sa-report) | `saReportTemplate` | 0.10.0 through 0.14.0 |
| [`setRelationshipAssociatedData`](./relationship-operations.md#set-relationship-associated-data) | Up to three of `individualPoints`, `pointGroups`, `pointClouds` and `objects`. Supply at least one list. | 0.13.1 and 0.14.0 |
| [`extractGeometryFromPointClouds`](./relationship-operations.md#extract-geometry-from-point-clouds) | `boundingPoints` | 0.13.1 and 0.14.0 |

Omit the property or pass `undefined` to leave it out of the request.
Passing `null` rejects the call locally with a `TypeError`. The client sends
an empty iterable as an empty list, which the server rejects. Every supplied
list must contain at least one entry. TypeScript code that reads these inputs
must check for `undefined`. Update wrappers and test doubles to accept
the wider input types.

### TypeScript in CommonJS Files

With TypeScript 6.0.3, set `module` to `NodeNext` or `CommonJS` and use
`import briosa = require('briosa')`. Call `briosa.createBriosaClient()`.
This works with `verbatimModuleSyntax` on or off. To compile a static ES
value import to `require`, turn `verbatimModuleSyntax` off. The `Node16`
and `Node18` modes reject that static value import in CommonJS files.

With TypeScript 5.6.3, set `module` and `moduleResolution` to `NodeNext`.
This compiler rejects the synchronous import assignment in that mode.
Use `await import('briosa')` in an async function. For a type-only import,
use `import type { BriosaClient } from 'briosa' with { 'resolution-mode': 'import' }`.

The `@bufbuild/protobuf` 2.13.0 declarations use generic typed arrays.
Use TypeScript 6.0.3 to check them directly. If you stay on 5.6.3, set
`skipLibCheck` to `true`. This skips checking all declaration files.

## Server Compatibility and the Client 0.5 Migration {/* #contract-major-3 */}

Clients 0.5.0 through 0.6.0 work with Servers 0.10.0, 0.10.1, 0.10.2,
0.11.0, 0.12.0, 0.13.0 and 0.13.1 for the same exact SA target. Before
launch, the client checks the SA target and the installation's declared
compatibility. It rejects Server 0.9.x and earlier. These clients cannot use
Server 0.14.0, which requires Client 0.7.0 or later. Server 0.10.x installs
beside Server 0.9.x. Client 0.4.0 remains available with Server 0.9.x for
rollback.

MP functions take an optional
`onMpCompletion` observer in their call options, nine operations are gone, and
several inputs became required or optional. See the
[Server 0.10 and Client 0.5 migration guide](/docs/server-0-10-and-client-0-5-migration) and the
[client 0.5.0 migration notes](https://github.com/spatialanalyzer/briosa-js/blob/79ed14bf6906c5b079032a9d695cfee2cd62678e/docs/contract-major-3-migration.md)
for every change. The nine removed operations keep their method pages, which
explain the removal. Each page's method history keeps the 0.4.0 contract.

## Changes in Client 0.5.3

The package exports 65 additional frozen enum objects, including
`FrameAxis` and `BriosaLogLevel`. The client validates scalar types, integer
ranges and command timeouts before dispatch. Cancelling an MP call while it
waits for admission prevents dispatch.

Client 0.5.3 requires `saReportTemplate` and all four relationship lists.
It also requires `boundingPoints` for `extractGeometryFromPointClouds`.

If a completion observer throws, the promise rejects with the same value.
The command has completed. Check the outcome before deciding whether to
repeat the operation. See the [release notes](https://github.com/spatialanalyzer/briosa-js/releases/tag/v0.5.3).

## Changes in Clients 0.5.1 and 0.5.2

Client 0.5.2 has the same API as 0.5.1 and works with the same servers.
It raises the HTTP/2 receive window from 65,535 bytes to 16 MiB on each stream
and on the shared connection. With clients 0.5.0 and 0.5.1, a call that
followed a large response on the same connection could occasionally receive no
reply, with Server 0.10.0 and with a Server 0.10.1 development build. The
observations are consistent with a
known HTTP/2 defect in ASP.NET Core 10.0.15,
which both servers ship. With one call at a time, the larger window leaves room
for the largest response the client accepts. Concurrent large responses share
the connection's window and can still have to wait. See the
[0.5.2 release notes](https://github.com/spatialanalyzer/briosa-js/releases/tag/v0.5.2).

Client 0.5.1 adds to 0.5.0 without changing its MP functions. With Server
0.10.1, it reads what that server adds. With Server 0.10.0, each addition
reports "not available".

- **Startup budget.** An omitted `startupTimeoutMs` grows to the server's
  published startup allowance plus 20 seconds, never below two minutes. A value
  you set is always the budget. See
  [Client Construction](./lifecycle.md#client-construction).
- **Server snapshot.** `lifecycleBounds` reports the server's lifecycle wait
  allowances, and `configuredSpatialAnalyzerInteractionMode` the
  SpatialAnalyzer interaction mode the server is configured to set. See
  [Server Snapshot and Capabilities](./lifecycle.md#server-snapshot-and-capabilities).
- **Policy denials.** `BriosaOperationError.policyDenial`, and the same detail
  on denied capabilities, says which policy step denied a call. Each capability
  lists its reviewed `requestOptions`. None of it changes an error's kind or a
  capability's admission.

## MP Commands

Browse **MP Commands** in the sidebar for operation signatures, defaults,
result types, and links to the corresponding gRPC contract and MP catalog.
The catalog's Current status describes server availability. Client package
versions and runtime validation are separate claims.

See [Release Status](/docs/releases) for product availability and validation limits.

### Operation Groups

A `BriosaClient` already exposes these groups as `constructionOperations`,
`gdtOperations`, `instrumentOperations`, `robotCalibrationApplianceNodeOperations`
and `robotOperations`. If you need to build a group from an existing client,
the package also exports these functions. Each group uses the supplied client.

```ts
export declare function createConstructionOperations(briosa: BriosaClient): ConstructionOperations;
export declare function createGdtOperations(briosa: BriosaClient): GdtOperations;
export declare function createInstrumentOperations(briosa: BriosaClient): InstrumentOperations;
export declare function createRobotCalibrationApplianceNodeOperations(
  briosa: BriosaClient,
): RobotCalibrationApplianceNodeOperations;
export declare function createRobotOperations(briosa: BriosaClient): RobotOperations;
```

## Exact Target

This section covers **SA 2026.1.0529.7**. Select [SA 2024.1.0508.5](/api/javascript/sa-2024.1.0508.5) for its released signatures and types.

## Selection and Value Types

See [Installation Selection and Discovery](./installation-selection.md) for server selection, [Server Snapshot and Capabilities](./lifecycle.md#server-snapshot-and-capabilities) for the capability snapshot, [MP Completion](./lifecycle.md#mp-completion) and [Operation Errors](./lifecycle.md#operation-errors) for MP outcomes and typed failures, and [MP Value Types](./value-types.md) for exact-target public values.
