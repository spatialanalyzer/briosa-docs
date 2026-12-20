const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync, existsSync} = require('node:fs');
const path = require('node:path');
const {load} = require('cheerio');
const {spawn} = require('node:child_process');
const root = path.join(__dirname, '..');
// A small recent-document cache; the build has tens of thousands of pages.
const parsed = new Map();
const read = (route) => {
  let $ = parsed.get(route);
  if ($) parsed.delete(route);
  else $ = load(readFileSync(path.join(root, 'build', route.slice(1) + '.html'), 'utf8'));
  parsed.set(route, $);
  if (parsed.size > 64) parsed.delete(parsed.keys().next().value);
  return $;
};
const sitemap = () => readFileSync(path.join(root, 'build', 'sitemap.xml'), 'utf8');
const pair = (release, target) => `release-${release}-sa-${target}`;
// The revision section of a method history page that documents one release/SA pair.
const revisionNumber = (family, id, release, target) => Number(revision(family, id, release, target).find('h2[id]').attr('id').replace('revision-', ''));
const revision = (family, id, release, target) => {
  const $ = read(`/api/${family}/${id}`);
  return $(`li[id="${pair(release, target)}"]`).closest('section.api-revision');
};

// The release each family's current reference documents, and the first client
// releases for Server 0.14.0, which still take object references.
const currentRelease = {grpc: '0.14.0', dotnet: '0.8.0', python: '0.7.0', javascript: '0.8.0'};
const firstClients = {dotnet: '0.7.0', python: '0.6.0', javascript: '0.7.0'};

// Parsing every release takes minutes, and the tests only read the result.
let parsedReference;
const reference = () => (parsedReference ??= parseReference());
async function parseReference() {
  const {loadReference} = await import('../plugins/api-reference/content.mjs');
  const {contexts, releases, compatibility} = await loadReference(root);
  // Each SA target is read at the newest release that documents it.
  const current = new Set();
  for (const family of Object.keys(releases)) for (const target of new Set(contexts.filter((c) => c.family === family).map((c) => c.target))) {
    const release = releases[family].find((r) => contexts.some((c) => c.family === family && c.release === r && c.target === target));
    current.add(`${family}/${release}/${target}`);
  }
  for (const ctx of contexts) ctx.current = current.has(`${ctx.family}/${ctx.release}/${ctx.target}`);
  return {contexts, releases, compatibility};
}

// Rspack's production default tracks every nested key of the API page data, which
// adds several GB to the build's peak memory (#192) without changing its output.
test('the client and server bundles track only top-level keys of JSON data', () => {
  const {rspack} = require('@docusaurus/faster');
  const {applyConfigureWebpack} = require('@docusaurus/core/lib/webpack/configure.js');
  const {configureWebpack} = require('../plugins/api-reference/index.cjs')({siteDir: root});
  for (const isServer of [false, true]) {
    const config = applyConfigureWebpack({configureWebpack, config: {mode: 'production', context: root, entry: './plugins/api-reference/targets.json'}, isServer, configureWebpackUtils: {}});
    assert.equal(rspack(config).options.module.parser.json.exportsDepth, 1, isServer ? 'server' : 'client');
  }
});

test('SA target roots and release roots serve real HTML instead of a client-recovered 404', async (t) => {
  const server = spawn(process.execPath, ['scripts/serve.cjs', '--port', '0'], {cwd: root, stdio: ['ignore', 'pipe', 'pipe']});
  t.after(() => server.kill());
  const origin = await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('Preview server did not start')), 15000);
    server.once('error', reject);
    server.once('exit', (code) => { clearTimeout(timeout); reject(new Error(`Preview server exited: ${code}`)); });
    server.stdout.on('data', (data) => {
      const url = data.toString().match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
      if (url) { clearTimeout(timeout); resolve(url); }
    });
  });
  for (const route of ['/api/grpc/sa-2026.1.0529.7', '/api/dotnet/sa-2024.1.0508.5/', '/api/grpc/sa-2026.1.0529.7/0.7.0', '/api/grpc/sa-2026.1.0529.7/0.9.0', '/api/grpc/0.7.0/sa-2024.1.0508.5', '/api/grpc/sa-2024.1.0508.5/0.12.0', '/api/dotnet/sa-2026.1.0529.7/0.7.0', '/api/python/sa-2024.1.0508.5/0.6.0', '/api/javascript/sa-2026.1.0529.7/0.7.0']) {
    const response = await fetch(origin + route);
    assert.equal(response.status, 200, route);
    assert.doesNotMatch(load(await response.text())('h1').text(), /Page Not Found/);
  }
  assert.equal((await fetch(origin + '/api/grpc/sa-2026.1.0529.7/9.9.9')).status, 404);
});

test('API target preference survives navigation and denied storage keeps URL routing usable', async () => {
  const context = await import('../src/components/ApiReference/context.ts');
  const storage = () => {
    const values = new Map();
    return {getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), clear: () => values.clear()};
  };
  const originalLocal = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const originalSession = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage');
  const local = storage();
  const session = storage();
  try {
    Object.defineProperty(globalThis, 'localStorage', {configurable: true, value: local});
    Object.defineProperty(globalThis, 'sessionStorage', {configurable: true, value: session});
    context.rememberTarget('2024.1.0508.5', true);
    assert.equal(context.readTarget(), '2024.1.0508.5');
    context.rememberTarget('2026.1.0529.7');
    assert.equal(context.readTarget(), '2026.1.0529.7');
    session.clear();
    assert.equal(context.readTarget(), '2024.1.0508.5');
    Object.defineProperty(globalThis, 'sessionStorage', {configurable: true, get() {throw new Error('Storage denied');}});
    assert.doesNotThrow(() => context.rememberTarget('2026.1.0529.7', true));
    assert.equal(context.readTarget(), null);
    assert.equal(context.anchorOf('#invalid%escape'), 'invalid%escape');
  } finally {
    if (originalLocal) Object.defineProperty(globalThis, 'localStorage', originalLocal); else delete globalThis.localStorage;
    if (originalSession) Object.defineProperty(globalThis, 'sessionStorage', originalSession); else delete globalThis.sessionStorage;
  }
});

test('history selectors keep the SA target being read and never substitute another contract', async () => {
  const {choices, pairOf} = await import('../src/components/ApiReference/context.ts');
  const history = '/api/grpc/file-operations/direct-cad-access';
  const [t24, t26] = ['2024.1.0508.5', '2026.1.0529.7'];
  const variant = (release, target, current = false) => ({release, target, href: `#release-${release}-sa-${target}`, available: true, current});
  const page = {kind: 'history', path: history, variants: [variant('0.9.0', t26, true), variant('0.9.0', t24, true), variant('0.8.0', t26), variant('0.8.0', t24), variant('0.7.0', t26), variant('0.7.0', t24), variant('0.5.1', t26)],
    compatibility: {targets: [{target: t26, href: '/api/grpc/sa-2026.1.0529.7/file-operations/direct-cad-access'}, {target: t24, href: '/api/grpc/sa-2024.1.0508.5/file-operations/direct-cad-access'}]}};
  const nav = {targets: [t26, t24], releases: ['0.9.0', '0.8.0', '0.7.0', '0.5.1']};
  const selected = pairOf(`#release-0.7.0-sa-${t24}`);
  assert.deepEqual(selected, {release: '0.7.0', target: t24});
  const fromPair = choices(page, nav, selected);
  assert.equal(fromPair.releases.find((r) => r.value === '0.8.0').href, `${history}#release-0.8.0-sa-${t24}`, 'release change keeps SA 2024');
  assert.equal(fromPair.releases.find((r) => r.value === '0.5.1').href, null, 'no SA 2024 contract in 0.5.1 is reported, not replaced');
  assert.equal(fromPair.targets.find((t) => t.value === t26).href, `${history}#release-0.7.0-sa-${t26}`, 'target change keeps the release');
  const remembered = choices(page, nav, {target: t24});
  assert.equal(remembered.releases.find((r) => r.value === '0.8.0').href, `${history}#release-0.8.0-sa-${t24}`);
  assert.equal(remembered.targets.find((t) => t.value === t24).href, page.compatibility.targets[1].href);
});

// Run a redirect document's data through the shared redirect script.
function follow(route, hash, search = '') {
  const vm = require('node:vm');
  const html = readFileSync(path.join(root, 'build', route.slice(1) + '.html'), 'utf8');
  const data = html.match(/<script>window\.briosaRedirect=([\s\S]*?)<\/script>/)[1];
  const script = readFileSync(path.join(root, 'build', 'assets', 'api-redirect.js'), 'utf8');
  let destination;
  const storage = () => { const values = new Map(); return {getItem: (k) => values.get(k) ?? null, setItem: (k, v) => values.set(k, v)}; };
  const context = {location: {hash, search, replace: (to) => { destination = to; }}, sessionStorage: storage(), localStorage: storage(), URLSearchParams, decodeURIComponent, encodeURIComponent};
  context.window = context;
  vm.runInNewContext(`window.briosaRedirect=${data};${script}`, context);
  return destination;
}
// A destination exists when its page exists and, if it names an anchor, the anchor does.
function reaches(destination) {
  const [address, anchor] = destination.split('#');
  const $ = read(address.split('?')[0]);
  return !anchor || $('[id]').toArray().some((n) => $(n).attr('id') === anchor);
}

test('former method sections reach their retained content, never a manufactured anchor', () => {
  const history = '/api/grpc/file-operations/direct-cad-access';
  const old = '/api/grpc/sa-2024.1.0508.5/0.7.0/file-operations/direct-cad-access';
  const n = revisionNumber('grpc', 'file-operations/direct-cad-access', '0.7.0', '2024.1.0508.5');
  const query = '?release=0.7.0&sa=2024.1.0508.5';
  const expected = {
    '#request-parameters': `${history}${query}#revision-${n}-request-parameters`,
    '#request-surface-compatibility-mode': `${history}${query}#revision-${n}-request-surface-compatibility-mode`,
    '#version-differences': `${history}${query}#version-differences`,
    '#execution-notes': '/api/grpc/sa-2024.1.0508.5/0.7.0/file-operations',
    '#no-such-section': `${history}#release-0.7.0-sa-2024.1.0508.5`,
  };
  for (const [hash, to] of Object.entries(expected)) {
    assert.equal(follow(old, hash), to, hash);
    assert.ok(reaches(to), `${hash} → ${to}`);
  }
  assert.match(read('/api/grpc/sa-2024.1.0508.5/0.7.0/file-operations')('article').text(), /This reference covers SA 2024\.1\.0508\.5, Server 0\.7\.0/, 'execution notes are the release group notes');
  // An earlier release keeps its first-call walkthrough as a guide page.
  const walkthrough = follow('/api/grpc/sa-2026.1.0529.7/0.7.0/file-operations/get-working-directory', '#first-call-walkthrough');
  assert.equal(walkthrough, '/api/grpc/sa-2026.1.0529.7/0.7.0/get-working-directory');
  assert.match(read(walkthrough)('article').text(), /grpcurl/);
  // A former address for a pair that never documented the method names that pair,
  // so its history page reports the gap instead of reopening another target's contract.
  const crib = '/api/grpc/instrument-operations-crib-sheet-operations/run-crib-sheet';
  assert.equal(follow('/api/grpc/sa-2026.1.0529.7/0.7.0/instrument-operations-crib-sheet-operations/run-crib-sheet', ''), `${crib}?release=0.7.0&sa=2026.1.0529.7`);
  assert.equal(read('/api/grpc/sa-2026.1.0529.7/0.7.0/instrument-operations-crib-sheet-operations/run-crib-sheet')('link[rel="canonical"]').attr('href'), 'https://briosa.dev' + crib, 'canonical addresses carry no query');
  // Client references have no parameter tables, so no table anchor is invented.
  const client = follow('/api/python/sa-2024.1.0508.5/0.2.0/analysis-operations/angle-between-line-and-plane', '#request-parameters');
  assert.equal(client, '/api/python/analysis-operations/angle-between-line-and-plane#release-0.2.0-sa-2024.1.0508.5');
  // Every former method address of one earlier release, for each kind of section.
  const directory = path.join(root, 'build', 'api/grpc/sa-2024.1.0508.5/0.7.0');
  const stubs = [];
  const walk = (dir) => { for (const entry of require('node:fs').readdirSync(dir, {withFileTypes: true})) { const file = path.join(dir, entry.name); if (entry.isDirectory()) walk(file); else if (entry.name.endsWith('.html') && entry.name !== 'index.html') stubs.push('/' + path.relative(path.join(root, 'build'), file).split(path.sep).join('/').slice(0, -5)); } };
  walk(directory);
  let checked = 0;
  for (const route of stubs.sort()) {
    if (!readFileSync(path.join(root, 'build', route.slice(1) + '.html'), 'utf8').includes('"history":true')) continue;
    for (const hash of ['#signature', '#request-parameters', '#response', '#version-differences', '#execution-notes', '#first-call-walkthrough', '#no-such-section']) {
      const to = follow(route, hash);
      assert.ok(reaches(to), `${route}${hash} → ${to}`);
      checked++;
    }
  }
  assert.ok(checked > 5000, `only ${checked} section links checked`);
});

test('section and history navigation keep the release/SA pair being read', async () => {
  const {selection, choices, historyGroupHref} = await import('../src/components/ApiReference/context.ts');
  const history = '/api/grpc/file-operations/direct-cad-access';
  const [t24, t26] = ['2024.1.0508.5', '2026.1.0529.7'];
  const variant = (release, target, revision, current = false) => ({release, target, revision, href: `#release-${release}-sa-${target}`, available: true, current});
  const page = {kind: 'history', path: history, family: 'grpc', group: 'file-operations', variants: [variant('0.9.0', t26, 5, true), variant('0.9.0', t24, 4, true), variant('0.8.0', t26, 5), variant('0.8.0', t24, 4), variant('0.7.0', t26, 3), variant('0.7.0', t24, 2)], compatibility: {targets: []}};
  const nav = {targets: [t26, t24], releases: ['0.9.0', '0.8.0', '0.7.0']};
  const stored = {release: '0.7.0', target: t24};
  const query = (release, target) => `?release=${release}&sa=${target}`;
  // A shown or requested pair is the one the tab carries to the next history page.
  const reading = (pair, extra) => ({release: pair.release, target: pair.target, ...extra, remember: {release: pair.release, target: pair.target}});
  // Reading Server 0.7.0 / SA 2024, then following its Request Parameters permalink.
  const shown = selection(page, '#revision-2-request-parameters', '', t24, stored);
  assert.deepEqual(shown, reading(stored, {replace: `${history}${query('0.7.0', t24)}#revision-2-request-parameters`}), 'the section link keeps the pair, and the address states it');
  assert.equal(choices(page, nav, shown).targets.find((t) => t.value === t26).href, `${history}#release-0.7.0-sa-${t26}`, 'changing only the target keeps Server 0.7.0');
  assert.deepEqual(selection(page, '#revision-2-request-parameters', query('0.7.0', t24), t24, stored), reading(stored, {replace: null}), 'an address that already agrees is left alone');
  assert.deepEqual(selection(page, '#version-differences', '', t24, stored), reading(stored, {replace: `${history}${query('0.7.0', t24)}#version-differences`}));
  assert.deepEqual(selection(page, '', '', t24, stored), reading(stored, {replace: `${history}${query('0.7.0', t24)}`}), 'history navigation keeps the pair');
  assert.deepEqual(selection(page, '#revision-4-signature', '', t24, null), reading({release: '0.9.0', target: t24}, {replace: `${history}${query('0.9.0', t24)}#revision-4-signature`}), 'a cold section link selects that revision\'s newest pair for the reader\'s target');
  const older = {release: '0.5.1', target: t24};
  assert.deepEqual(selection(page, '', '', t24, older), reading(older, {missing: true, replace: `${history}${query('0.5.1', t24)}`}), 'a pair this page does not document is reported and kept, not swapped');
  // A stale query never outlives a pair chosen in the page: choosing 0.8.0 / SA 2026 in the
  // availability table, then that revision's permalink, keeps 0.8.0 / SA 2026.
  const chosen = selection(page, `#release-0.8.0-sa-${t26}`, query('0.7.0', t24), t24, stored);
  assert.deepEqual(chosen, reading({release: '0.8.0', target: t26}, {replace: `${history}#release-0.8.0-sa-${t26}`}), 'a pair anchor decides and the conflicting query is removed');
  const after = {release: '0.8.0', target: t26};
  assert.deepEqual(selection(page, '#revision-5-request-parameters', query('0.7.0', t24), t26, after), reading(after, {replace: `${history}${query('0.8.0', t26)}#revision-5-request-parameters`}), 'a query naming another revision is stale and corrected');
  // An explicitly requested pair that is not documented is reported, never replaced by memory.
  assert.deepEqual(selection(page, '', query('0.7.0', '2030.1'), t24, stored), reading({release: '0.7.0', target: '2030.1'}, {missing: true, replace: null}));
  assert.deepEqual(selection(page, '#release-0.5.1-sa-' + t24, '', t24, stored), reading(older, {missing: true, replace: null}));
  // Regression: read 0.7.0 / SA 2024, open the former 0.7.0 / SA 2026 Run Crib Sheet address
  // (unavailable), then Direct CAD Access in the history sidebar. The request carries on.
  const cribPath = '/api/grpc/instrument-operations-crib-sheet-operations/run-crib-sheet';
  const crib = {kind: 'history', path: cribPath, family: 'grpc', variants: [variant('0.9.0', t24, 1, true), {release: '0.9.0', target: t26}, variant('0.8.0', t24, 1), {release: '0.8.0', target: t26}, variant('0.7.0', t24, 1), {release: '0.7.0', target: t26}], compatibility: {targets: []}};
  const unavailable = selection(crib, '', query('0.7.0', t26), t24, stored);
  assert.deepEqual(unavailable, reading({release: '0.7.0', target: t26}, {missing: true, replace: null}));
  const next = selection(page, '', '', t26, unavailable.remember);
  assert.deepEqual(next, reading({release: '0.7.0', target: t26}, {replace: `${history}${query('0.7.0', t26)}`}), 'the next history page shows the requested 0.7.0 / SA 2026, not the older 0.7.0 / SA 2024');
  // The breadcrumb group follows the pair, and those group pages exist.
  for (const [pair, to] of [[stored, '/api/grpc/sa-2024.1.0508.5/0.7.0/file-operations'], [{release: '0.9.0', target: t24}, '/api/grpc/sa-2024.1.0508.5/file-operations']]) {
    assert.equal(historyGroupHref(page, pair), to);
    assert.ok(existsSync(path.join(root, 'build', to.slice(1) + '.html')), to);
  }
  assert.equal(historyGroupHref(page, {target: t24}), null);
  // A history page's own navigation stays among histories instead of entering one target's reference.
  const $ = read(history);
  const links = $('.api-sidebar a[href]').toArray().map((a) => $(a).attr('href'));
  assert.ok(links.includes('/api/grpc') && links.includes(history));
  assert.deepEqual(links.filter((href) => href.startsWith('/api/grpc/sa-')), []);
  assert.equal($('.api-breadcrumbs a[href^="/api/grpc/sa-"]').length, 0);
});

test('remembered history pairs stay within their API family; only the SA target carries across', async () => {
  const {rememberPair, readPair, rememberTarget, readTarget, selection} = await import('../src/components/ApiReference/context.ts');
  const storage = () => { const values = new Map(); return {getItem: (k) => values.get(k) ?? null, setItem: (k, v) => values.set(k, v), removeItem: (k) => values.delete(k)}; };
  const originalLocal = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const originalSession = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage');
  try {
    Object.defineProperty(globalThis, 'localStorage', {configurable: true, value: storage()});
    Object.defineProperty(globalThis, 'sessionStorage', {configurable: true, value: storage()});
    const t26 = '2026.1.0529.7';
    // Reading gRPC Direct CAD Access for Server 0.7.0 / SA 2026 in this tab.
    rememberTarget(t26);
    rememberPair('grpc', {release: '0.7.0', target: t26});
    assert.deepEqual(readPair('grpc'), {release: '0.7.0', target: t26});
    assert.equal(readPair('python'), null, 'a gRPC Server release is never read as a Python Client release');
    // Then opening the Python history of the same method in the same tab.
    const variant = (release, target, revision) => ({release, target, revision, href: `#release-${release}-sa-${target}`, available: true});
    const python = {kind: 'history', path: '/api/python/file-operations/direct-cad-access', family: 'python', variants: [variant('0.4.0', t26, 2), variant('0.3.0', t26, 2), variant('0.1.0', t26, 1)], compatibility: {targets: []}};
    assert.deepEqual(selection(python, '', '', readTarget(), readPair('python')), {target: t26, replace: null}, 'no release is added or reported missing; the SA target carries');
    // Reading a Python pair replaces the tab's pair, and gRPC no longer reads it.
    rememberPair('python', {release: '0.2.0', target: t26});
    assert.equal(readPair('grpc'), null);
    assert.deepEqual(readPair('python'), {release: '0.2.0', target: t26});
    // A pair stored before families were recorded is ignored rather than misread.
    sessionStorage.setItem('briosa.api.history-pair', `0.7.0|${t26}`);
    assert.equal(readPair('grpc'), null);
    assert.equal(readPair('python'), null);
  } finally {
    if (originalLocal) Object.defineProperty(globalThis, 'localStorage', originalLocal); else delete globalThis.localStorage;
    if (originalSession) Object.defineProperty(globalThis, 'sessionStorage', originalSession); else delete globalThis.sessionStorage;
  }
});

test('search prefers the release of the reference being read, including release-independent addresses', async () => {
  const {searchFilters} = await import('../src/components/ApiReference/context.ts');
  const current = {
    grpc: {'2024.1.0508.5': '0.9.0', '2026.1.0529.7': '0.9.0'},
    dotnet: {'2024.1.0508.5': '0.5.1', '2026.1.0529.7': '0.5.1'},
  };
  const catalog = 'docusaurus_tag:docs-catalog-current<score=3>';
  const title = 'type:lvl1<score=2>';
  const guides = 'docusaurus_tag:docs-default-current';
  const scope = (reference, target) => [[reference, catalog], `sa_target:${target}`, `${guides}<score=2>`, [title, reference]];
  // Release history is indexed by section, so an earlier release counts beside page titles.
  const earlierScope = (release, target) => [[release, catalog], `sa_target:${target}`, `${guides}<score=2>`, [title, `${release}<score=2>`]];
  const familyScope = (...references) => [[...references, catalog], guides, [title, ...references]];
  assert.deepEqual(searchFilters('/api/grpc/sa-2024.1.0508.5/file-operations/direct-cad-access', current), scope('docusaurus_tag:docs-grpc-0.9.0', '2024.1.0508.5'));
  assert.deepEqual(searchFilters('/api/grpc/sa-2024.1.0508.5', current), scope('docusaurus_tag:docs-grpc-0.9.0', '2024.1.0508.5'));
  assert.deepEqual(searchFilters('/api/grpc/sa-2024.1.0508.5/0.7.0/file-operations', current), earlierScope('api_family_release:grpc-0.7.0', '2024.1.0508.5'));
  assert.deepEqual(searchFilters('/api/dotnet/sa-2024.1.0508.5/0.4.0/file-operations', current), earlierScope('api_family_release:dotnet-0.4.0', '2024.1.0508.5'));
  assert.deepEqual(searchFilters('/api/grpc/file-operations/direct-cad-access', current), familyScope('docusaurus_tag:docs-grpc-0.9.0'));
  assert.deepEqual(searchFilters('/api/grpc', current), familyScope('docusaurus_tag:docs-grpc-0.9.0'));
  // SA targets can publish different current releases, and a page can load without release metadata.
  const split = {python: {'2024.1.0508.5': '0.6.0', '2026.1.0529.7': '0.7.0'}};
  assert.deepEqual(searchFilters('/api/python/file-operations', split), familyScope('docusaurus_tag:docs-python-0.6.0', 'docusaurus_tag:docs-python-0.7.0'));
  assert.deepEqual(searchFilters('/api/python/sa-2024.1.0508.5', split), scope('docusaurus_tag:docs-python-0.6.0', '2024.1.0508.5'));
  assert.deepEqual(searchFilters('/api/python/sa-2026.1.0529.7', split), scope('docusaurus_tag:docs-python-0.7.0', '2026.1.0529.7'));
  assert.deepEqual(searchFilters('/api/grpc/sa-2024.1.0508.5', split), scope('api_family:grpc', '2024.1.0508.5'));
  assert.deepEqual(searchFilters('/api/python/sa-2026.1.0529.7', undefined), scope('api_family:python', '2026.1.0529.7'));
  assert.deepEqual(searchFilters('/api/python', undefined), familyScope('api_family:python'));
  for (const route of ['/', '/api', '/install', '/docs/intro', '/mp-command-catalog']) assert.equal(searchFilters(route, current), undefined, route);
  const built = JSON.parse(readFileSync(path.join(root, '.docusaurus', 'globalData.json'), 'utf8'))['briosa-api-reference'].default.current;
  for (const [family, release] of Object.entries(currentRelease)) {
    for (const target of ['2024.1.0508.5', '2026.1.0529.7']) {
      assert.equal(built[family][target], release, `${family} ${target}`);
      const base = `/api/${family}/sa-${target}`;
      assert.deepEqual(searchFilters(base + '/file-operations', built), scope(`docusaurus_tag:docs-${family}-${release}`, target));
      const earlier = family === 'grpc' ? ['0.12.0'] : [firstClients[family], family === 'python' ? '0.5.3' : '0.6.0'];
      for (const previous of earlier) {
        assert.deepEqual(searchFilters(`${base}/${previous}/file-operations`, built), earlierScope(`api_family_release:${family}-${previous}`, target));
      }
    }
  }
});

test('shared client history links each release and SA target to its own gRPC contract', () => {
  const id = 'analysis-operations/get-cone-properties';
  for (const [family, releases] of Object.entries({dotnet: ['0.8.0', '0.7.0', '0.6.0', '0.5.2'], javascript: ['0.8.0', '0.7.0', '0.6.0', '0.5.3'], python: ['0.7.0', '0.6.0', '0.5.3', '0.5.2']})) {
    const $ = read(`/api/${family}/${id}`);
    for (const release of releases) {
      const section = revision(family, id, release, '2024.1.0508.5');
      assert.equal(section.length, 1);
      for (const target of ['2024.1.0508.5', '2026.1.0529.7']) {
        const key = pair(release, target);
        const entry = section.find(`li[id="${key}"]`);
        const contract = entry.find('a[href^="/api/grpc/"]');
        assert.equal(contract.length, 1, `${family} ${key}`);
        assert.equal(contract.text(), 'gRPC Contract');
        assert.equal(contract.attr('href'), `/api/grpc/sa-${target}/${id}`);
        assert.equal(entry.find('a').filter((_, a) => $(a).text() === 'Released Source').length, 1);
      }
      const body = section.find('.api-revision-contract');
      assert.equal(body.find('a[href^="/api/grpc/"]').length, 0);
      assert.equal(body.find('a[href^="/mp-command-catalog/"]').length, 1);
    }
    const first = revision(family, id, '0.1.0', '2026.1.0529.7');
    assert.equal(first.find('a[href^="/api/grpc/"]').attr('href'), `/api/grpc/${id}#${pair('0.5.1', '2026.1.0529.7')}`);
  }
});

test('LADAR indexes preserve target-specific bookmarks alongside the original group headings', () => {
  const group = 'instrument-operations-api-ladar';
  const method = 'set-ladar-automeas-point';
  for (const [family, previous, alternate] of [
    ['dotnet', ['0.7.0', '0.6.0', '0.5.2'], 'setladarautomeaspointasync'],
    ['javascript', ['0.7.0', '0.6.0', '0.5.3'], 'setladarautomeaspoint'],
    ['python', ['0.6.0', '0.5.3', '0.5.2'], 'set_ladar_auto_meas_point'],
  ]) {
    for (const release of ['', ...previous]) for (const target of ['2024.1.0508.5', '2026.1.0529.7']) {
      const base = `/api/${family}/sa-${target}`;
      const route = `${base}${release && '/' + release}/${group}`;
      const $ = read(route);
      const available = target === '2026.1.0529.7';
      const anchor = available ? method : alternate;
      const index = $(`[id="${anchor}"]`);
      assert.equal(index.length, 1, `${route}#${anchor}`);
      assert.ok(index.is('li'));
      const destination = available ? '#' + pair(release, target) : `?release=${release}&sa=${target}`;
      assert.equal(index.find('a').attr('href'), release ? `/api/${family}/${group}/${method}${destination}` : `${base}/${group}/${method}`);
      if (available) {
        assert.equal($(`[id="${alternate}"]`).length, 1, route);
        assert.ok($(`[id="${alternate}"]`).is('h2'));
      }
    }
  }
});

test('a method from another target never claims the local availability heading', () => {
  const target = '2024.1.0508.5';
  for (const [family, previous, group, method] of [
    ['grpc', ['0.12.0', '0.10.2'], 'instrument-operations-api-ladar', 'set-ladar-automeas-point'],
    ['dotnet', ['0.7.0', '0.6.0', '0.5.2'], 'relationship-operations', 'extract-geometry-from-point-clouds'],
  ]) {
    for (const release of ['', ...previous]) {
      const route = `/api/${family}/sa-${target}${release && '/' + release}/${group}`;
      const $ = read(route);
      const heading = $(`[id="${method}"]`);
      assert.equal(heading.length, 1, `${route}#${method}`);
      assert.ok(heading.is('h2'));
      assert.equal(heading.find('a.hash-link').attr('href'), '#' + method);
      const href = release ? `/api/${family}/${group}/${method}?release=${release}&sa=${target}` : `${route}/${method}`;
      const link = $(`.api-method-index a[href="${href}"]`);
      assert.equal(link.length, 1, route);
      assert.notEqual(link.closest('li').attr('id'), method);
    }
  }
});

test('every released MP method preserves its original code at its current page or history revision', async () => {
  const {contexts, compatibility} = await reference();
  let methods = 0;
  const codesByPage = new Map();
  const key = (ctx, id) => `${ctx.family}/${ctx.release}/${ctx.target}/${id}`;
  // Visit each method across releases together so its history page is read once.
  const entries = contexts.flatMap((ctx) => Object.values(ctx.pages).filter((p) => p.kind === 'method').map((page) => [ctx, page]));
  entries.sort(([a, x], [b, y]) => `${a.family}/${x.id}`.localeCompare(`${b.family}/${y.id}`));
  for (const [ctx, page] of entries) {
    methods++;
    const exact = ctx.base + '/' + page.id;
    // Only releases published with release-qualified addresses have a stub there
    // (targets.json compatibilityAddresses); later releases never add one.
    const published = compatibility[ctx.family]?.includes(ctx.release);
    assert.equal(existsSync(path.join(root, 'build', exact.slice(1) + '.html')), Boolean(published), exact);
    const stub = published ? read(exact) : null;
    if (stub) assert.match(stub('meta[name="robots"]').attr('content'), /noindex/, exact);
    let code;
    if (ctx.current) {
      const route = `/api/${ctx.family}/sa-${ctx.target}/${page.id}`;
      const $ = read(route);
      assert.equal($('h1').length, 1, route);
      assert.equal($('h1').text(), page.title, route);
      assert.equal($('link[rel="canonical"]').attr('href'), 'https://briosa.dev' + route, route);
      assert.equal($('meta[name="briosa:sa-target"]').attr('content'), ctx.target);
      assert.equal($('#sa-compatibility').length, 1, `${route} shows SpatialAnalyzer compatibility`);
      if (stub) assert.equal(stub('link[rel="canonical"]').attr('href'), 'https://briosa.dev' + route, exact);
      code = $('.api-contract pre code').toArray().map((n) => $(n).text().trimEnd());
    } else {
      const history = `/api/${ctx.family}/${page.id}`;
      assert.ok(existsSync(path.join(root, 'build', history.slice(1) + '.html')), history);
      const section = revision(ctx.family, page.id, ctx.release, ctx.target);
      if (!page.available) { assert.equal(section.length, 0, `${exact} is not presented as documented`); continue; }
      assert.equal(section.length, 1, `${exact} has a history revision`);
      if (stub) assert.equal(stub('link[rel="canonical"]').attr('href'), `https://briosa.dev${history}#${pair(ctx.release, ctx.target)}`, exact);
      const $ = read(history);
      code = section.find('.api-revision-contract pre code').toArray().map((n) => $(n).text().trimEnd());
    }
    codesByPage.set(key(ctx, page.id), code);
    for (const original of page.codes) assert.ok(code.includes(original.trimEnd()), `${exact} lost original code`);
  }
  for (const ctx of contexts) for (const group of Object.values(ctx.pages).filter((p) => p.kind === 'group')) {
    const $ = read((ctx.current ? `/api/${ctx.family}/sa-${ctx.target}` : ctx.base) + '/' + group.id);
    // Method code in document order, then the group's shared code.
    const code = [...group.methods.flatMap((m) => codesByPage.get(key(ctx, m.id)) ?? []), ...$('.api-contract pre code').toArray().map((n) => $(n).text().trimEnd())];
    const combined = code.join('\n\n').replace(/\s+/g, ' ');
    for (const original of group.codes) assert.ok(code.includes(original.trimEnd()) || combined.includes(original.replace(/\s+/g, ' ').trim()), `${group.source} lost a signature, example, or shared type`);
  }
  assert.ok(methods > 10000, `only ${methods} methods migrated`);
});

test('legacy SA targets keep visible current references, compatibility, and indexed history', () => {
  const method = '/instrument-operations-crib-sheet-operations/run-crib-sheet';
  const legacy = read('/api/grpc/sa-2024.1.0508.5' + method);
  const latest = read('/api/grpc/sa-2026.1.0529.7' + method);
  assert.match(legacy('.api-contract').text(), /rpc RunCribSheet/);
  assert.doesNotMatch(latest('.api-contract').text(), /rpc RunCribSheet/);
  assert.match(latest('article').text(), /Unavailable for This Target/);
  assert.match(latest('meta[name="robots"]').attr('content'), /noindex/);
  assert.ok(latest(`.api-compatibility a[href="/api/grpc/sa-2024.1.0508.5${method}"]`).length, 'unavailable page points to the documented SA target');
  const history = read('/api/grpc' + method);
  assert.match(history('h1').text(), /Run Crib Sheet/);
  assert.equal(history('meta[name="robots"]').length, 0, 'history is indexable');
  assert.ok(sitemap().includes(`https://briosa.dev/api/grpc${method}</loc>`), 'history is in the sitemap');
  assert.ok(history(`a[href="#${pair('0.7.0', '2024.1.0508.5')}"]`).length);
  assert.ok(history(`.api-compatibility a[href="/api/grpc/sa-2024.1.0508.5${method}"]`).length);
  assert.match(revision('grpc', method.slice(1), '0.7.0', '2024.1.0508.5').text(), /rpc RunCribSheet/);
  assert.ok(legacy(`.api-compatibility a[href="/api/grpc${method}"]`).length, 'current pages link to their release history');
  for (const family of ['grpc', 'dotnet', 'python', 'javascript']) {
    const index = read(`/api/${family}`);
    assert.ok(index(`a[href="/api/${family}/sa-2024.1.0508.5"]`).length, `${family} offers SA 2024 directly`);
    assert.ok(index(`a[href="/api/${family}/sa-2026.1.0529.7"]`).length);
    assert.ok(sitemap().includes(`https://briosa.dev/api/${family}</loc>`));
  }
});

test('current method pages split requests/results and retain first-call walkthroughs', () => {
  const $ = read('/api/grpc/sa-2024.1.0508.5/analysis-operations/angle-between-line-and-plane');
  for (const anchor of ['sa-compatibility', 'signature', 'request-parameters', 'response', 'request-selected-line', 'version-differences']) assert.equal($('#' + anchor).length, 1, anchor);
  assert.match(read('/api/grpc/sa-2026.1.0529.7/file-operations/get-working-directory')('.api-contract').text(), /grpcurl/);
  assert.doesNotMatch($('.api-sidebar').first().text(), /SA 2024\.1\.0508\.5/);
});

test('method pages render their contract as an operation panel with highlighted, unchanged code', () => {
  const $ = read('/api/grpc/sa-2026.1.0529.7/file-operations/direct-cad-access');
  assert.equal($('.api-contract > .api-op-head .api-rpc-path').text(), '/briosa.FileOperations/DirectCadAccess');
  assert.equal($('.api-op .api-fields tr#request-cad-file-name .api-required').text(), 'Required');
  const signature = $('.api-op .api-code[data-language="proto"]');
  assert.equal(signature.length, 1);
  assert.ok(signature.find('.sl-tk-k').length > 0, 'the server render highlights the signature');
  assert.match(signature.find('pre code').text(), /^rpc DirectCadAccess\(DirectCadAccessRequest\) returns \(DirectCadAccessResult\);\n/);
  // Copy and expand controls need JavaScript and are added after hydration, so
  // the served page and its search records carry no button text.
  assert.equal($('.api-contract button').length, 0);
  // Server 0.14.0 has its own contract, so its pages name no other server.
  assert.deepEqual($('.api-applies .sl-chip').toArray().map((n) => $(n).text()), ['SA 2026.1.0529.7', 'Server 0.14.0']);
  assert.equal($('.api-same-contract').length, 0);
  assert.match($('#execution-notes').nextUntil('h2').text(), /Server 0\.14\.0\. Choose the SpatialAnalyzer target above;/, 'the released sentence is unchanged');
  // Servers 0.13.0 and 0.13.1 share the 0.12.0 wire schema, which its release address keeps.
  for (const target of ['2024.1.0508.5', '2026.1.0529.7']) {
    for (const id of ['', '/file-operations', '/relationship-operations', '/reporting-operations']) {
      const route = `/api/grpc/sa-${target}/0.12.0${id}`;
      const shared = read(route);
      assert.deepEqual(shared('.api-applies .sl-chip').toArray().map((n) => shared(n).text()), ['SA ' + target, 'Server 0.12.0', 'Same Contract 0.13.0 · 0.13.1'], route);
      assert.equal(shared('.api-same-contract').text(), 'Servers 0.13.0 and 0.13.1 serve this same contract; Release Status lists their changes.', route);
      assert.equal(shared('.api-same-contract a').attr('href'), '/docs/releases#documentation-versions', route);
      if (id) assert.match(shared('article').text(), /Server 0\.12\.0\. Choose the SpatialAnalyzer target above;/, `${route} keeps the released sentence`);
      const current = read(`/api/grpc/sa-${target}${id}`);
      assert.deepEqual(current('.api-applies .sl-chip').toArray().map((n) => current(n).text()), ['SA ' + target, 'Server 0.14.0'], route);
      assert.equal(current('.api-same-contract').length, 0, route);
    }
    const entry = revision('grpc', 'file-operations/direct-cad-access', '0.12.0', target).find(`li[id="${pair('0.12.0', target)}"]`);
    assert.equal(entry.find(`a[href="/api/grpc/sa-${target}/0.12.0/file-operations"]`).text(), 'Group Notes', target);
  }
  // The earlier Server 0.10.2 reference keeps its historical Same Contract note for Server 0.11.0.
  const previous = read('/api/grpc/sa-2026.1.0529.7/0.10.2/file-operations');
  assert.deepEqual(previous('.api-applies .sl-chip').toArray().map((n) => previous(n).text()), ['SA 2026.1.0529.7', 'Server 0.10.2', 'Same Contract 0.11.0']);
  assert.equal(previous('.api-same-contract').text(), 'Server 0.11.0 serves this same contract; Release Status lists its changes.');
  assert.equal(previous('.api-same-contract a').attr('href'), '/docs/releases#documentation-versions');
  // The Server 0.9.0 reference names the later servers that serve its contract
  // unchanged: in a chip, and in a site note kept apart from the released text.
  const earlier = read('/api/grpc/sa-2026.1.0529.7/0.9.0/file-operations');
  assert.deepEqual(earlier('.api-applies .sl-chip').toArray().map((n) => earlier(n).text()), ['SA 2026.1.0529.7', 'Server 0.9.0', 'Same Contract 0.9.1 · 0.9.2']);
  assert.equal(earlier('.api-same-contract').text(), 'Servers 0.9.1 and 0.9.2 serve this same contract; Release Status lists their changes.');
  assert.equal(earlier('.api-same-contract a').attr('href'), '/docs/releases#documentation-versions');
  assert.doesNotMatch(earlier('.api-contract').text(), /same contract/);
  // The first-call walkthrough's grpcurl example is highlighted in the served page.
  const walkthrough = read('/api/grpc/sa-2026.1.0529.7/file-operations/get-working-directory')('.api-code[data-language="powershell"]');
  assert.equal(walkthrough.length, 1);
  assert.ok(walkthrough.find('.sl-tk-s').length > 0, 'the server render highlights PowerShell');
});

test('group readouts and history chips count only what was documented', () => {
  // A method history counts the SA targets its revisions published for, not the
  // targets the current release documents it for.
  const history = read('/api/dotnet/construction-operations-point-clouds/point-cloud-construction');
  assert.deepEqual(history('.api-applies .sl-chip').toArray().map((n) => history(n).text()), ['Contracts 1', 'Releases 1', 'SA Targets 1']);
  // Server 0.5.1 listed these RPCs in tables, not as methods: no count, index, or entry.
  const listed = read('/api/grpc/sa-2026.1.0529.7/0.5.1/construction-operations-ellipses');
  assert.equal(listed('.api-readout').length, 0);
  assert.equal(listed('#method-index').length, 0);
  assert.equal(listed('.api-toc a[href="#method-index"]').length, 0);
  assert.equal(listed('#construct-ellipse').length, 1, 'the released RPC section remains');
  // First Documented names a release that documented one of the group's methods for the target.
  const readings = ($) => Object.fromEntries($('.api-readout > div').toArray().map((n) => [$(n).find('dt').text(), $(n).find('dd > b').text()]));
  assert.equal(readings(read('/api/grpc/sa-2026.1.0529.7/instrument-operations-crib-sheet-operations'))['First Documented'], undefined, 'SA 2026 never documented Run Crib Sheet');
  assert.equal(readings(read('/api/grpc/sa-2024.1.0508.5/construction-operations-ellipses'))['First Documented'], undefined, 'every SA 2024 snapshot says Construct Ellipse is absent');
  assert.equal(readings(read('/api/grpc/sa-2026.1.0529.7/construction-operations-ellipses'))['First Documented'], '0.7.0', 'Server 0.5.1 listed it only in a table');
});

for (const family of ['dotnet', 'javascript', 'python', 'grpc']) {
  test(`${family} SA links switch targets within the selected release`, () => {
    const versions = JSON.parse(readFileSync(path.join(root, family + '_versions.json'), 'utf8'));
    const t24 = '2024.1.0508.5';
    const t26 = '2026.1.0529.7';
    const hrefs = ($, target) => $('article a').filter((_, a) => $(a).text().startsWith('SA ' + target.slice(0, 4)))
      .toArray().map((a) => a.attribs.href);
    for (const release of versions) {
      if (!existsSync(path.join(root, family + '_versioned_docs', 'version-' + release, 'sa-' + t24))) continue;
      const current = release === versions[0];
      const base = (target) => `/api/${family}/sa-${target}` + (current ? '' : '/' + release);
      const method = (id) => current ? base(t26) + '/' + id : `/api/${family}/${id}#${pair(release, t26)}`;
      for (const [from, to] of [[t24, t26], [t26, t24]]) {
        const links = hrefs(read(base(from)), to);
        assert.deepEqual(links, Array(family === 'grpc' ? 1 : 2).fill(base(to)), base(from));
      }
      const ellipses = '/construction-operations-ellipses';
      const ellipse = 'construction-operations-ellipses/construct-ellipse';
      assert.deepEqual(hrefs(read(base(t24) + ellipses), t26), [method(ellipse)], base(t24));
      const ladar = '/instrument-operations-api-ladar';
      const group = read(base(t24) + ladar);
      const link = group('article aside a').filter((_, a) => group(a).text() === 'SA ' + t26 + ' reference');
      assert.equal(link.length, 1, base(t24) + ladar);
      assert.equal(link.attr('href'), base(t26) + ladar);
      if (current && family !== 'grpc') {
        assert.ok(link.closest('aside').text().includes('client ' + release), family);
        for (const page of [group, read(base(t24) + ellipses)]) {
          assert.ok(page('meta[name="description"]').attr('content').includes(release), family);
        }
      }
      if (family === 'grpc') {
        assert.deepEqual(hrefs(read(base(t24) + '/lifecycle'), t26),
          ['application', 'sdk'].map((name) => base(t26) + '/lifecycle#spatialanalyzer-' + name + '-service'));
        assert.ok(hrefs(group, t26).includes(method('instrument-operations-api-ladar/set-ladar-automeas-point')));
      }
    }
  });
}

test('titles never show literal backticks, and overview links read as the overview heading', () => {
  const $ = read('/api/grpc/sa-2026.1.0529.7/get-spatial-analyzer-state');
  assert.equal($('h1 code').text(), 'GetSpatialAnalyzerState');
  assert.doesNotMatch($('title').text(), /`/);
  assert.doesNotMatch($('meta[name="description"]').attr('content'), /`/);
  assert.doesNotMatch($('.api-sidebar').text(), /`/);
  for (const [family, label] of Object.entries({grpc: 'Briosa gRPC API', dotnet: 'Briosa for .NET API', python: 'Briosa for Python API', javascript: 'Briosa for JavaScript and TypeScript API'})) {
    const overview = read(`/api/${family}/sa-2026.1.0529.7`);
    assert.equal(overview('h1').text(), label);
    assert.equal(overview(`.api-sidebar a[href="/api/${family}/sa-2026.1.0529.7"]`).first().text(), label);
  }
});

test('release-qualified addresses redirect statically to current references or history without indexing', () => {
  const map = sitemap();
  for (const family of ['grpc', 'dotnet', 'python', 'javascript']) {
    // Releases cut after release-independent addresses get no release-qualified
    // addresses, so every published release-qualified method address now leads
    // to the method's history.
    const [previousRelease, olderRelease] = family === 'grpc' ? ['0.9.0', '0.7.0'] : ['0.4.0', '0.2.0'];
    const target = '2024.1.0508.5';
    const method = 'analysis-operations/angle-between-line-and-plane';
    const canonical = `/api/${family}/sa-${target}/${method}`;
    for (const [from, to] of [[`/api/${family}/sa-${target}/${previousRelease}/${method}`, `/api/${family}/${method}#${pair(previousRelease, target)}`], [`/api/${family}/sa-${target}/${olderRelease}/${method}`, `/api/${family}/${method}#${pair(olderRelease, target)}`]]) {
      const $ = read(from);
      assert.match($('meta[name="robots"]').attr('content'), /noindex/, from);
      assert.equal($('link[rel="canonical"]').attr('href'), 'https://briosa.dev' + to, from);
      assert.match($('meta[http-equiv="refresh"]').attr('content'), new RegExp(`url=${to.replace(/[.#]/g, '\\$&')}$`), from);
      assert.ok(!map.includes(`https://briosa.dev${from}</loc>`), from);
    }
    assert.ok(map.includes(`https://briosa.dev${canonical}</loc>`));
    assert.ok(!existsSync(path.join(root, 'build', `api/${family}/${olderRelease}/sa-${target}/${method}.html`)), 'release-first method aliases are retired');
    const toolbar = read(canonical)('.api-toolbar');
    assert.deepEqual(toolbar.find('.api-version-label').toArray().map((n) => n.children[0].data), ['SpatialAnalyzer', family === 'grpc' ? 'Server Release' : 'Client Release']);
    const recent = family === 'grpc' ? ['0.12.0'] : [firstClients[family], family === 'python' ? '0.5.3' : '0.6.0'];
    for (const base of [`/api/${family}/sa-${target}`, ...[previousRelease, olderRelease, ...recent].map((release) => `/api/${family}/sa-${target}/${release}`)]) {
      assert.equal(readFileSync(path.join(root, 'build', base, 'index.html'), 'utf8'), readFileSync(path.join(root, 'build', base + '.html'), 'utf8'));
    }
  }
});

test('the Server 0.14.0 releases add no release-qualified method addresses', () => {
  const published = JSON.parse(readFileSync(path.join(root, 'plugins/api-reference/targets.json'), 'utf8'));
  assert.deepEqual(published.compatibilityAddresses, {
    grpc: ['0.9.0', '0.8.0', '0.7.0', '0.5.1'],
    dotnet: ['0.4.0', '0.3.0', '0.2.0', '0.1.0'],
    python: ['0.4.0', '0.3.0', '0.2.0', '0.1.0'],
    javascript: ['0.4.0', '0.3.0', '0.2.0', '0.1.0'],
  });
  assert.deepEqual(published.sameContract, {grpc: {'0.12.0': ['0.13.0', '0.13.1'], '0.10.2': ['0.11.0'], '0.9.0': ['0.9.1', '0.9.2']}});
  const map = sitemap();
  const method = 'file-operations/get-working-directory';
  for (const [family, release] of Object.entries(currentRelease)) {
    const versions = JSON.parse(readFileSync(path.join(root, family + '_versions.json'), 'utf8'));
    assert.equal(versions[0], release, family);
    assert.deepEqual(Object.keys(published.snapshots[family]).sort(), [...versions].sort(), `${family} records a target for every release`);
    assert.ok(versions.every((version) => published.snapshots[family][version] === '2026.1.0529.7'), family);
    const added = family === 'grpc' ? [release] : [release, firstClients[family]];
    assert.deepEqual(versions.slice(0, added.length), added, family);
    for (const target of ['2024.1.0508.5', '2026.1.0529.7']) {
      for (const version of added) {
        assert.ok(!existsSync(path.join(root, 'build', `api/${family}/sa-${target}/${version}/${method}.html`)), `${family} ${version} ${target}`);
        assert.ok(!existsSync(path.join(root, 'build', `api/${family}/${version}/sa-${target}.html`)), `${family} ${version} ${target}`);
        assert.equal(revision(family, method, version, target).length, 1, `${family} ${version} ${target} is in the method history`);
      }
      // The current release is served at the target's own address only.
      assert.ok(!existsSync(path.join(root, 'build', `api/${family}/sa-${target}/${release}.html`)), `${family} ${target}`);
      assert.ok(map.includes(`https://briosa.dev/api/${family}/sa-${target}/${method}</loc>`), `${family} ${target}`);
    }
  }
});

test('the current clients name items in 95 inputs on 90 calls and leave earlier signatures in history', async () => {
  const {contexts} = await reference();
  const methods = (family, release, target) => {
    const ctx = contexts.find((c) => c.family === family && c.release === release && c.target === target);
    return Object.fromEntries(Object.values(ctx.pages).filter((p) => p.kind === 'method').map((p) => [p.id, p]));
  };
  const count = (code, word) => code.match(new RegExp(`\\b${word}\\b`, 'g'))?.length ?? 0;
  const asObjects = (code) => code.replaceAll('CollectionItemName', 'CollectionObjectName');
  const fixture = 'instrument-operations/construct-tcp-fixture';
  const optIn = 'relationship-operations/get-relationship-associated-data';
  // A method present in both releases whose first block, its signature, differs.
  const changes = (family, first, current, target) => {
    const [before, after] = [methods(family, first, target), methods(family, current, target)];
    assert.deepEqual(Object.keys(after).sort(), Object.keys(before).sort(), `${family} ${target} documents the same methods`);
    return Object.keys(after).filter((id) => after[id].codes[0] !== before[id].codes[0]).sort();
  };
  const signatures = (family, first, target, id) => [
    read(`/api/${family}/sa-${target}/${id}`)('.api-op pre').first().text(),
    revision(family, id, first, target).find('.api-revision-contract pre').first().text(),
  ];
  for (const target of ['2024.1.0508.5', '2026.1.0529.7']) {
    // Each new gRPC field stands beside the object field it can replace.
    const served = changes('grpc', '0.12.0', '0.14.0', target);
    assert.ok(served.includes(optIn), target);
    const calls = served.filter((id) => id !== optIn);
    assert.equal(calls.length, 90, `gRPC ${target}`);
    let fields = 0;
    for (const id of served) {
      const [now, before] = signatures('grpc', '0.12.0', target, id);
      const lines = now.split('\n');
      const kept = before.split('\n');
      let from = 0;
      for (const line of kept) {
        const at = lines.indexOf(line, from);
        assert.ok(at >= 0, `gRPC ${target} ${id} keeps ${line.trim()}`);
        from = at + 1;
      }
      const added = lines.filter((line) => !kept.includes(line)).map((line) => line.trim());
      if (id === optIn) {
        assert.deepEqual(added, ['optional bool allow_partial_results = 2;'], target);
        continue;
      }
      assert.ok(added.length > 0, `gRPC ${target} ${id}`);
      for (const line of added) assert.match(line, /^(?:optional|repeated) CollectionItemName \w+ = \d+;$/, `gRPC ${target} ${id}`);
      fields += added.length - (id === fixture ? 1 : 0);
    }
    assert.equal(fields, 95, `gRPC ${target} request fields`);
    for (const [family, first] of Object.entries(firstClients)) {
      const changed = changes(family, first, currentRelease[family], target);
      assert.deepEqual(changed, calls, `${family} ${target} changes the calls whose gRPC requests gained item fields`);
      let inputs = 0;
      for (const id of changed) {
        const where = `${family} ${target} ${id}`;
        const [now, before] = signatures(family, first, target, id);
        const items = count(now, 'CollectionItemName') - count(before, 'CollectionItemName');
        assert.ok(items > 0, where);
        // Names, order, defaults and every other type stay the same.
        assert.equal(asObjects(now), asObjects(before), where);
        assert.equal(revision(family, id, currentRelease[family], target).find('.api-revision-contract pre').first().text(), now, where);
        if (id === fixture) {
          const result = {dotnet: 'Task<CollectionItemName>', python: '-> CollectionItemName', javascript: 'Promise<CollectionItemName>'}[family];
          assert.ok(now.includes(result), where);
          assert.ok(before.includes(asObjects(result)), where);
        }
        inputs += items - (id === fixture ? 1 : 0);
      }
      assert.equal(inputs, 95, `${family} ${target} inputs`);
    }
  }
});

test('older aggregate JavaScript signatures keep their history without inferred lineage merges', () => {
  const id = 'construction-operations-point-clouds/functions/construct-boundary-points-from-cloud';
  const section = revision('javascript', id, '0.1.0', '2026.1.0529.7');
  assert.match(section.find('.api-revision-contract').text(), /function constructBoundaryPointsFromCloud/);
  assert.ok(section.find('a[href="/api/javascript/sa-2026.1.0529.7/0.1.0/construction-operations-point-clouds"]').length, 'shared types remain reachable');
  assert.doesNotMatch(read(`/api/javascript/${id}`)('.api-availability').text(), /0\.2\.0/);
});

test('all old grouped command anchors have useful HTML links without JavaScript', async () => {
  const {contexts, releases, compatibility} = await reference();
  for (const ctx of contexts) {
    // Pre-redesign group addresses exist only for releases published with them;
    // the newest of those owns the unversioned address.
    if (!compatibility[ctx.family]?.includes(ctx.release)) continue;
    const latest = ctx.release === releases[ctx.family].find((r) => compatibility[ctx.family].includes(r));
    const prefix = `/api/${ctx.family}${latest ? '' : '/' + ctx.release}${ctx.target.startsWith('2024') ? '/sa-' + ctx.target : ''}`;
    for (const group of Object.values(ctx.pages).filter((p) => p.kind === 'group')) {
      const $ = read(prefix + '/' + group.id);
      for (const method of group.methods) {
        const documented = ctx.pages[method.id] && !/No released signature\s+is available/.test(ctx.pages[method.id].body);
        const expected = latest ? `/api/${ctx.family}/sa-${ctx.target}/${method.id}` : `/api/${ctx.family}/${method.id}${documented ? '#' + pair(ctx.release, ctx.target) : `?release=${ctx.release}&sa=${ctx.target}`}`;
        const anchor = $('[id]').filter((_, n) => $(n).attr('id') === method.anchor);
        assert.equal(anchor.find('a').attr('href'), expected, `${prefix}/${group.id}#${method.anchor}`);
      }
    }
  }
});

test('JavaScript operation-group pages render the owning interface and group-property call', () => {
  for (const target of ['2026.1.0529.7', '2024.1.0508.5']) {
    const gdt = read(`/api/javascript/sa-${target}/gdt-construction/make-feature-checks`);
    const gdtContract = gdt('.api-op').text();
    assert.match(gdtContract, /\/\/ Member of GdtOperations \(briosa\.gdtOperations\.makeFeatureChecks\(\.\.\.\)\)/, target);
    assert.match(gdtContract, /interface GdtOperations \{/, target);
    assert.doesNotMatch(gdtContract, /Member of BriosaClient|interface BriosaClient/, target);
    assert.match(gdt('#execution-notes').nextUntil('h2').text(), /briosa\.gdtOperations\.<method>\(\.\.\.\)/, target);

    const construct = read(`/api/javascript/sa-${target}/construction-operations-collections/construct-collection`);
    const constructContract = construct('.api-op').text();
    assert.match(constructContract, /\/\/ Member of ConstructionOperations \(briosa\.constructionOperations\.constructCollection\(\.\.\.\)\)/, target);
    assert.match(constructContract, /interface ConstructionOperations \{/, target);
    assert.doesNotMatch(constructContract, /Member of BriosaClient|interface BriosaClient/, target);

    const standalone = read(`/api/javascript/sa-${target}/construction-operations-collections/get-active-collection-name`);
    assert.match(standalone('.api-op').text(), /export declare function getActiveCollectionName\(/, target);
    assert.match(standalone('#execution-notes').nextUntil('h2').text(), /package-level functions take briosa as their first argument/, target);
  }
});
