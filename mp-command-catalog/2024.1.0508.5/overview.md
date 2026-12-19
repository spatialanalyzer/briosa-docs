---
title: SA 2024.1.0508.5 Catalog
description: Reviewed MP commands and released Briosa support for SpatialAnalyzer 2024.1.0508.5.
---

# SA 2024.1.0508.5 Catalog

This catalog documents **1,283 captured MP commands** across **79 command groups
and subgroups** in SpatialAnalyzer 2024.1.0508.5. Each command links to a canonical
entry with its exact-target group, disposition, signature, and reviewed differences.

For Server **0.14.0** on this target, use .NET or JavaScript/TypeScript
**0.8.0** or Python **0.7.0** for typed item references. The earlier .NET and
JavaScript/TypeScript **0.7.0** and Python **0.6.0** clients also work with
this server. See [Release Status](/docs/releases#server-0140) for migration
guidance and the earlier Server 0.13.1 pairing.

[Browse the exact-target gRPC reference](/api/grpc/sa-2024.1.0508.5), [.NET reference](/api/dotnet/sa-2024.1.0508.5), [Python reference](/api/python/sa-2024.1.0508.5), or [JavaScript/TypeScript reference](/api/javascript/sa-2024.1.0508.5).

<div className="catalog-quicklinks">

- [Browse the SpatialAnalyzer group hierarchy](./group-hierarchy.md)
- [Search the 2024 command index](/mp-command-catalog/commands?target=2024.1.0508.5)
- [Read the version differences and review notes](./review-notes.md)
- [Understand command statuses](../overview.md#how-to-read-status)

</div>

## Reviewed Dispositions

| Status | Commands | Meaning for This Target |
| --- | ---: | --- |
| <span className="catalog-status catalog-status--current">Current</span> | 987 | Implemented in Server 0.14.0. Runtime admission and readiness apply. |
| <span className="catalog-status catalog-status--excluded">Excluded</span> | 179 | Existing product or workflow rationale also applies to 2024. |
| <span className="catalog-status catalog-status--sdk-unavailable">SDK Unavailable</span> | 75 | No complete reviewed useful SDK mapping is available. |
| <span className="catalog-status catalog-status--uncommitted">Uncommitted</span> | 42 | Retained for reference, with no release commitment. |

The review matched every captured command to an existing canonical entry and
carried forward applicable 2026 decisions. Version differences were reviewed
individually or as a shared binding family. Repeated names remain separate when
their groups identify different commands, including the two `Save` commands.

## Signature and Validation Scope

The canonical entries identify narrower 2024 signatures and choices, changed
argument labels, and SDK mapping limitations. A 2026 API link or default is not
a promise of the same 2024 API. Exported sample values alone do not establish
defaults or omission behavior.

Released support was reconciled with the Server 0.7.0 protobuf, handwritten
operation registration, and capability source; Server 0.9.2 registers the same
996 operations, Server 0.10.0 registers 987 of them after removing
nine, and Servers 0.10.1, 0.10.2, 0.11.0, 0.12.0, 0.13.0, 0.13.1 and 0.14.0 register the same 987. A separate limited local licensed
smoke test covered six read-only operations; it did not validate all 987 operations.
Existing At Risk qualifications remain visible; fixture,
equipment, interaction, and external-software needs carry forward to the 2024
implementation. See [Release Status](/docs/releases) for the current v0.x
validation policy.

## Coverage

The catalog covers the complete supplied 2024 command-step capture. It does not
infer 2024 availability for commands known only from the 2026 catalog, and it
does not claim that an absent export proves a command absent from SpatialAnalyzer.
Private exports and vendor implementation are not distributed with these pages.
