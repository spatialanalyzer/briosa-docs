# Briosa documentation

This repository contains the public documentation site for
[Briosa](https://github.com/spatialanalyzer/briosa), an open-source gRPC bridge
around the Hexagon SpatialAnalyzer SDK.

The site is built with [Docusaurus](https://docusaurus.io/) and published to
[briosa.dev](https://briosa.dev/).

## Local development

Use Node.js 24:

```powershell
npm ci
npm start
```

Build the same static output published to Cloudflare Workers Static Assets:

```powershell
npm run check
```

The site has these documentation collections:

- `docs/` contains product guidance, setup, concepts, deployment, and contributing information
- `api/grpc/` contains the versionable Briosa server and gRPC reference
- `api/dotnet/`, `api/python/`, and `api/javascript/` contain independently
  versionable client-library references
- `mp-command-catalog/` contains the complete exact-target SpatialAnalyzer MP catalog and support dispositions

Product guidance and the MP catalog use the native Docusaurus docs plugin.
The four API families share `plugins/api-reference`, which splits committed
release snapshots into static method pages and retains each target's saved MP
group hierarchy. The `/api` route helps users choose a reference family.

## Documentation Search

Global search uses the Algolia integration already supplied by the Docusaurus
classic preset. The shared header provides Search and Ctrl/Cmd+K; `/search`
provides the full result list across versions. The API context bar links to
Search All Versions; the header search prefers the active API context while
keeping other versions and general documentation discoverable.
The Command Index retains its independent group, status, and validation filters.

### Public Connection Settings

Set these three **GitHub Actions repository variables** together:

| Variable | Value |
| --- | --- |
| `ALGOLIA_APP_ID` | The approved Algolia application ID |
| `ALGOLIA_SEARCH_API_KEY` | A public search-only key restricted to the documentation index |
| `ALGOLIA_INDEX_NAME` | The exact index name configured in the crawler |

Both build workflows read these public variables. They become browser-visible
site configuration; never put an admin or crawler write key in them. PR builds
remain read-only, GitHub-hosted, and secret-free. Search is omitted while all
three values are unset, and incomplete configuration fails the build. This
allows the site to build during DocSearch onboarding without publishing a
nonfunctional Search button. Updating the variables requires a new site build.

For local development, set the same environment variables before `npm start`
or `npm run check`. Environment files are not automatically loaded by this
configuration. A production preview uses `npm run build` followed by
`npm run serve`; it queries the real hosted index when connection values exist.

### DocSearch Onboarding And Activation

1. A project maintainer applies for `https://briosa.dev/` through the
   [DocSearch onboarding process](https://docsearch.algolia.com/docs/who-can-apply/).
   Complete the provider's account, terms, eligibility, and domain-ownership
   verification steps. Algolia currently requires ownership verification within
   seven days of approval.
2. Create the documentation index and hosted crawler. Use
   [`search/algolia-crawler.cjs`](search/algolia-crawler.cjs) in the crawler editor,
   replacing `YOUR_APP_ID`, `YOUR_CRAWLER_API_KEY`, and **both** occurrences of
   `YOUR_INDEX_NAME` there. Keep the crawler key in Algolia; do not commit it.
   Preserve the existing crawler schedule and safety checks. Keep `new Crawler`
   at the beginning of the configuration and avoid optional chaining in the
   extractor: the hosted editor uses an older JavaScript parser.
3. Run a crawl and inspect sample records. The site's sitemap supplies routes;
   only public `briosa.dev` HTML is indexed. Use the crawler's schedule and
   trigger a recrawl after significant documentation changes.
4. Configure the index-restricted public search-only key and set the three
   repository variables. Rebuild and deploy through the Cloudflare Workers
   deployment workflow (`deploy-workers.yml`).
5. Verify real queries and keyboard navigation on the deployed site before
   closing [issue #46](https://github.com/spatialanalyzer/briosa-docs/issues/46).

`initialIndexSettings` only initializes a new index. When changing settings for
an existing index, apply the corresponding settings in Algolia as well as the
crawler change, then recrawl. Do not assume editing the template updates an
existing index's settings.

### Indexing Rules

The crawler uses the standard Docusaurus DocSearch helper for product guides
and landing pages. Static API method pages produce one primary contract record
per SA target (plus a secondary `First Call Walkthrough` record where present),
excluding repeated group-level `Execution Notes` boilerplate and decorative code
language bars, with explicit `api_family`, `api_release`, `api_family_release`,
`sa_target`, and `command_id` metadata alongside `language`, `version`, and
`docusaurus_tag`. API
guide pages index the page overview ahead of its sections, and `MP Value Types`
keeps individual type headings independently discoverable. API group indexes,
unavailable views, and legacy aliases do not create competing search records.
Historical contracts on method history pages remain indexed and faceted by
every release and SA target, ranked strictly below current documentation and
current API references.

Result tiers use DocSearch's descending `weight.pageRank` and `weight.level`
ordering: product guides and landing pages lead title matches, followed by
implemented (`Current`) MP catalog entries and API guides, current API method
pages (with earlier SA targets weighted equally to the latest target),
non-current catalog dispositions, and finally release history. Within a tier,
shorter titles rank ahead of longer variants rather than depending on DOM
heading order. `ranking` places `filters` after `exact` so API contextual
`optionalFilters` prefer the active API family, SA target, and release on
equally strong matches without letting body-text mentions outrank exact-title
product guides. When titles tie, product guides and the active reference earn
the same preference, so `weight.pageRank` puts the product guide first. For
example, `lifecycle` can lead to the general guide. Search for `Lifecycle Services`
or `BriosaClient Lifecycle` to find the corresponding API guide. A matching
method ranks ahead of a guide section. When two sections match equally,
the current API reference ranks ahead of the product guide. For example,
searching for `GetServerInfo` in the gRPC reference leads to Server Discovery
for the selected SA target. The catalog landing page outranks its authoring
guide, while individual catalog commands and explicitly selected earlier
contracts remain visible even though they are indexed as sections.
`attributeForDistinct` uses `distinct_key` so multi-command
catalog pages and `MP Value Types` retain distinct entries per anchor while
guides, API methods, and history pages deduplicate to one hit per page.

When updating an existing hosted Algolia index for these crawler changes
([issue #159](https://github.com/spatialanalyzer/briosa-docs/issues/159)),
apply the updated [`search/algolia-crawler.cjs`](search/algolia-crawler.cjs)
extractor **and** update the existing index's settings in the Algolia Dashboard
(`searchableAttributes`, `ranking`, `attributeForDistinct: "distinct_key"`,
`camelCaseAttributes`, `separatorsToIndex: "#"`, and `attributesForFaceting`),
because `initialIndexSettings` only initializes a new index. Then trigger a
full recrawl. Dropping redundant API method sub-section records reduces total
index records by roughly 40% (from ~41k to ~24k), which can trip the crawler's
`maxLostRecordsPercentage` safety check on the first run; verify the new record
count and approve or temporarily raise the threshold for that recrawl, then
restore the safety check. Local tests do not apply hosted changes. The sitemap
already supplies the canonical routes; JavaScript rendering is not required to
extract their contracts.

Canonical catalog sections produce one DocSearch record per existing command
anchor. The exact MP label is retained; breadcrumbs include the reviewed status,
SA target, and MP group. Nested command headings are supported. Older canonical
pages provide the target in their introduction and the reviewed group in their
summary table. Those values supply context only; table rows and exact-target
navigation pages never become additional command results. Missing or ambiguous
command context fails extraction instead of inventing a support claim.

The extractor removes duplicate command tables, filters, code-bar labels,
navigation, and page chrome. It excludes exact-target indexes, the aggregate
Command Index, query URLs, redirects, and noindex pages. Matching tokens
derived from MP labels and released API code identifiers allow
`GetWorkingDirectory`, `get_working_directory`, `ConstructPointInWorkingCoordinates`,
and `ConstructPointInWorkingCoordinatesAsync` to find their documented pages.
They do not merge lineages or create API identifiers. The hosted index is a
disposable search artifact, not a maintained catalog schema or protocol source.

`npm run check:search` checks the crawler against the built HTML, including
canonical-anchor coverage, duplicate results, status/target context, record size,
ranking tiers, code-identifier extraction, exclusions, and selectors across all
documentation instances. It runs within `npm run check` and both CI build jobs.
It does not call Algolia and cannot establish hosted ranking, typo tolerance,
crawler scheduling, or service availability.

### Live Verification

- Search for `construct a`, `construct a point`, `ConstructPointInWorkingCoordinates`,
  `ConstructPointInWorkingCoordinatesAsync`, `install`, `readiness`, `control center`,
  `GetWorkingDirectory`, `Get Working Directory`, `get_working_directory`,
  `Get i-th Collection Name`, `Value Types`, `PointName`, `C#`, and a
  punctuation-heavy label such as `Get GD&T Options`.
- Verify `construct a` surfaces multiple MP Catalog commands (including
  `Construct a Point in Working Coordinates` and `Construct a Point at line MidPoint`)
  and current API method pages rather than Release History revisions.
- Verify browsing an API reference prefers that API family, SA target, and
  current release on command searches while `install`, `readiness`, and
  `control center` still rank their product guides first.
- Verify all four API references and guides appear, and that command results
  open canonical anchors with accurate status and target context.
- Check the desktop and mobile Search controls, Ctrl/Cmd+K, arrows, Enter,
  Escape, focus return, empty results, and the Command Index recovery link.
- Check light and dark modes, zoom, and reduced-motion behavior. Inspect query
  errors and verify that old or excluded navigation pages do not reappear.

To disable global search, clear all three public variables and rebuild; the
normal site navigation and catalog filters remain available.

## Custom Domain and Deployment

The canonical site URL is `https://briosa.dev/`. Docusaurus uses
`url: 'https://briosa.dev'` and `baseUrl: '/'` so routes, assets, canonical links,
Open Graph URLs, and the generated sitemap use the domain root.
`static/robots.txt` advertises `https://briosa.dev/sitemap.xml`.

The domain is registered through Porkbun, DNS is managed through Cloudflare,
and **Cloudflare Workers Static Assets** (`briosa-docs`, configured in
[`wrangler.jsonc`](wrangler.jsonc)) hosts the site with a Cloudflare-managed
Custom Domain certificate. A minimal read-only `GET`/`HEAD` Worker script
([`workers/downloads-proxy.js`](workers/downloads-proxy.js)) handles
`/downloads` and `/downloads/*` against `https://objects.briosa.dev`, keeping
all documentation pages on the static asset path and adding `no-transform` so
edge HTML rewrites cannot alter verified download files.

A Cloudflare Single Redirect rule returns `301` from `https://www.briosa.dev/`
to `https://briosa.dev/`, preserving path and query string, backed by a proxied
`AAAA 100::` placeholder record.

The [`deploy-workers.yml`](.github/workflows/deploy-workers.yml) workflow
builds `build/` on Node.js 24 and deploys it to `briosa-docs` when changes
reach `main`, using a `main`-restricted `cloudflare-workers` GitHub environment
and an account-owned `Individual Workers Editor` token scoped strictly to
`briosa-docs`. Custom domains stay managed in Cloudflare (omitted from
`wrangler.jsonc`) so CI deploys require no Zone permissions and cannot overwrite
hostnames.

After deployment, verify the homepage, a documentation article, API reference,
MP catalog, `/sitemap.xml`, `/robots.txt`, `www` redirect, and `/downloads`
endpoints with `node scripts/verify-hosting.mjs --mode workers`.

### Site Size

Docs CI and the Cloudflare Workers deploy report the built site's manifest size
and path-collision checks in the job summary with
`node scripts/report-build-size.mjs build`. The report excludes Wrangler
control files and `.assetsignore` entries so the count matches the uploaded
asset manifest. It measures total manifest files against Cloudflare Workers
Paid's 100,000-file limit (80,000-file warning budget), largest file against
the 25 MiB per-file limit (20 MiB warning budget), and total size against a
1,500 MB project warning budget ([issue #146](https://github.com/spatialanalyzer/briosa-docs/issues/146)).
Run the same command after `npm run build` to measure locally. The shared
stylesheet carries the theme toggle artwork so it can paint with the page.

### Build Memory

The production build has a [15-minute and 10,240 MB budget](https://github.com/spatialanalyzer/briosa-docs/issues/94).
Both build workflows sample the combined resident memory of the Node processes
every second and report the peak in the job summary. Exceeding the memory
budget produces a warning.

- `plugins/api-reference/index.cjs` limits Rspack's JSON export tracking to
  top-level keys in both bundles. Pages look up their data by path, so the
  bundler can skip tracking over 3 million nested keys in the API data.
  In two Windows builds with search disabled and the same dependencies, the
  peak fell from 10,940 MB to 8,206 MB. All 53,333 output files were identical.
- `docusaurus.config.ts` turns off Rspack's persistent cache.
- `scripts/build.mjs` uses up to two rendering workers and replaces a worker
  when its heap passes 500 MB. Set `DOCUSAURUS_SSG_WORKER_THREAD_COUNT` to
  change the worker count or `DOCUSAURUS_SSG_WORKER_THREAD_RECYCLER_MAX_MEMORY`
  to change the threshold in bytes.

To compare builds locally, start each run in a clean checkout with Node.js 24,
`npm ci` and the same [search settings](#public-connection-settings). Run
`npm run build` and sum the resident memory of its Node processes every second.
Use `DOCUSAURUS_PERF_LOGGER=true` to see the time and JavaScript heap for each
phase. Heap figures exclude Rspack's native memory. The build script returns
Docusaurus's exit code, including failures during configuration, bundling,
rendering and link checks.

### Rollback

Cloudflare Workers retains recent Worker versions, so a bad deployment can be
reverted immediately with `npx wrangler rollback --env=""` (or from the
Cloudflare dashboard under **Workers & Pages → `briosa-docs` → Deployments**),
followed by a revert PR on `main`.

Domain ownership, renewal, recovery, and monitoring work is tracked separately
in [issue #9](https://github.com/spatialanalyzer/briosa-docs/issues/9).

## Site Branding

The site uses the approved Caliper b identity from
[`briosa-brand@v2.2.0`](https://github.com/spatialanalyzer/briosa-brand/tree/v2.2.0).
Committed artwork, the original Inter font, licenses, and provenance live in
[`static/brand/`](static/brand/README.md).

`src/css/scanline/tokens.css` maps the brand's theme tokens to the documentation theme.
Light mode uses clean-room pages with white panels, ink text and headings, and
link-blue links. Dark mode uses void pages with navy panels, light ink text,
and cyan links, including the navbar and mobile menu. The hero and footer use
inverse artwork on a deep navy band in both themes. Status colors retain their
distinct meanings. The navbar and API cards select the supplied color or
inverse artwork for the active theme. Keep cyan off light backgrounds for
ordinary text; links use the link blue.
`src/theme/prism.ts` provides matching syntax colors with readable contrast.

Use restrained borders, generous spacing, visible keyboard focus, and no
required animation. Verify the homepage, an article, API reference, and catalog
in both themes and at mobile widths when changing shared styles.

## API reference versions

The product guide and MP command catalog are intentionally unversioned. Each
API reference follows the release history of the product it documents. Cut a
reference snapshot only when that product release is ready to publish:

```powershell
npm run docusaurus docs:version:grpc <server-version>
npm run docusaurus docs:version:dotnet <dotnet-package-version>
npm run docusaurus docs:version:python <python-package-version>
npm run docusaurus docs:version:javascript <javascript-package-version>
```

Current defaults are Server **0.14.0**, .NET and JavaScript clients **0.8.0**,
and Python client **0.7.0**. The first clients for Server 0.14.0 were .NET and
JavaScript **0.7.0** and Python **0.6.0**, and each has its own snapshot. The
Server **0.12.0** snapshot also covers Servers **0.13.0** and **0.13.1**, which
serve the same schemas. The 0.10.2 snapshot covers Server 0.11.0, and the 0.9.0
snapshot covers Servers 0.9.1 and 0.9.2. JavaScript client 0.5.1 uses the 0.5.2
snapshot because their APIs are equal. Working `api/` content is not published
until snapshotted. The custom API plugin delegates
these commands to Docusaurus's snapshot implementation and records the
snapshot's default SA target in `plugins/api-reference/targets.json`.
Set `workingDefault` there before cutting a release for a new target; never
relabel an existing snapshot. Other exact targets remain in `sa-<target>/`
source folders. Its `compatibilityAddresses` list records the releases whose
release-qualified and pre-redesign addresses were published; only those get
redirect documents. Never add a release cut after release-independent
addresses, so the redirect set does not grow. This file describes publication
layout, not protocol support.

### API Routes And Authoring

Each SpatialAnalyzer target has a stable reference address, such as
`/api/grpc/sa-2024.1.0508.5/analysis-operations/angle-between-line-and-plane#request-parameters`,
that shows the newest Briosa release documenting that target. Readers building
for an earlier SpatialAnalyzer choose it at `/api/<family>`. Every method page
opens with a SpatialAnalyzer Compatibility table. Each method also has an
indexed history page, `/api/<family>/<group>/<method>`, that shows each
distinct contract once, with the releases and targets that published it and
an anchor per release/SA pair (for example `#release-0.7.0-sa-2024.1.0508.5`).
Earlier releases keep their guides and group notes at
`/api/<family>/sa-<target>/<release>/`.

Release-qualified method addresses, pre-redesign group URLs, and command
fragments are static redirect documents written after the build, not client
routes. They are excluded from the sitemap, carry a canonical link and
no-JavaScript fallback links, and honor fragments and a remembered SA target.
Keeping them out of the route table is what keeps the build within a hosted
runner's memory. Unknown fragments display a recovery message.

Dotted SA-target and release roots include directory-index fallbacks for static hosting. Use
`npm run serve` to preview the build; the wrapper handles dotted version
directories that Docusaurus's default preview server mistakes for files.

API navigation uses the standard Docusaurus sidebar components, with scoped
controls for command filtering and longer method lists. The sidebar link and
category items in `src/theme/DocSidebarItem` are ejected from Docusaurus 3.10.2
only to drop unused theme class names and shorten local class names, which
saves about 53 MB across the API pages. Compare them with the upstream
components when upgrading. All desktop tables of contents share `src/theme/TOC`
and `src/css/toc.css` across API, guide, and catalog pages. Keep those shared
components consistent when adjusting navigation styles.

The SA selector stores the explicit preference locally; following an exact
URL sets the current browsing context without overriding that saved default.
Both take precedence over the default target for a short entry URL. Storage
failure does not prevent exact-URL navigation. The browser URL pins the current
SA target, release, and section for copying or sharing. Version Differences
provides ordinary links that work without JavaScript.

Keep authoring contracts in the existing grouped Markdown snapshots and
working sources. The renderer creates individual pages at build time, batches
their data by group, and shares the layout across all four families. It
preserves signatures, defaults, qualifications, shared types, and examples.
Existing canonical catalog links supply reviewed command anchors where
present; old heading anchors remain migration aliases. Do not merge renamed
or superseded identities or change a published command slug without reviewed
lineage evidence and retained aliases. The catalog itself is unchanged.
Older JavaScript aggregate `Functions` sections lack per-method lineage links;
their individual references retain a `functions/<function-name>` identity.
They are not automatically merged into newer catalog-linked commands merely
because a spelling resembles a newer function.

Explicit "No released signature is available" placeholders and methods absent
from a target render unavailable views with links to other references. They
are excluded from search and the sitemap; their historical contracts remain
indexable. Absence from a Briosa API snapshot never establishes that SA
removed a command. Document an SA removal only with reviewed evidence.

`tests/api-reference.test.cjs` checks every migrated contract and shared code
block, stable anchors, target-only methods, first-call walkthroughs, and legacy
links. Release, search, and SEO checks verify the built routes and metadata.
Browser checks must also exercise target persistence, shared links, release
switching, Back/Forward, mobile navigation, and keyboard access.

`tests/api-reference-working.test.cjs` also checks that the JavaScript
reference documents each method under the owner that the released client gives
it: an operation group, `BriosaClient`, or the package. It compares every
JavaScript snapshot, and the working reference, with an owner map that
`scripts/javascript-owner-maps.mjs` builds from that release's briosa-js tag.
When you cut a JavaScript snapshot for a new client release, build its map:

```powershell
node scripts/javascript-owner-maps.mjs <briosa-js checkout> <javascript-package-version>
```

The check reads the code blocks in the JavaScript reference against the
declaration forms that
[`tests/javascript-owner-maps/README.md`](tests/javascript-owner-maps/README.md)
lists, along with the forms it does not read. That README also explains the
maps, the working pin, and the recorded documentation errors that
https://github.com/spatialanalyzer/briosa-docs/issues/152 corrects.

## Release Checklist

1. Verify published GitHub releases and package registries for both exact targets.
2. Compare tagged protobuf, runtime registration, capability policy, and handwritten client APIs; reconcile target-specific signatures, defaults, and values.
3. Update guides and every catalog representation without promoting validation claims.
4. Cut each product snapshot with its Docusaurus version command and update defaults. Do not add the new release to `compatibilityAddresses` in `plugins/api-reference/targets.json`; current references already have release-independent addresses.
   For a JavaScript client release, build its owner map with `scripts/javascript-owner-maps.mjs` and set `release` in `tests/javascript-owner-maps/working.json` when the working reference moves to it.
5. Run Node.js 24 `npm ci` and `npm run check`; verify the search-enabled build, current/historical routes, target navigation, and representative released-package examples.
6. After merge and deployment, verify live routes and refresh the Algolia crawler/index. Local checks do not refresh deployed search.


## Search Engine Discovery

`static/robots.txt` allows crawling and advertises the generated sitemap.
Submit `https://briosa.dev/sitemap.xml` in the Google Search Console domain
property after the first deployment and verify that its status is successful.
Use URL Inspection for the homepage, introduction, installation guide, first
request, API overview, and MP catalog. Request indexing for new or changed
entry pages after verifying that the live URL can be indexed. A submission
does not guarantee indexing or ranking; allow time for Google to process it.

The docs metadata theme adds API language context to search titles while
preserving MP headings, sidebar labels, and stable anchors. The breadcrumb
wrapper normalizes overview URLs to the site's slash policy. The internal
search page stays crawlable so Google can read its `noindex` directive, and it
is excluded from the sitemap. Algolia's crawler configuration controls only
on-site search and does not control Google indexing.

`npm run check:seo` checks the built HTML, canonical and breadcrumb URLs,
unique titles, site identity, social image, and search indexing policy. Run
`npm run check` with all three public `ALGOLIA_*` variables to validate the
search-enabled production site. The CI and deployment workflows run these
checks using repository variables, without secrets.

Review Search Console coverage and branded and SpatialAnalyzer-related
impressions after changes have been processed. Keep exact-target catalog
indexes and canonical command sections intact; do not replace useful
version-specific content with blanket redirects or canonical links.

## Documentation boundary

The [Briosa server repository](https://github.com/spatialanalyzer/briosa) is the
source of truth for protobuf contracts, supported operations, runtime behavior,
and exact SpatialAnalyzer target compatibility. This repository explains that
surface; it must not define or broaden it.

SpatialAnalyzer and the SA SDK are Hexagon products. Briosa is an independent
open-source project and is not affiliated with, endorsed by, or supported by
Hexagon. A separately installed and licensed SpatialAnalyzer environment is
required for useful MP execution.

## License

Documentation source and site code are licensed under Apache-2.0. See
[LICENSE](LICENSE).
