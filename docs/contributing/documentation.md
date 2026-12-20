---
title: Contribute Documentation
---

# Contribute Documentation

Documentation work follows the same issue-driven workflow as the server:

1. start from a focused issue;
2. create `<issue-number>-<short-description>`;
3. ground released API claims in committed source, and ground **Unreleased** API
contracts in an explicitly reviewed implementation issue;
4. run `npm ci` and `npm run check` with Node.js 24; and
5. open a focused pull request.

## Choose the Right Section

- Add task-oriented product guidance to `docs/`
- Add server and protobuf reference material to `api/grpc/`
- Add client-specific reference material to `api/dotnet/`, `api/python/`, or
  `api/javascript/`
- Add SpatialAnalyzer (SA) command coverage, support status, rationale, and
  alternatives to `mp-command-catalog/`

Supported catalog entries should link to the API reference instead of
duplicating client usage guidance.

## Choose Markdown, MDX Components, or React

Start with plain Markdown (`.md`). On pages Docusaurus compiles as MDX, use
`<Steps>` for a numbered procedure or `<LinkCards>` for a grid of related
links. In API reference Markdown, use ordinary lists and links. Write a
standalone React component (`.tsx`) only when a page or widget needs custom
layout, build-time data imports, or client-side state and browser APIs that
Markdown cannot express.

### Plain Markdown

Use plain Markdown for guides, concepts, deployment instructions, release notes,
API snapshots, and Measurement Plan (MP) command catalog pages. Use Markdown for headings, lists,
fenced code blocks, and links. The site also supports pipe tables and
Docusaurus admonitions (`:::note`, `:::tip`, `:::warning`, and `:::caution`).

- **Example:** `docs/getting-started/prerequisites.md` is a plain Markdown guide
  with headings, a bullet list, a `:::warning` admonition, and links, with no
  imports or JSX.

A `.md` page compiled as MDX can also import a component, such as
`@theme/Tabs` and `@theme/TabItem` for multi-language code blocks in
`docs/getting-started/first-request.md`, or `CatalogFilter` in
`mp-command-catalog/commands/index.md`.

### Globally Registered Components

`src/theme/MDXComponents.tsx` registers `<Steps>` and `<LinkCards>` from
`src/components/Docs/index.tsx`. You can use them without an import in product
guides, MP command catalog pages, and Markdown pages under `src/pages/` that
Docusaurus compiles as MDX. The API reference plugin renders released snapshots
to HTML, so use ordinary Markdown lists in `api/` sources and their versioned
snapshots.

- `<Steps>` wraps a Markdown ordered list when step order matters. It renders
  each item as a numbered station along a vertical line.
- `<LinkCards>` wraps a Markdown unordered list of links. It renders each link
  as a destination card in a responsive grid.

Leave a blank line after the opening tag and before the closing tag so MDX
parses the Markdown list inside the wrapper.

- **Example:** `docs/getting-started/first-request.md` uses `<Steps>` for the
  direct gRPC startup sequence and `<LinkCards>` for the tutorial links:

```markdown
<Steps>

1. Start a compatible local Briosa server.
2. Call `StartSpatialAnalyzerSdk`.
3. Optionally call `LaunchSpatialAnalyzer` when it needs a fresh application.
4. Call `ConnectToSpatialAnalyzer` and require `ready_for_mp = true`.

</Steps>

<LinkCards>

- [.NET](https://github.com/spatialanalyzer/briosa-examples/tree/main/point-inspection/dotnet)
- [TypeScript](https://github.com/spatialanalyzer/briosa-examples/tree/main/point-inspection/typescript)
- [Python](https://github.com/spatialanalyzer/briosa-examples/tree/main/point-inspection/python)
- [Direct gRPC](https://github.com/spatialanalyzer/briosa-examples/tree/main/point-inspection/grpc)

</LinkCards>
```

### Standalone React Components

Write a React component under `src/pages/` or `src/components/` when a page or
widget requires:

- structured build-time data imports, such as reading version JSON files;
- custom full-width layout outside the standard docs article frame; or
- client-side state, effects, keyboard navigation, canvas or SVG rendering, or
  browser APIs such as `ResizeObserver`, `IntersectionObserver`, `localStorage`,
  or clipboard access.

Keep reusable user interface (UI) logic in TypeScript under `src/components/` rather than
defining components inline in Markdown.

- **Example:** `src/pages/api/index.tsx` is a standalone React page that imports
  the four `*_versions.json` files and `plugins/api-reference/targets.json` to
  render the `/api` product cards and version chips.

### Why the Homepage Stays in `src/components/Home/`

`src/pages/index.tsx` is a thin shell that wraps the Docusaurus `<Layout>`,
adds `WebSite` JSON-LD metadata, and composes eight section components from
`src/components/Home/`.

The homepage stays in React instead of MDX because its sections are interactive
and share browser-side motion and full-width layout logic:

- `Hero.tsx` runs a `<canvas>` point-cloud animation (`bladeScan.ts`), a tabbed
  install terminal with copy controls, and a Pause Motion toggle shared across
  the page through `runtime.ts` and `MotionRoot`.
- `LiveSession.tsx` steps through C#, Python, and TypeScript code using
  `requestAnimationFrame` and `IntersectionObserver` to drive a synchronized SVG
  viewport, tree, and console log.
- `Architecture.tsx` animates the request path in SVG (`photonFlow.ts`).
- `Catalog.tsx` lays out the interactive MP root-group SVG spectrum with
  `ResizeObserver`, `IntersectionObserver`, and arrow-key navigation.
- `Products.tsx`, `ExactTargets.tsx`, and `Closing.tsx` share the same
  full-width band layout and Scanline styling from `src/pages/index.module.css`.

The versions, exact targets, operation counts, gRPC service count, MP root-group
counts, and featured operations shown on the homepage live in
`src/components/Home/data.ts`, copied by hand from committed site pages rather
than generated. Those pages (`docs/releases.md`, `src/pages/install.md`, the MP
Command Catalog overviews and group hierarchy, and the current gRPC reference)
remain the source of truth. No check compares the copy with them, so update
`src/components/Home/data.ts` in the same change as any of those pages.

## Draft and Release API Contracts

Current defaults are Server **0.14.0**, .NET and JavaScript clients **0.8.0**, and Python client **0.7.0**. The first clients for Server 0.14.0 were .NET and JavaScript **0.7.0** and Python **0.6.0**, and each has its own snapshot. Servers 0.13.0 and 0.13.1 are schema-identical to 0.12.0, Server 0.11.0 is schema-identical to 0.10.2, and Servers 0.9.1 and 0.9.2 are schema-identical to 0.9.0. These servers share the earlier snapshots. JavaScript client 0.5.1 shares the public API and snapshot of 0.5.2. Working `api/` content is not published until snapshotted. Within each product version, existing source describes SA 2026 and `sa-2024.1.0508.5/` contains SA 2024. Product versions and exact targets are independent. The published reference for each SA target, such as `/api/grpc/sa-2024.1.0508.5/`, shows the newest release that documents that target. Each method's history page, such as `/api/grpc/analysis-operations/angle-between-line-and-plane`, shows every distinct contract that earlier releases published. Earlier releases keep their guide and group pages at `/api/<family>/sa-<target>/<release>/`. Release-qualified method addresses redirect to the current page or to the matching history revision.

## Keep the Build Within the Hosted Runner

Pull-request CI and the Cloudflare Workers deploy build the site on a standard
`ubuntu-latest` runner with 16 GB of memory. Each build job's summary reports
the peak resident memory of the build's Node processes against a 10 GiB
budget, plus the runner's total in use, and warns when the build exceeds the
budget. Check that figure on any change that adds pages, page data, or build
plugins.

The build stays within the budget because:

- API references render each SA target's current release in full, plus one
  history page per method. Earlier releases appear as history revisions, not as
  separate pages for every release and target.
- Former API addresses are static redirect documents written after the build,
  not client routes. Only releases listed in `compatibilityAddresses` in
  `plugins/api-reference/targets.json` get them, so new releases add none.
- Rspack's persistent cache is off (`future.faster.rspackPersistentCache:
  false`), because no workflow restores it.
- `scripts/build.mjs` runs at most two static-rendering workers and replaces a
  worker once its heap reaches 500 MB.

If the build approaches the budget, measure before changing settings. Lowering
the worker count alone did not reduce the peak when this was measured, because
the main process holds the route registry. Prefer reducing routes or per-page
data. A larger runner is a paid, organization-level change for the maintainers
to decide.

## Release Checklist

1. Verify published GitHub releases and package registries for both exact targets.
2. Compare tagged protobuf, runtime registration, capability policy, and handwritten client APIs; reconcile target-specific signatures, defaults, and values.
3. Update guides and every catalog representation without promoting validation claims.
4. Cut each product snapshot with its Docusaurus version command and update defaults. Do not add the new release to `compatibilityAddresses` in `plugins/api-reference/targets.json`; current references already have release-independent addresses.
   A server release that keeps the newest snapshot's protobuf and public API schemas gets no snapshot of its own; list it under `sameContract` in `plugins/api-reference/targets.json` so the reference names every server that serves that contract.
5. Run Node.js 24 `npm ci` and `npm run check`; verify the search-enabled build, current/historical routes, target navigation, and representative released-package examples.
6. After merge and deployment, verify live routes and refresh the Algolia crawler/index. Local checks do not refresh deployed search.

Do not present a source implementation as an available package.

Before cutting a reference, reconcile its contracts and availability against
the exact published product. Preserve unimplemented proposals as unavailable
and keep validation qualifications separate from release status. Then use the
standard versioning command for that API instance, with the actual release:

```powershell
npm run docusaurus docs:version:grpc <server-version>
npm run docusaurus docs:version:dotnet <dotnet-package-version>
npm run docusaurus docs:version:python <python-package-version>
npm run docusaurus docs:version:javascript <javascript-package-version>
```

Docusaurus copies the API source and sidebar into plugin-specific versioned
directories. Update the plugin's default version after a new release and verify
incoming links, version selectors, and search metadata. Apply factual corrections
to both the maintained snapshot and working source where they still apply.
Do not snapshot a client reference before its package is published, and do not
invent a separate whole-site version to represent several independent products.

## Review Checklist

- Does each released API claim match committed implementation? If the page is
  Unreleased, does it trace to the reviewed contract that the implementation issue
  must satisfy?
- Does catalog content follow the [MP Command Catalog Authoring Guide](./mp-command-catalog.md)
  without presenting planned or unsupported work as API?
- Is the exact SpatialAnalyzer target explicit where compatibility matters?
- Are runtime observations described as evidence rather than vendor guarantees?
- Are returned values, paths, credentials, licensed data, and proprietary text absent?
- Does the page preserve the independent-project disclaimer?
- Do page titles, section headings, navigation labels, and table headers use
  title case while preserving exact API identifiers and MP Editor labels?
- Do all links and assets work from the site root (`/`) at `https://briosa.dev/`?
- Is the page readable with keyboard navigation, high zoom, and reduced motion?

Edit links on each page open a change against this repository. Released
protocol and runtime corrections should begin in
[spatialanalyzer/briosa](https://github.com/spatialanalyzer/briosa). A reviewed
Unreleased API contract may begin here, but it must be implemented and verified
before that API documentation is snapshotted as a release.
