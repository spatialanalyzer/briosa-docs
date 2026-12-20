---
title: Match Your SpatialAnalyzer Release
description: Choose the Briosa distribution built for your exact SpatialAnalyzer release.
---

# Match Briosa to Your SpatialAnalyzer Release

Every Briosa server distribution is built for one exact SpatialAnalyzer
release. Choosing the matching distribution is the most important compatibility
rule when setting up Briosa.

:::tip[The Simple Rule]

Your Briosa server, SpatialAnalyzer (SA) software development kit (SDK), and
running SpatialAnalyzer application must all match the same exact release.

:::

## Why Exact Matching Matters

SpatialAnalyzer Measurement Plan (MP) commands and their SDK bindings can change between releases.
A command may gain an input, return a different value, move to another group,
or behave differently even when its name stays familiar.

An exact Briosa target gives you:

- MP command contracts reviewed for your SpatialAnalyzer release
- Predictable inputs, outputs, defaults, and error behavior
- Documentation that matches the product running on your workstation
- Protection from accidentally automating a different installed release

Briosa does not guess that a nearby version is compatible or silently fall
back to another installation. If it cannot establish an exact match, it keeps
MP commands unavailable rather than risk running them against the wrong
environment.

## What You Need to Do

<Steps>

1. Confirm the exact SpatialAnalyzer release you intend to use
2. Install that release and its matching SA SDK
3. Use the Briosa distribution built for the same release
4. Start Briosa's disconnected SDK generation
5. Start the matching application yourself or ask Briosa to launch it
6. Connect only after the intended application is the eligible SDK target

</Steps>

For the first-party client libraries, the client-managed startup flow is
able to select and launch the correct local Briosa distribution for you. It
does not require your application to put a SpatialAnalyzer version into every
MP command call.

## Using Several SpatialAnalyzer Releases on One Machine

You may install multiple SpatialAnalyzer releases and their matching Briosa
distributions on the same workstation, but the installation order matters.

Windows keeps one active registration for the SA SDK COM server. Installing a
SpatialAnalyzer release replaces that registration instead of adding another
release alongside it. If you install an older SpatialAnalyzer release last,
Windows may therefore activate its older SDK even when you start a newer
SpatialAnalyzer application.

Newer SA SDK releases are currently designed to remain compatible with older
SpatialAnalyzer releases. That makes a multi-version workstation possible when
the latest installed SDK remains registered. Briosa does not yet treat this
backward compatibility as an exact-target match, however. Its current safety
checks require the activated SDK and the running SpatialAnalyzer application to
match the selected Briosa target.

:::caution[Check the Registered SDK Before Switching Releases]

Until Briosa has a reviewed cross-version SDK compatibility policy, switching
between exact targets may require repairing or re-registering the matching SA
SDK. Do not assume that starting a different SpatialAnalyzer application also
changes the SDK registered with Windows.

:::

Each running Briosa server still works with only one exact release and one
active SpatialAnalyzer instance at a time.

Clients 0.2.0 and later add
[per-application installation selection](../deployment/installation-selection).
An SA 2026 application and an SA 2024 application can independently discover
their matching compatible distributions. This does not change the registered
SDK or establish concurrent execution readiness.

When you want to switch releases:

<Steps>

1. Stop the current SDK generation
2. Confirm that Windows is using the SDK required by the target
3. Stop the current exact-target Briosa server and start the matching distribution
4. Start a new disconnected SDK generation
5. Start the intended SpatialAnalyzer release or ask that Briosa server to launch it
6. Connect the SDK and require exact-match readiness

</Steps>

If several SpatialAnalyzer instances or SDK clients have been open, follow the
[clean startup guidance](../getting-started/prerequisites#use-a-clean-sdk-ownership-state)
before reconnecting.

## What Happens When Something Does Not Match?

Briosa checks version evidence before it makes MP commands available. Starting
with **Server 0.12.0** on both targets (`2026.1.0529.7` and `2024.1.0508.5`),
the server reads both the activated SA SDK's version and (during the readiness
probe, currently **Provisional**) the connected SpatialAnalyzer application's
version at run time. Runtime evidence takes precedence over any saved value; a
saved value in
[Control Center's Connection setup](../deployment/control-center#set-up-version-evidence)
or server configuration is an optional fallback used only when runtime evidence
is unavailable (for example, unrecognized version text). On **Servers 0.10.x and
0.11.0**, the server reads only the activated SDK at run time, and an operator
must confirm the connected SpatialAnalyzer version before MP commands can run
(see the
[health and discovery guide](https://github.com/spatialanalyzer/briosa/blob/v0.14.0/targets/2026.1.0529.7/docs/operations/health-and-discovery.md#operator-attestation-when-runtime-evidence-is-unavailable)).

When the activated SA SDK version or the connected SpatialAnalyzer version is
missing or does not match the server's exact target:

- Briosa remains available for status and diagnostic information
- MP commands remain unavailable
- The client reports that connection or readiness could not be established
- No command is sent merely to test whether the mismatched combination happens
  to work

Select the correct Briosa distribution or application, supply fallback version
evidence only when runtime verification is unavailable (or on Servers 0.10.x
and 0.11.0), correct the SDK registration or SA startup order when necessary,
replace the SDK if required, and then connect it.

## Why the Version Stays Out of Your Command Calls

The SpatialAnalyzer release belongs to the installed Briosa distribution, not
to each MP method name. Your application calls familiar operations such as
`GetWorkingDirectory` without adding a release number to the call.

This keeps application code recognizable and consistent while Briosa handles
the release-specific implementation behind the client library.

## Released Targets

For SA `2024.1.0508.5` and `2026.1.0529.7`, pair Server 0.14.0 with .NET
0.8.0, Python 0.7.0 or JavaScript/TypeScript 0.8.0 in a new application.
.NET 0.7.0, Python 0.6.0 and JavaScript/TypeScript 0.7.0 also work with it
and send object references. If you keep Server 0.13.1, use .NET 0.6.0, Python 0.5.3 or JavaScript/TypeScript 0.6.0.
Client 0.4.0 keeps using Server 0.9.x. See [installation selection](/docs/deployment/installation-selection)
to maintain separate application environments.

| SA Release | gRPC Reference | MP Command Catalog |
| --- | --- | --- |
| 2024.1.0508.5 | [SA 2024 API](/api/grpc/sa-2024.1.0508.5) | [SA 2024 commands](/mp-command-catalog/2024.1.0508.5/overview) |
| 2026.1.0529.7 | [SA 2026 API](/api/grpc/sa-2026.1.0529.7) | [SA 2026 commands](/mp-command-catalog/2026.1.0529.7/overview) |

For the underlying readiness checks, see
[Readiness is more than connection](./readiness). The authoritative target
implementation lives in the
[Briosa server repository](https://github.com/spatialanalyzer/briosa/tree/v0.14.0/targets).
