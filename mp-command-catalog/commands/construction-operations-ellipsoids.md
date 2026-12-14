---
title: Construction Operations / Ellipsoids Commands
description: Canonical MP command dispositions for the Construction Operations / Ellipsoids subgroup.
toc_max_heading_level: 2
---

import CatalogFilter from '@site/src/components/CatalogFilter';

# Construction Operations / Ellipsoids Commands

This entry covers the command observed under **Construction Operations →
Ellipsoids** in SA 2026.1.0529.7.

<p>Choose an SA target to filter command availability. The summary follows the selected target; each command below records its target-specific status.</p>

<div className="catalog-context-grid">
  <div><span>Reviewed Commands</span><strong>1</strong></div>
  <div><span>Current Server Operations</span><strong>1</strong></div>
  <div><span>Uncommitted or Next</span><strong>0</strong></div>
  <div><span>Excluded or Unavailable</span><strong>0</strong></div>
</div>

<CatalogFilter showTargetFilter scopedGroup="Construction Operations / Ellipsoids" />

<table className="catalog-command-table">
<thead><tr><th>MP Command</th><th>Status</th><th>Validation</th></tr></thead>
<tbody>
<tr data-target="2026.1.0529.7" data-command="Construct Ellipsoid" data-group="Construction Operations / Ellipsoids" data-status="current" data-validation="at-risk-fixture-validation-required">
  <td><a href="#construct-ellipsoid">Construct Ellipsoid</a></td><td><span className="catalog-status catalog-status--current">Current</span></td><td>At Risk — fixture validation required</td>
</tr>
<tr data-command="Construct Ellipsoid" data-group="Construction Operations / Ellipsoids" data-status="current" data-validation="at-risk-no-2024-runtime-validation" data-target="2024.1.0508.5" hidden>
  <td><a href="#construct-ellipsoid">Construct Ellipsoid</a></td>
  <td><span className="catalog-status catalog-status--current">Current</span></td>
  <td>At Risk — no 2024 runtime validation</td>
</tr>
</tbody>
</table>

## Construct Ellipsoid

<div className="catalog-target-contexts">
<div className="catalog-target-context" data-target="2026.1.0529.7" data-status="current" data-group="Construction Operations / Ellipsoids" data-validation="at-risk-fixture-validation-required">
  <strong>SA 2026.1.0529.7</strong> <span className="catalog-status catalog-status--current">Current</span>
  <span className="catalog-target-group">Construction Operations / Ellipsoids</span>
  <span className="catalog-target-validation">At Risk — fixture validation required</span>
</div>
<div className="catalog-target-context" data-target="2024.1.0508.5" data-status="current" data-group="Construction Operations / Ellipsoids" data-validation="at-risk-no-2024-runtime-validation">
  <strong>SA 2024.1.0508.5</strong> <span className="catalog-status catalog-status--current">Current</span>
  <span className="catalog-target-group">Construction Operations / Ellipsoids</span>
  <span className="catalog-target-validation">At Risk — no 2024 runtime validation</span>
</div>
</div>

<p>SA 2024 Released References: [gRPC](/api/grpc/sa-2024.1.0508.5/construction-operations-ellipsoids#construct-ellipsoid) · [.NET](/api/dotnet/sa-2024.1.0508.5/construction-operations-ellipsoids#construct-ellipsoid) · [Python](/api/python/sa-2024.1.0508.5/construction-operations-ellipsoids#construct-ellipsoid) · [JavaScript/TypeScript](/api/javascript/sa-2024.1.0508.5/construction-operations-ellipsoids#construct-ellipsoid)</p>

<details className="catalog-target-review">
<summary>SA 2024.1.0508.5: Signature and Disposition</summary>

Released in Briosa Server 0.7.0 for SA 2024.1.0508.5. Runtime validation remains separately qualified below.

The MP inputs, outputs, and choices match the 2026 counterpart. Its disposition rationale also applies to 2024.

Collection-object inputs use the [2024 collection/name binding](/mp-command-catalog/2024.1.0508.5/review-notes#collection-object-bindings).

**Captured 2024 Argument Signature**

| Direction | Exact MP Argument | Argument Kind |
| --- | --- | --- |
| Input | `Ellipse Name` | Collection Object Name |
| Input | `X-Axis Radius` | Double |
| Input | `Y-Axis Radius` | Double |
| Input | `Z-Axis Radius` | Double |
| Input | `Magnification` | Double |
| Input | `Uncertainty Ellipsoid?` | Boolean |
| Input | `Transform in Working Coordinates` | Transform |
| Input | `Ellipse Color` | Color |

</details>

<p className="catalog-reference-scope">SA 2026.1.0529.7 · See the gRPC reference below for required inputs and defaults.</p>

| Direction | Exact MP Argument | MP Type | MP Editor Default |
| --- | --- | --- | --- |
| Input | `Ellipse Name` | Collection Object Name | Empty ellipsoid identity |
| Input | `X-Axis Radius` | Double | 5 |
| Input | `Y-Axis Radius` | Double | 4 |
| Input | `Z-Axis Radius` | Double | 3 |
| Input | `Magnification` | Double | 1 |
| Input | `Uncertainty Ellipsoid?` | Boolean | false |
| Input | `Transform in Working Coordinates` | Transform | Identity |
| Input | `Ellipse Color` | Color | RGB 255, 0, 255 |

The MP argument `Ellipse Name` names the new Ellipsoid. Supply the transform
explicitly, even for the identity transform. The SA 2026 MP editor shows
magenta. Server 0.13.1 uses magenta when `ellipse_color` is absent.
Server 0.13.0 uses red. Supply the color explicitly to get the same
result on both versions.

[gRPC](/api/grpc/sa-2026.1.0529.7/construction-operations-ellipsoids/construct-ellipsoid) · [.NET](/api/dotnet/sa-2026.1.0529.7/construction-operations-ellipsoids/construct-ellipsoid) · [Python](/api/python/sa-2026.1.0529.7/construction-operations-ellipsoids/construct-ellipsoid) · [JavaScript](/api/javascript/sa-2026.1.0529.7/construction-operations-ellipsoids/construct-ellipsoid)
