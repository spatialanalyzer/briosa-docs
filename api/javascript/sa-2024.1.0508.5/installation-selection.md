---
title: Installation Selection and Discovery
description: Client 0.8.0 server selectors, inert discovery, selection reports, and startup failures for SA 2024.1.0508.5.
---

# Installation Selection and Discovery

[SA 2026.1.0529.7](/api/javascript/installation-selection) · [SA 2024.1.0508.5](/api/javascript/sa-2024.1.0508.5/installation-selection)

These APIs are documented for client **0.8.0**. Import them from the same exact-target package as the client. Discovery reads local installation evidence without launching the server, SDK, or SpatialAnalyzer. It does not prove runtime readiness. For the running server's capability snapshot, see [Server Snapshot and Capabilities](./lifecycle.md#server-snapshot-and-capabilities).

## Discovery and Resolution

```ts
export const InstallationScope = Object.freeze({
  machine: 'machine',
  user: 'user',
  portable: 'portable',
} as const);
export type InstallationScope =
  (typeof InstallationScope)[keyof typeof InstallationScope];

export declare function discoverInstallations(
  selection?: BriosaServerSelection,
): Promise<BriosaDiscoveryReport>;

export declare function resolveInstallation(
  selection?: BriosaServerSelection,
  signal?: AbortSignal,
  platform?: DiscoveryPlatform,
): Promise<BriosaInstallation>;
```

Pass an `AbortSignal` as the second argument to cancel resolution, for example
`await resolveInstallation(undefined, controller.signal)`. If the signal
is already aborted, the promise rejects with the abort reason before
discovery reads any installation records. Leave the third argument unset.
The [resolver](https://github.com/spatialanalyzer/briosa-js/blob/v0.8.0/targets/2024.1.0508.5/src/serverDiscovery.ts#L283)
uses it for testing. The package does not export `DiscoveryPlatform`.

Discovery returns structurally valid installations, diagnostics for rejected or inaccessible locations, the selected compatible installation if one exists, and a selection failure code otherwise. A discovered installation is not necessarily eligible. Resolve returns the selected installation or raises `BriosaStartupError` with the selection code. Invalid selector values raise `TypeError`.

## Selection Model

Set `serverSelection` on `BriosaStartOptions`; its default is `{}`. Executable path and installation ID are mutually exclusive. On Windows, use an absolute local path with a drive letter for the server executable, package-store search roots and an explicit SA executable. The client rejects UNC paths and paths relative to the current drive. Version constraints must be valid semantic versions; minimum is inclusive and maximum is exclusive. Exclusions remove individual versions. Scope lists must be nonempty and contain only machine, user, or portable.

Without constraints the client considers all three scopes, excludes prereleases, and chooses the highest compatible stable release. Exclusion and search-root lists default to empty. Prerelease and legacy environment override flags default to false. An invalid explicit selection fails without fallback. Search roots identify package stores containing the committed products layout, not arbitrary executable directories. Elevated automatic selection only admits protected machine installations.

Client 0.8.0 requires Server 0.14.0 with compatibility 4.1 or a later revision
of 4 for its exact SA target. Before launch, the client checks that the
installation matches the target and declares support for this client. It
checks the running server again during discovery. An explicit version,
installation ID or executable path must pass the same checks. Discovery
reports `server-installation-incompatible` when only `0.14.0-dev.2`, which
declares 4.0, or Servers 0.13.1 and earlier are available, and `start()`
raises `BriosaStartupError` with that code.

| Client | Compatible Servers |
| --- | --- |
| 0.8.0 | 0.14.0 |
| 0.7.0 | 0.14.0 and `0.14.0-dev.2` |
| 0.5.0 through 0.6.0 | 0.10.0, 0.10.1, 0.10.2, 0.11.0, 0.12.0, 0.13.0 and 0.13.1 |
| 0.4.0 | 0.9.x |

Client 0.7.0 accepts revision 0 or later of compatibility major 4.
Its `CollectionObjectName` inputs cannot name an event, a TCP fixture or another item-only type.

The servers install side by side, so applications on different client versions
can share a machine. A patch update to the server keeps the same clients
working. A minor update may require a client upgrade. A version number alone
does not make an installation eligible.

On a fresh start, automatic selection removes incompatible installations and
then chooses the newest stable release that remains. If Servers 0.13.1 and
0.14.0 are both installed, Client 0.8.0 selects 0.14.0. Prerelease servers
such as `0.14.0-dev.4` need `allowPrerelease: true`, even when you pin the
version or path. Generated artifacts use the protocol checkpoint
`0.14.0-dev.4`. Runtime selection uses the installation's compatibility
declaration.
A local `0.14.0-dev.3` checkpoint declares 4.1 with only the TCP fixture
changes. A revision check cannot detect that, so use
`0.14.0-dev.4` or a later build of the final sources.

`BRIOSA_SERVER_PATH` is ignored unless the legacy override flag is enabled and no direct selector is supplied. Prefer per-application selection. The chosen installation stays fixed for the session and recovery. Startup checks the live server identity against the selected evidence before SDK or SA activity; server-client compatibility never bypasses exact-target checks, policy, ownership, or readiness.

### `BriosaServerSelection`

```ts
export interface BriosaServerSelection {
  readonly executablePath?: string;
  readonly installationId?: string;
  readonly version?: string;
  readonly minimumVersion?: string;
  readonly maximumVersionExclusive?: string;
  readonly excludedVersions?: readonly string[];
  readonly searchRoots?: readonly string[];
  readonly allowedScopes?: readonly InstallationScope[];
  readonly allowPrerelease?: boolean;
  readonly useLegacyEnvironmentOverride?: boolean;
  readonly spatialAnalyzerExecutablePath?: string;
}
```

### `BriosaInstallation`

```ts
export interface BriosaInstallation {
  readonly installationId: string;
  readonly executablePath: string;
  readonly version: string;
  readonly sourceRevision: string;
  readonly spatialAnalyzerTarget: string;
  readonly runtimeIdentifier: string;
  readonly contractMajor: number;
  readonly contractRevision: number;
  readonly manifestSha256: string;
  readonly scope: InstallationScope;
}
```

### `BriosaDiscoveryDiagnostic`

```ts
export interface BriosaDiscoveryDiagnostic {
  readonly path: string;
  readonly code: string;
}
```

### `BriosaDiscoveryReport`

```ts
export interface BriosaDiscoveryReport {
  readonly installations: readonly BriosaInstallation[];
  readonly diagnostics: readonly BriosaDiscoveryDiagnostic[];
  readonly selected: BriosaInstallation | null;
  readonly diagnosticCode: string | null;
}
```

## Startup Failures

An explicit `executablePath` always has `portable` scope, including a path
inside a package store. If `allowedScopes` excludes `portable`, selection fails
with `server-installation-incompatible`. Use `installationId` to preserve the
store's scope. Elevated discovery reports `server-installation-unprotected`
for an installation that fails its protection check. If every diagnostic
reports that failure and no candidate remains, the report uses that code.

The client rechecks its selection immediately before launch. A changed
installation raises `BriosaStartupError` with `server-installation-changed`.
If the server exits during discovery, the exit code determines the diagnostic.

| Server Exit Code | Startup Diagnostic |
| --- | --- |
| 2 | `server-configuration-invalid` |
| 3 | `server-endpoint-bind-failed` |
| Other | `server-process-exited` |

Server 0.14.0 uses exit 2 for invalid settings and exit 3 when it cannot
bind its endpoint.

## Inspect a Selection Without Starting SA

```ts
import { discoverInstallations } from "briosa";

const report = await discoverInstallations({ minimumVersion: "0.14.0" });
for (const diagnostic of report.diagnostics) console.log(diagnostic.code);
console.log(report.selected?.version ?? report.diagnosticCode);
```

Diagnostic paths are explicitly requested local data. Avoid publishing them in logs or support reports. See [Installation Selection](/docs/deployment/installation-selection) and [Diagnostics](/docs/deployment/diagnostics) for deployment guidance.

[Released Source](https://github.com/spatialanalyzer/briosa-js/blob/v0.8.0/targets/2024.1.0508.5/src/installationModels.ts)
