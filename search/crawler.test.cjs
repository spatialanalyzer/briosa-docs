const {readFileSync, readdirSync} = require('node:fs');
const {join} = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {test} = require('node:test');
const {load} = require('cheerio');

const crawlerSource = readFileSync(join(__dirname, 'algolia-crawler.cjs'), 'utf8');
let config;
vm.runInNewContext(crawlerSource, {
  Crawler: function (value) { config = value; },
});
const extract = config.actions[0].recordExtractor;
const settings = config.initialIndexSettings.YOUR_INDEX_NAME;
const currentRelease = Object.fromEntries(
  ['grpc', 'dotnet', 'python', 'javascript'].map((family) => [
    family, JSON.parse(readFileSync(join(__dirname, '..', `${family}_versions.json`), 'utf8'))[0],
  ]),
);
const html = (route) => readFileSync(join(__dirname, '..', 'build', `${route}.html`), 'utf8');
const run = (route, helpers) => extract({
  $: load(html(route)), url: new URL(`https://briosa.dev/${route}`), helpers,
});

const families = ['grpc', 'dotnet', 'python', 'javascript'];
const targets = ['2024.1.0508.5', '2026.1.0529.7'];
const builtCurrent = JSON.parse(
  readFileSync(join(__dirname, '..', '.docusaurus', 'globalData.json'), 'utf8'),
)['briosa-api-reference'].default.current;
// Product guide headings as the DocSearch helper records them, read from the built page.
const guide = (route) => {
  const $ = load(html(route));
  const page = `https://briosa.dev/${route}`;
  return extract({$, url: new URL(page), helpers: {
    docsearch: ({recordProps}) => ['lvl1', 'lvl2', 'lvl3'].flatMap((type, depth) =>
      $(recordProps[type]).toArray().map((heading, position) => ({
        type, url: type === 'lvl1' ? page : `${page}#${$(heading).attr('id')}`, url_without_anchor: page,
        docusaurus_tag: $('meta[name="docsearch:docusaurus_tag"]').attr('content'),
        hierarchy: {lvl0: recordProps.lvl0.defaultValue, [type]: $(heading).text().trim()},
        weight: {level: 90 - depth * 10, position},
      }))),
  }});
};
// Every current and historical record of one command, in all four references.
const contracts = (command) => families.flatMap((family) => [
  ...targets.flatMap((target) => run(`api/${family}/sa-${target}/${command}`)),
  ...run(`api/${family}/${command}`),
]);
const earlierReleases = (family, target) => readdirSync(join(__dirname, '..', 'build', 'api', family, `sa-${target}`))
  .filter((name) => /^\d+\.\d+\.\d+\.html$/.test(name)).map((name) => name.slice(0, -5));
// Records that hold every word of the query in their title or a spelling. The
// hosted criteria before `filters` are assumed tied and are not simulated here.
const words = (value) => value.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
const matching = (records, query) => records.filter((record) => {
  const own = new Set([record.title, ...record.search_terms].flatMap(words));
  return words(query).every((word) => own.has(word));
});
// Each clause adds the best score among its alternatives. A filter scores one
// unless it names a score. Any other syntax fails instead of scoring zero.
const filterScore = (record, optionalFilters = []) => {
  const score = (filter) => {
    const syntax = typeof filter === 'string' && filter.match(/^([a-z_]+):([^\s:<>]+)(?:<score=([1-9]\d*)>)?$/);
    assert.ok(syntax && settings.attributesForFaceting.includes(syntax[1]), `unsupported optional filter: ${JSON.stringify(filter)}`);
    return [record[syntax[1]]].flat().includes(syntax[2]) ? Number(syntax[3] ?? 1) : 0;
  };
  return optionalFilters.reduce((total, clause) => {
    assert.ok(clause.length, 'empty optional filter clause');
    return total + Math.max(...[clause].flat().map(score));
  }, 0);
};
// The `filters` and `custom` criteria, then one result per distinct key.
const rank = (records, optionalFilters) => {
  const seen = new Set();
  return records
    .map((record, index) => ({record, score: filterScore(record, optionalFilters), index}))
    .sort((a, b) =>
      (b.score - a.score) ||
      (b.record.weight.pageRank - a.record.weight.pageRank) ||
      (b.record.weight.level - a.record.weight.level) ||
      (a.record.weight.position - b.record.weight.position) ||
      (a.index - b.index),
    )
    .map(({record}) => record)
    .filter((record) => !seen.has(record.distinct_key) && seen.add(record.distinct_key));
};

test('crawler template stays compatible with the hosted Algolia editor and ranking rules', () => {
  assert.match(crawlerSource, /^new Crawler\(\{/);
  assert.doesNotMatch(crawlerSource, /\?\./, 'hosted crawler parser rejects optional chaining');
  assert.doesNotMatch(crawlerSource, /\?\?/, 'hosted crawler parser rejects nullish coalescing');
  assert.equal(settings.attributeForDistinct, 'distinct_key');
  assert.equal(settings.searchableAttributes[0], 'title,search_terms');
  assert.ok(settings.attributesForFaceting.includes('api_family_release'));
  assert.ok(settings.ranking.indexOf('exact') < settings.ranking.indexOf('filters'));
  assert.ok(settings.ranking.indexOf('filters') < settings.ranking.indexOf('custom'));
  assert.equal(settings.separatorsToIndex, '#');
  let substituted;
  vm.runInNewContext(crawlerSource.replaceAll('YOUR_INDEX_NAME', 'Briosa Documentation Website'), {
    Crawler: function (value) { substituted = value; },
  });
  assert.equal(substituted.actions[0].indexName, 'Briosa Documentation Website');
  assert.ok(substituted.initialIndexSettings['Briosa Documentation Website']);
});

test('each published canonical command produces one anchored record with reviewed context', () => {
  const directory = join(__dirname, '..', 'build', 'mp-command-catalog', 'commands');
  const urls = new Set();
  for (const file of readdirSync(directory).filter((name) => name.endsWith('.html') && name !== 'index.html')) {
    const route = `mp-command-catalog/commands/${file.slice(0, -5)}`;
    const $ = load(html(route));
    const records = run(route);
    assert.ok(records.length > 0, route);
    for (const record of records) {
      assert.ok(!urls.has(record.url), `duplicate: ${record.url}`);
      urls.add(record.url);
      assert.ok($('article :header[id]').toArray().some((h) => $(h).attr('id') === record.anchor));
      assert.equal(record.title, record.hierarchy.lvl2);
      assert.equal(record.distinct_key, record.url);
      assert.match(record.hierarchy.lvl1, / · SA \d/);
      assert.equal(record.docusaurus_tag, 'docs-catalog-current');
      assert.equal(record.weight.level, 85);
      assert.equal(record.weight.position, record.title.length);
      assert.ok(Buffer.byteLength(JSON.stringify(record)) < 10000, `oversized: ${record.url}`);
    }
  }
  const index = load(html('mp-command-catalog/commands'));
  const indexUrls = new Set(index('.catalog-command-table tbody a').toArray()
    .map((a) => new URL(index(a).attr('href'), 'https://briosa.dev').href));
  assert.deepEqual([...urls].sort(), [...indexUrls].sort());
});

test('MP label, code spelling, status priority, and clean text are retained without DOM-order bias', () => {
  const fileOps = run('mp-command-catalog/commands/file-operations');
  const record = fileOps.find((r) => r.anchor === 'get-working-directory');
  assert.equal(record.hierarchy.lvl2, 'Get Working Directory');
  assert.equal(record.title, 'Get Working Directory');
  assert.equal(record.hierarchy.lvl1, 'Current · SA 2026.1.0529.7 · File Operations | Current · SA 2024.1.0508.5 · File Operations');
  assert.ok(record.search_terms.includes('getworkingdirectory'));
  assert.ok(record.search_terms.includes('get_working_directory'));
  assert.ok(!record.content.includes('Get XML Attribute'));
  assert.equal(fileOps.filter((r) => r.anchor === 'get-working-directory').length, 1);

  const points = run('mp-command-catalog/commands/construction-operations-points-and-groups');
  const vectors = run('mp-command-catalog/commands/construction-operations-vectors-and-vector-groups');
  const workingCoords = points.find((r) => r.anchor === 'construct-a-point-in-working-coordinates');
  const lineMidPoint = points.find((r) => r.anchor === 'construct-a-point-at-line-midpoint');
  const groupCompare = vectors.find((r) => r.anchor === 'construct-a-vector-group---group-to-group-compare');
  const excludedVector = vectors.find((r) => r.anchor === 'make-a-vector-from-doubles');
  assert.ok(workingCoords && lineMidPoint && groupCompare && excludedVector);
  assert.equal(workingCoords.weight.pageRank, 20);
  assert.equal(lineMidPoint.weight.pageRank, 20);
  assert.equal(groupCompare.weight.pageRank, 20);
  assert.ok(workingCoords.weight.pageRank > excludedVector.weight.pageRank);
  assert.ok(lineMidPoint.weight.position < groupCompare.weight.position);
  assert.ok(workingCoords.weight.position < groupCompare.weight.position);
  assert.ok(lineMidPoint.search_terms.includes('construct_a_point_at_line_midpoint'));
  assert.doesNotMatch(workingCoords.content, /DispositionReleased|InputPoint Name/);
});

test('navigation indexes, filtered views and redirect documents produce no records', () => {
  for (const path of [
    '/downloads/keys/public.pem', '/assets/js/main.js',
    '/mp-command-catalog/2026.1.0529.7/file-operations',
    '/mp-command-catalog/2024.1.0508.5/file-operations',
    '/mp-command-catalog/2027.1.0001.0/file-operations',
    '/mp-command-catalog/commands', '/mp-command-catalog/commands/',
    '/mp-command-catalog/commands/index', '/search', '/404.html',
    '/mp-command-catalog/commands/file-operations?q=directory',
  ]) {
    assert.equal(extract({$: load('<main><h1>Ignore</h1></main>'),
      url: new URL(`https://briosa.dev${path}`)}).length, 0, path);
  }
  assert.equal(extract({$: load('<meta http-equiv="refresh" content="0;url=/api">'),
    url: new URL('https://briosa.dev/old-url')}).length, 0);
});

test('target context keeps differing dispositions separate in one command record', () => {
  const records = run('mp-command-catalog/commands/instrument-operations');
  const record = records.find((r) => r.anchor === 'scan-cad-faces');
  assert.ok(record);
  assert.match(record.hierarchy.lvl1, /Current · SA 2026\.1\.0529\.7/);
  assert.match(record.hierarchy.lvl1, /SDK Unavailable · SA 2024\.1\.0508\.5/);
  assert.equal(record.weight.pageRank, 20);
  assert.equal(records.filter((r) => r.anchor === 'scan-cad-faces').length, 1);
  const cribSheet = run('mp-command-catalog/commands/instrument-operations-crib-sheet-operations')
    .find((r) => r.anchor === 'run-crib-sheet');
  assert.match(cribSheet.hierarchy.lvl1, /Next · SA 2026\.1\.0529\.7/);
  assert.match(cribSheet.hierarchy.lvl1, /Current · SA 2024\.1\.0508\.5/);
  assert.equal(cribSheet.weight.pageRank, 20);
});

test('missing, mismatched, or duplicate target claims cannot enter search', () => {
  const route = 'mp-command-catalog/commands/construction-operations-bsplines';
  for (const mutate of [
    ($, context) => context.removeAttr('data-target'),
    ($, context) => context.removeAttr('data-status'),
    ($, context) => context.attr('data-status', 'next'),
    ($, context) => context.find('.catalog-status').remove(),
    ($, context) => context.after(context.clone()),
  ]) {
    const $ = load(html(route));
    const context = $('#construct-b-spline-from-points').nextUntil('h2')
      .find('.catalog-target-context[data-target="2024.1.0508.5"]').first();
    assert.equal(context.length, 1);
    mutate($, context);
    assert.throws(() => extract({$, url: new URL(`https://briosa.dev/${route}`)}),
      /Missing or ambiguous reviewed command context/);
  }
});

test('the command index preserves one disposition per command and exact target', () => {
  const $ = load(html('mp-command-catalog/commands'));
  const contexts = new Set();
  const statuses2024 = {};
  for (const node of $('.catalog-command-table tbody tr').toArray()) {
    const row = $(node);
    const target = row.attr('data-target');
    const href = row.find('a').attr('href');
    const key = `${target}:${href}`;
    assert.ok(!contexts.has(key), key);
    contexts.add(key);
    assert.ok(['2026.1.0529.7', '2024.1.0508.5'].includes(target));
    if (target === '2024.1.0508.5') {
      const status = row.attr('data-status');
      statuses2024[status] = (statuses2024[status] || 0) + 1;
      assert.ok(row.attr('hidden') !== undefined, href);
    }
  }
  // Servers 0.10.0 through 0.14.0 register 987 SA 2024 operations. Server 0.10.0 retired nine.
  assert.equal(statuses2024.current, 987);
  assert.equal(statuses2024.excluded, 179);
  assert.equal(statuses2024.uncommitted, 42);
  assert.equal(statuses2024.next, undefined);
  assert.ok(statuses2024['sdk-unavailable'] > 0);
});

test('product guides and landing pages use DocSearch selectors with page-level distinct keys and guide tiers', () => {
  for (const route of ['index', 'install', 'api', 'api/dotnet', 'docs/intro', 'docs/server-0-10-and-client-0-5-migration']) {
    let called = false;
    const $ = load(html(route));
    const urlPath = route.replace(/(^|\/)index$/, '');
    const pageUrl = `https://briosa.dev/${urlPath}`.replace(/\/$/, '') || 'https://briosa.dev';
    const records = extract({
      $, url: new URL(`https://briosa.dev/${urlPath}`),
      helpers: {docsearch(options) {
        called = true;
        assert.ok($(options.recordProps.lvl1).length, route);
        assert.ok($(options.recordProps.content).length, route);
        assert.equal($('nav, .catalog-command-table, .catalog-filter').length, 0);
        const h1 = $(options.recordProps.lvl1).first().text().trim();
        return [
          {
            objectID: `0-${pageUrl}`, url: pageUrl, url_without_anchor: pageUrl, type: 'lvl1',
            hierarchy: {lvl0: options.recordProps.lvl0.defaultValue, lvl1: h1, lvl2: null},
            weight: {pageRank: 0, level: 90, position: 0},
          },
          {
            objectID: `1-${pageUrl}`, url: `${pageUrl}#body`, url_without_anchor: pageUrl, type: 'content',
            hierarchy: {lvl0: options.recordProps.lvl0.defaultValue, lvl1: h1, lvl2: 'Section'},
            content: 'Body text', weight: {pageRank: 0, level: 0, position: 2},
          },
        ];
      }},
    });
    assert.ok(called, route);
    assert.equal(records[0].distinct_key, pageUrl);
    assert.equal(records[1].distinct_key, pageUrl);
    assert.equal(records[0].weight.pageRank, route === 'index' ? 25 : 30);
    assert.equal(records[1].title, null);
    assert.equal(records[1].search_terms.length, 0);
    if (route === 'api/dotnet') {
      assert.ok(records[0].search_terms.includes('c#'));
      assert.ok(records[0].search_terms.includes('csharp'));
    }
  }
  assert.equal(run('docs/contract-major-3-migration/index').length, 0, 'old migration URL redirect produces no search records');
});

test('API methods emit one clean contract record per target with real code spellings and no boilerplate spam', () => {
  for (const family of ['grpc', 'dotnet', 'python', 'javascript']) {
    for (const target of ['2024.1.0508.5', '2026.1.0529.7']) {
      const release = currentRelease[family];
      const previous = family === 'grpc' ? '0.9.0' : '0.4.0';
      const route = `api/${family}/sa-${target}/construction-operations-points-and-groups/construct-a-point-in-working-coordinates`;
      const records = run(route);
      assert.equal(run(`api/${family}/sa-${target}/${previous}/analysis-operations/angle-between-line-and-plane`).length, 0);
      assert.equal(records.length, 1, route);
      const [record] = records;
      assert.equal(record.type, 'lvl1');
      assert.equal(record.title, 'Construct a Point in Working Coordinates');
      assert.equal(record.distinct_key, `https://briosa.dev/${route}`);
      assert.equal(record.sa_target, target);
      assert.equal(record.api_release, release);
      assert.equal(record.api_family, family);
      assert.equal(record.api_family_release, `${family}-${release}`);
      assert.equal(record.url, `https://briosa.dev/${route}`);
      assert.equal(record.weight.pageRank, 15);
      assert.equal(record.weight.level, 80);
      assert.equal(record.weight.position, record.title.length);
      assert.ok(record.search_terms.includes('constructapointinworkingcoordinates'));
      assert.ok(record.search_terms.includes('constructpointinworkingcoordinates'), `${family} missing actual code identifier`);
      assert.ok(record.search_terms.includes('construct_point_in_working_coordinates'), `${family} missing snake_case code identifier`);
      if (family === 'dotnet') {
        assert.ok(record.search_terms.includes('constructpointinworkingcoordinatesasync'));
      }
      assert.notEqual(record.content, 'MP Catalog · gRPC Contract');
      assert.ok(!record.content.startsWith('Admission Profiles:'), `${family} snippet should lead with signature/RPC`);
      assert.doesNotMatch(record.content, /C#public|Pythonasync|TypeScriptexport/);
      assert.ok(!record.content.includes('Execution Notes'));
      assert.ok(Buffer.byteLength(JSON.stringify(record)) < 10000);
    }
  }
  const walkthrough = run('api/grpc/sa-2026.1.0529.7/file-operations/get-working-directory');
  assert.equal(walkthrough.length, 2);
  assert.equal(walkthrough[0].type, 'lvl1');
  assert.equal(walkthrough[1].anchor, 'first-call-walkthrough');
  assert.equal(walkthrough[1].distinct_key, walkthrough[0].distinct_key);
  assert.ok(walkthrough[0].weight.pageRank > walkthrough[1].weight.pageRank);
  assert.equal(run('api/grpc/analysis-operations').length, 0);
  assert.equal(run('api/grpc/sa-2024.1.0508.5/instrument-operations-crib-sheet-operations/run-crib-sheet').length, 1);
  assert.equal(run('api/grpc/sa-2026.1.0529.7/instrument-operations-crib-sheet-operations/run-crib-sheet').length, 0);
});

test('API guides outrank their sections and keep value types independently searchable', () => {
  const connect = run('api/dotnet/sa-2026.1.0529.7/connect-to-spatial-analyzer');
  assert.ok(connect.length > 1);
  assert.equal(connect[0].type, 'lvl1');
  assert.equal(connect[0].title, 'ConnectToSpatialAnalyzerAsync');
  assert.ok(connect[0].search_terms.includes('connecttospatialanalyzer'));
  assert.ok(connect[0].search_terms.includes('connect_to_spatial_analyzer'));
  assert.ok(connect[0].weight.pageRank > connect[1].weight.pageRank);
  assert.ok(connect[0].weight.level > connect[1].weight.level);
  assert.equal(connect[1].distinct_key, connect[0].distinct_key);
  assert.ok(!connect[1].search_terms.includes('connecttospatialanalyzer'));

  const valueTypes = run('api/dotnet/sa-2026.1.0529.7/value-types');
  assert.equal(valueTypes[0].title, 'MP Value Types');
  const pointName = valueTypes.find((r) => r.anchor === 'pointname');
  assert.ok(pointName);
  assert.equal(pointName.title, 'PointName');
  assert.equal(pointName.distinct_key, pointName.url);
  assert.ok(pointName.search_terms.includes('pointname'));
  assert.ok(!pointName.search_terms.includes('mpvaluetypes'));
  assert.ok(valueTypes[0].weight.pageRank > pointName.weight.pageRank);
  assert.ok(valueTypes[0].weight.level > pointName.weight.level);
});

test('API history records stay findable by release and SA target while ranking strictly below current docs', () => {
  const records = run('api/grpc/instrument-operations-crib-sheet-operations/run-crib-sheet');
  const currentMethod = run('api/grpc/sa-2024.1.0508.5/instrument-operations-crib-sheet-operations/run-crib-sheet')[0];
  assert.ok(records.length > 0);
  for (const record of records) {
    assert.match(record.url, /^https:\/\/briosa\.dev\/api\/grpc\/instrument-operations-crib-sheet-operations\/run-crib-sheet#revision-\d+$/);
    assert.equal(record.distinct_key, 'https://briosa.dev/api/grpc/instrument-operations-crib-sheet-operations/run-crib-sheet');
    assert.equal(record.title, 'Run Crib Sheet');
    assert.match(record.hierarchy.lvl1, /Run Crib Sheet · Release History/);
    assert.ok(Array.isArray(record.sa_target) && record.sa_target.length > 0);
    assert.ok(Array.isArray(record.api_release) && record.api_release.length > 0);
    assert.ok(record.weight.pageRank < currentMethod.weight.pageRank);
    assert.ok(record.weight.level < currentMethod.weight.level);
    assert.ok(Buffer.byteLength(JSON.stringify(record)) < 10000);
  }
  assert.ok(records.some((record) => record.sa_target.includes('2024.1.0508.5') && record.api_release.includes('0.7.0') && record.api_family_release.includes('grpc-0.7.0')));
  const ids = records.map((record) => record.objectID);
  assert.equal(new Set(ids).size, ids.length);
});

test('TCP fixture search keeps the item and earlier object signatures in separate revisions', () => {
  for (const [family, item, object] of [
    ['grpc', '0.14.0', '0.12.0'],
    ['dotnet', '0.8.0', '0.7.0'],
    ['javascript', '0.8.0', '0.7.0'],
    ['python', '0.7.0', '0.6.0'],
  ]) {
    const history = run(`api/${family}/instrument-operations/construct-tcp-fixture`);
    for (const target of ['2024.1.0508.5', '2026.1.0529.7']) {
      const revision = (version) => {
        const matches = history.filter((r) => r.sa_target.includes(target)
          && r.api_family_release.includes(`${family}-${version}`));
        assert.equal(matches.length, 1, `${family} ${version} ${target}`);
        return matches[0].content;
      };
      assert.match(revision(item), /CollectionItemName/);
      assert.match(revision(object), /CollectionObjectName/);
      assert.doesNotMatch(revision(object), /CollectionItemName/);
    }
  }
});

test('language-scoped identifier extraction covers declare functions, nested C# generics, and avoids Python call noise', () => {
  const jsCurrent = run('api/javascript/sa-2026.1.0529.7/view-control/set-sas-window-state')[0];
  assert.ok(jsCurrent.search_terms.includes('setsawindowstate'), 'current JS export declare function missing');
  assert.ok(jsCurrent.search_terms.includes('set_sa_window_state'));
  const jsHistory = run('api/javascript/view-control/set-sas-window-state');
  assert.ok(jsHistory.length >= 2);
  for (const rev of jsHistory) {
    assert.ok(rev.search_terms.includes('setsawindowstate'), `${rev.anchor} missing setSaWindowState`);
    assert.ok(jsCurrent.weight.pageRank > rev.weight.pageRank);
  }

  const dotnetCurrent = run('api/dotnet/sa-2026.1.0529.7/construction-operations-bsplines/construct-b-splines-from-surfaces')[0];
  assert.ok(dotnetCurrent.search_terms.includes('constructbsplinesfromsurfacesasync'), 'nested generic Task return type missing');
  assert.ok(dotnetCurrent.search_terms.includes('constructbsplinesfromsurfaces'));
  const dotnetHistory = run('api/dotnet/construction-operations-bsplines/construct-b-splines-from-surfaces');
  assert.ok(dotnetHistory.length >= 1);
  assert.ok(dotnetHistory.every((rev) => rev.search_terms.includes('constructbsplinesfromsurfacesasync')));

  const pythonExampleHistory = run('api/python/construction-operations-points-and-groups/example');
  assert.ok(pythonExampleHistory.length >= 1);
  assert.ok(pythonExampleHistory.every((rev) => !rev.search_terms.includes('print')));

  const syntheticPython = extract({
    $: load(`<html><head>
      <meta name="briosa:api-family" content="python">
      <meta name="briosa:api-release" content="0.5.1">
      <meta name="briosa:sa-target" content="2026.1.0529.7">
      <meta name="briosa:command-id" content="utility-operations/sample-op">
      <meta name="briosa:page-kind" content="method">
    </head><body><article><h1>Sample Op</h1><div class="api-contract">
      <h2 id="signature">Signature</h2>
      <div class="api-code" data-language="python"><pre><code class="language-python">async def sample_op():
    print("debug")
</code></pre></div>
    </div></article></body></html>`),
    url: new URL('https://briosa.dev/api/python/sa-2026.1.0529.7/utility-operations/sample-op'),
  })[0];
  assert.ok(syntheticPython.search_terms.includes('sample_op'));
  assert.ok(!syntheticPython.search_terms.includes('print'), 'Python body call must not enter search_terms');

  const syntheticTs = extract({
    $: load(`<html><head>
      <meta name="briosa:api-family" content="javascript">
      <meta name="briosa:api-release" content="0.5.2">
      <meta name="briosa:sa-target" content="2026.1.0529.7">
      <meta name="briosa:command-id" content="utility-operations/sample-ts">
      <meta name="briosa:page-kind" content="method">
    </head><body><article><h1>Sample TS</h1><div class="api-contract">
      <h2 id="signature">Signature</h2>
      <div class="api-code" data-language="ts"><pre><code class="language-ts">export interface SampleOps {
  firstCall(opts?: { timeoutMs?: number }): Promise&lt;void&gt;;
  secondCall(): Promise&lt;void&gt;;
}
helperCall();
</code></pre></div>
    </div></article></body></html>`),
    url: new URL('https://briosa.dev/api/javascript/sa-2026.1.0529.7/utility-operations/sample-ts'),
  })[0];
  assert.ok(syntheticTs.search_terms.includes('firstcall'));
  assert.ok(syntheticTs.search_terms.includes('secondcall'));
  assert.ok(!syntheticTs.search_terms.includes('helpercall'), 'top-level call outside interface must not enter search_terms');
});

test('UTF-8 byte-budget trimming keeps full searchable contracts under 10 KB and caps multibyte records safely', () => {
  const directCad = run('api/grpc/sa-2026.1.0529.7/file-operations/direct-cad-access')[0];
  assert.ok(directCad.content.includes('surface_normals_mode'));
  assert.ok(directCad.content.includes('MP qualifier: 1 or 2.'));
  assert.ok(directCad.content.includes('cad_file_units'));
  assert.ok(Buffer.byteLength(JSON.stringify(directCad), 'utf8') < 10000);

  const longest = run('api/grpc/sa-2026.1.0529.7/robot-operations/set-robotmachine-model-link-parameters')[0];
  assert.ok(Buffer.byteLength(JSON.stringify(longest), 'utf8') < 10000);

  const multibyteBmp = extract({
    $: load(`<html><head>
      <meta name="briosa:api-family" content="grpc">
      <meta name="briosa:api-release" content="0.10.2">
      <meta name="briosa:sa-target" content="2026.1.0529.7">
      <meta name="briosa:command-id" content="file-operations/multibyte-bmp-test">
      <meta name="briosa:page-kind" content="method">
    </head><body><article><h1>Multibyte BMP Test</h1><div class="api-contract">
      <p>${'—'.repeat(3500)}</p>
    </div></article></body></html>`),
    url: new URL('https://briosa.dev/api/grpc/sa-2026.1.0529.7/file-operations/multibyte-bmp-test'),
  })[0];
  const bmpBytes = Buffer.byteLength(JSON.stringify(multibyteBmp), 'utf8');
  assert.ok(bmpBytes < 10000, `multibyte BMP record exceeded 10 KB: ${bmpBytes}`);
  assert.ok(multibyteBmp.content.length < 3500);

  const emojiPayload = `x${'😀'.repeat(3000)}`;
  const multibyteEmoji = extract({
    $: load(`<html><head>
      <meta name="briosa:api-family" content="grpc">
      <meta name="briosa:api-release" content="0.10.2">
      <meta name="briosa:sa-target" content="2026.1.0529.7">
      <meta name="briosa:command-id" content="file-operations/multibyte-emoji-test">
      <meta name="briosa:page-kind" content="method">
    </head><body><article><h1>Multibyte Emoji Test</h1><div class="api-contract">
      <p>${emojiPayload}</p>
    </div></article></body></html>`),
    url: new URL('https://briosa.dev/api/grpc/sa-2026.1.0529.7/file-operations/multibyte-emoji-test'),
  })[0];
  const emojiBytes = Buffer.byteLength(JSON.stringify(multibyteEmoji), 'utf8');
  assert.ok(emojiBytes < 10000, `multibyte emoji record exceeded 10 KB: ${emojiBytes}`);
  assert.ok(emojiBytes > 8000, `expected emoji cutoff near byte budget, got ${emojiBytes}`);
  assert.ok(multibyteEmoji.content.length < emojiPayload.length);
  assert.ok(multibyteEmoji.content.endsWith('😀'), 'cutoff should end on a complete emoji surrogate pair');
  const withoutPairs = multibyteEmoji.content.replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, '');
  assert.doesNotMatch(withoutPairs, /[\uD800-\uDFFF]/, 'trimmed content must not contain lone surrogates');
});

test('modal grouping for "construct a" surfaces MP Catalog and current APIs from both / and API routes', async () => {
  const {searchFilters} = await import('../src/components/ApiReference/context.ts');
  const searchBarSource = readFileSync(join(__dirname, '..', 'src', 'theme', 'SearchBar', 'index.tsx'), 'utf8');
  const hitsPerPage = Number(searchBarSource.match(/hitsPerPage:\s*(\d+)/)[1]);
  const maxResultsPerGroup = Number(searchBarSource.match(/maxResultsPerGroup=\{(\d+)\}/)[1]);

  const catalogRoutes = [
    'mp-command-catalog/commands/construction-operations-points-and-groups',
    'mp-command-catalog/commands/construction-operations-vectors-and-vector-groups',
  ];
  const allRecords = [];
  const constructSlugs = [];
  for (const route of catalogRoutes) {
    const group = route.split('/').pop();
    for (const record of run(route)) {
      if (record.title.toLowerCase().startsWith('construct a ')) {
        allRecords.push(record);
        constructSlugs.push(`${group}/${record.anchor}`);
      }
    }
  }
  assert.equal(constructSlugs.length, 10);
  for (const family of ['grpc', 'dotnet', 'python', 'javascript']) {
    for (const slug of constructSlugs) {
      for (const target of ['2026.1.0529.7', '2024.1.0508.5']) {
        allRecords.push(...run(`api/${family}/sa-${target}/${slug}`));
      }
      allRecords.push(...run(`api/${family}/${slug}`));
    }
  }

  const modalGroups = (pathname) => {
    const page = rank(allRecords, searchFilters(pathname, builtCurrent)).slice(0, hitsPerPage);
    const groups = new Map();
    for (const record of page) {
      const group = record.hierarchy.lvl0;
      if (!groups.has(group)) groups.set(group, []);
      if (groups.get(group).length < maxResultsPerGroup) groups.get(group).push(record);
    }
    return groups;
  };

  const home = modalGroups('/');
  assert.equal([...home.keys()][0], 'MP Catalog');
  assert.equal(home.get('MP Catalog').length, maxResultsPerGroup);
  assert.ok(home.get('MP Catalog').some((r) => r.title === 'Construct a Point in Working Coordinates'));
  assert.ok(home.get('MP Catalog').some((r) => r.title === 'Construct a Point at line MidPoint'));
  assert.ok(home.size >= 3, 'homepage modal should include catalog and current API groups');
  for (const records of home.values()) {
    assert.ok(records.every((r) => !r.hierarchy.lvl1.includes('Release History')));
  }

  const grpc2026 = modalGroups('/api/grpc/sa-2026.1.0529.7/file-operations/direct-cad-access');
  assert.equal([...grpc2026.keys()][0], 'gRPC API');
  assert.equal(grpc2026.get('gRPC API').length, maxResultsPerGroup);
  assert.ok(grpc2026.get('gRPC API').every((r) => r.sa_target === '2026.1.0529.7' && r.api_release === currentRelease.grpc));
  assert.ok(grpc2026.has('MP Catalog'), 'current API route must still surface MP Catalog in modal');
  assert.equal(grpc2026.get('MP Catalog').length, maxResultsPerGroup);
  assert.ok(grpc2026.get('MP Catalog').some((r) => r.title === 'Construct a Point in Working Coordinates'));
  assert.ok(grpc2026.get('MP Catalog').some((r) => r.title === 'Construct a Point at line MidPoint'));
  assert.ok(grpc2026.size >= 3, 'current API route should surface gRPC, MP Catalog, and sibling APIs');
  for (const records of grpc2026.values()) {
    assert.ok(records.every((r) => !r.hierarchy.lvl1.includes('Release History')));
  }

  const grpcHistory = modalGroups('/api/grpc/file-operations/direct-cad-access');
  assert.equal([...grpcHistory.keys()][0], 'MP Catalog');
  assert.ok(grpcHistory.has('gRPC API'));
  assert.ok(grpcHistory.size >= 3, 'history/family route should keep sibling current APIs visible');
  for (const records of grpcHistory.values()) {
    assert.ok(records.every((r) => !r.hierarchy.lvl1.includes('Release History')));
  }

  const grpcEarlier = modalGroups('/api/grpc/sa-2024.1.0508.5/0.7.0/file-operations');
  assert.equal([...grpcEarlier.keys()][0], 'gRPC API');
  assert.ok(grpcEarlier.get('gRPC API').every((r) => r.api_release.includes('0.7.0') && r.sa_target.includes('2024.1.0508.5')));
  assert.ok(grpcEarlier.has('MP Catalog') && grpcEarlier.get('MP Catalog').length === maxResultsPerGroup);
  assert.ok(grpcEarlier.size >= 3, 'earlier server release route should keep sibling current APIs visible');
  for (const [group, records] of grpcEarlier.entries()) {
    if (group !== 'gRPC API') {
      assert.ok(records.every((r) => !r.hierarchy.lvl1.includes('Release History')), `${group} leaked Release History`);
    }
  }

  const dotnetEarlier = modalGroups('/api/dotnet/sa-2024.1.0508.5/0.4.0/file-operations');
  assert.equal([...dotnetEarlier.keys()][0], '.NET API');
  assert.equal(dotnetEarlier.get('.NET API').length, maxResultsPerGroup);
  assert.ok(dotnetEarlier.get('.NET API').every((r) => r.api_family_release.includes('dotnet-0.4.0') && r.sa_target.includes('2024.1.0508.5')));
  assert.ok(dotnetEarlier.has('MP Catalog'), 'earlier client release route must surface MP Catalog');
  assert.equal(dotnetEarlier.get('MP Catalog').length, maxResultsPerGroup);
  assert.ok(dotnetEarlier.get('MP Catalog').some((r) => r.title === 'Construct a Point in Working Coordinates'));
  assert.ok(dotnetEarlier.get('MP Catalog').some((r) => r.title === 'Construct a Point at line MidPoint'));
  assert.ok(dotnetEarlier.size >= 3, 'earlier client release route should keep sibling current APIs visible');
  for (const [group, records] of dotnetEarlier.entries()) {
    if (group !== '.NET API') {
      assert.ok(records.every((r) => !r.hierarchy.lvl1.includes('Release History')), `${group} leaked 0.4.0 Release History`);
    }
  }
});

test('search prefers the Windows Control Center guide over a matching API identifier in every reference', async () => {
  const {searchFilters} = await import('../src/components/ApiReference/context.ts');
  const command = 'view-control/center-graphics-about-point';
  const tied = matching([
    ...contracts(command), ...run('mp-command-catalog/commands/view-control'), ...guide('docs/deployment/control-center'),
  ], 'control center');
  assert.ok(tied.some((r) => r.title === 'Open Control Center'), 'a guide section must compete');
  for (const target of targets) {
    assert.ok(tied.some((r) => r.type === 'lvl1' && r.api_family === 'grpc' && r.sa_target === target), `${target} identifier must compete`);
  }
  const leads = (filters, context) => {
    const [first] = rank(tied, filters);
    assert.equal(first.url, 'https://briosa.dev/docs/deployment/control-center', context);
    assert.equal(first.title, 'Windows Control Center', context);
  };
  leads(undefined, 'outside the API references');
  for (const family of families) {
    for (const route of [`/api/${family}`, `/api/${family}/${command}`]) {
      leads(searchFilters(route, builtCurrent), route);
      leads(searchFilters(route, undefined), `${route} without release metadata`);
    }
    for (const target of targets) {
      const base = `/api/${family}/sa-${target}`;
      // Family and target preferences alone put the command ahead of the guide.
      const [reported] = rank(tied, [[`docusaurus_tag:docs-${family}-${currentRelease[family]}`, 'docusaurus_tag:docs-catalog-current'], `sa_target:${target}`]);
      assert.equal(reported.title, 'Center Graphics About Point', base);
      leads(searchFilters(`${base}/${command}`, builtCurrent), base);
      leads(searchFilters(`${base}/${command}`, undefined), `${base} without release metadata`);
      const earlier = earlierReleases(family, target);
      assert.ok(earlier.length > 0, base);
      for (const release of earlier) leads(searchFilters(`${base}/${release}/view-control`, builtCurrent), `${base}/${release}`);
    }
  }
});

test('search prefers the MP Command Catalog landing page to the contributor guide in API references', async () => {
  const {searchFilters} = await import('../src/components/ApiReference/context.ts');
  const tied = matching([
    ...guide('docs/contributing/mp-command-catalog'), ...guide('mp-command-catalog'),
  ], 'MP command catalog');
  assert.ok(tied.some((r) => r.title === 'Author MP Command Catalog Pages'));
  const routes = families.flatMap((family) => [
    `/api/${family}`,
    ...targets.flatMap((target) => {
      const base = `/api/${family}/sa-${target}`;
      return [base, ...earlierReleases(family, target).map((release) => `${base}/${release}`)];
    }),
  ]);
  for (const route of routes) {
    const [first] = rank(tied, searchFilters(route, builtCurrent));
    assert.equal(first.url, 'https://briosa.dev/mp-command-catalog', route);
  }
});

test('search prefers the method of the selected release and target over guide sections, then the MP Catalog', async () => {
  const {searchFilters} = await import('../src/components/ApiReference/context.ts');
  const records = [
    ...guide('docs/getting-started/first-request'), ...guide('docs/deployment/control-center'),
    ...run('mp-command-catalog/commands/file-operations'), ...run('mp-command-catalog/commands/view-control'),
    ...contracts('file-operations/get-working-directory'), ...contracts('view-control/center-graphics-about-point'),
  ];
  const published = (record, family, release, target) => record.api_family === family
    && [record.api_release].flat().includes(release) && [record.sa_target].flat().includes(target);
  assert.ok(matching(records, 'Get Working Directory').some((r) => r.title === 'Call Get Working Directory'), 'a guide section must compete');
  for (const query of ['Get Working Directory', 'Center Graphics About Point']) {
    const tied = matching(records, query);
    for (const family of families) {
      const familyOnly = rank(tied, searchFilters(`/api/${family}/file-operations`, builtCurrent));
      assert.equal(familyOnly[0].hierarchy.lvl0, 'MP Catalog', `${family} ${query}`);
      const method = familyOnly.find((r) => r.api_family);
      assert.ok(method.api_family === family && method.api_release === currentRelease[family], `${family} ${query}`);
      for (const target of targets) {
        const base = `/api/${family}/sa-${target}`;
        for (const metadata of [builtCurrent, undefined]) {
          const [first, second] = rank(tied, searchFilters(`${base}/file-operations`, metadata));
          assert.ok(first.type === 'lvl1' && published(first, family, currentRelease[family], target), `${base} ${query} led by ${first.url}`);
          if (metadata) assert.equal(second.hierarchy.lvl0, 'MP Catalog', `${base} ${query}`);
        }
        for (const release of earlierReleases(family, target)) {
          const [first, second] = rank(tied, searchFilters(`${base}/${release}/file-operations`, builtCurrent));
          assert.ok(first.type === 'lvl2' && published(first, family, release, target), `${base}/${release} ${query} led by ${first.url}`);
          assert.equal(second.hierarchy.lvl0, 'MP Catalog', `${base}/${release} ${query}`);
        }
      }
    }
  }
  // Only the gRPC reference publishes this identifier, so every reference leads to it for its own target.
  const identified = matching(records, 'view_control_center_graphics_about_point');
  assert.ok(identified.length > 0 && identified.every((r) => r.api_family === 'grpc'));
  for (const family of families) {
    for (const target of targets) {
      const base = `/api/${family}/sa-${target}`;
      assert.ok(published(rank(identified, searchFilters(base, builtCurrent))[0], 'grpc', currentRelease.grpc, target), base);
      for (const release of earlierReleases(family, target)) {
        const own = identified.some((r) => published(r, family, release, target));
        const [first] = rank(identified, searchFilters(`${base}/${release}`, builtCurrent));
        assert.ok(published(first, 'grpc', own ? release : currentRelease.grpc, target), `${base}/${release} led by ${first.url}`);
      }
    }
  }
});

for (const target of targets) {
  const base = `api/grpc/sa-${target}`;

  test(`search prefers the active gRPC section for a shared heading on SA ${target}`, async () => {
    const {searchFilters} = await import('../src/components/ApiReference/context.ts');
    const changes = guide('docs/deployment/cli-and-mcp').find((r) => r.url.endsWith('#changes-in-server-0140'));
    const overview = run(base).find((r) => r.type === 'lvl2' && r.title === changes?.title);
    assert.ok(changes && overview);
    for (const route of ['/api/grpc', `/${base}`]) {
      const filters = searchFilters(route, builtCurrent);
      assert.equal(rank([changes, overview], filters)[0].url, overview.url, route);
    }
  });

  test(`search prefers the active GetServerInfo reference over a guide paragraph on SA ${target}`, async () => {
    const {searchFilters} = await import('../src/components/ApiReference/context.ts');
    const route = 'docs/deployment/health-and-discovery';
    const page = `https://briosa.dev/${route}`;
    const $ = load(html(route));
    const [paragraph] = extract({$, url: new URL(page), helpers: {
      docsearch: () => [{
        type: 'content', url: `${page}#behavioral-compatibility`, url_without_anchor: page,
        docusaurus_tag: $('meta[name="docsearch:docusaurus_tag"]').attr('content'),
        content: $('#behavioral-compatibility').next('p').text(),
      }],
    }});
    const term = 'GetServerInfoResponse.compatibility';
    const discovery = run(`${base}/discovery`).find((r) => r.content?.includes(term));
    assert.ok(discovery && paragraph.content.includes(term));
    for (const path of ['/api/grpc', `/${base}`]) {
      const filters = searchFilters(path, builtCurrent);
      assert.equal(rank([paragraph, discovery], filters)[0].url, discovery.url, path);
    }
  });
}

test('search for lifecycle keeps the active API guide beside the product guide', async () => {
  const {searchFilters} = await import('../src/components/ApiReference/context.ts');
  const product = guide('docs/deployment/agent-lifecycle-control');
  for (const family of families) {
    for (const target of targets) {
      const base = `api/${family}/sa-${target}`;
      const tied = matching([...product, ...run(`${base}/lifecycle`)], 'lifecycle');
      const [first, second] = rank(tied, searchFilters(`/${base}`, builtCurrent));
      assert.equal(first.url, 'https://briosa.dev/docs/deployment/agent-lifecycle-control');
      assert.equal(second.url, `https://briosa.dev/${base}/lifecycle`);
    }
  }
});

test('search prefers the best alternative in a clause and the local scorer rejects syntax it does not model', () => {
  const record = {type: 'lvl1', docusaurus_tag: 'docs-default-current', sa_target: ['2024.1.0508.5', '2026.1.0529.7']};
  assert.equal(filterScore(record), 0);
  assert.equal(filterScore(record, ['type:lvl1', 'sa_target:2026.1.0529.7', 'api_family:grpc']), 2);
  assert.equal(filterScore(record, [['type:lvl1', 'docusaurus_tag:docs-default-current<score=2>']]), 2);
  assert.equal(filterScore(record, ['docusaurus_tag:docs-default-current<score=2>', ['type:lvl1', 'type:lvl2']]), 3);
  for (const unsupported of [
    'type:lvl1<score=0>', 'type:lvl1<score=two>', 'type:lvl1<weight=2>', 'type:lvl1 OR type:lvl2',
    '-type:lvl1', 'type', 'command_id:overview', '', [], [['type:lvl1']],
  ]) {
    assert.throws(() => filterScore(record, [unsupported]), /optional filter/, JSON.stringify(unsupported));
  }
});
