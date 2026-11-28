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
const html = (route) => readFileSync(join(__dirname, '..', 'build', `${route}.html`), 'utf8');
const run = (route, helpers) => extract({
  $: load(html(route)), url: new URL(`https://briosa.dev/${route}`), helpers,
});

test('crawler template stays compatible with the hosted Algolia editor and ranking rules', () => {
  assert.match(crawlerSource, /^new Crawler\(\{/);
  assert.doesNotMatch(crawlerSource, /\?\./, 'hosted crawler parser rejects optional chaining');
  assert.doesNotMatch(crawlerSource, /\?\?/, 'hosted crawler parser rejects nullish coalescing');
  assert.equal(settings.attributeForDistinct, 'distinct_key');
  assert.equal(settings.searchableAttributes[0], 'unordered(title),unordered(search_terms)');
  assert.ok(settings.ranking.indexOf('exact') < settings.ranking.indexOf('filters'));
  assert.ok(settings.ranking.indexOf('filters') < settings.ranking.indexOf('custom'));
  assert.equal(settings.separatorsToIndex, '#');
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
  // Servers 0.10.0 through 0.10.2 register 987 SA 2024 operations; Server 0.10.0 retired nine.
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
      const release = {grpc: '0.10.2', dotnet: '0.5.1', python: '0.5.1', javascript: '0.5.2'}[family];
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
  assert.ok(records.some((record) => record.sa_target.includes('2024.1.0508.5') && record.api_release.includes('0.7.0')));
  const ids = records.map((record) => record.objectID);
  assert.equal(new Set(ids).size, ids.length);
});
