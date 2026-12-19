const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {load} = require('cheerio');

const html = (route) => load(readFileSync(join(__dirname, '..', 'build', `${route}.html`), 'utf8'));
// The contract a method history page records for one release/SA pair.
const revision = (family, id, release, target) => {
  const $ = html(`api/${family}/${id}`);
  return $(`li[id="release-${release}-sa-${target}"]`).closest('section.api-revision');
};
const exactTargets = ['2024.1.0508.5', '2026.1.0529.7'];
// The release each family's current reference documents. Earlier releases keep
// their guides and groups at release addresses and their methods in history.
const currentRelease = {grpc: '0.14.0', dotnet: '0.8.0', python: '0.7.0', javascript: '0.8.0'};
// Server 0.14.0 has two client releases in each family. The first takes object
// references, and the current one takes item references. The previous client is
// the last one for Server 0.13.1.
const clientReleases = {
  dotnet: {previous: '0.6.0', first: '0.7.0', current: '0.8.0'},
  python: {previous: '0.5.3', first: '0.6.0', current: '0.7.0'},
  javascript: {previous: '0.6.0', first: '0.7.0', current: '0.8.0'},
};
// The address of one release's guides and groups for one target.
const releaseBase = (family, release, target) =>
  `api/${family}/sa-${target}${release === currentRelease[family] ? '' : '/' + release}`;
const flat = (text) => text.replace(/\s+/g, ' ');
const codes = (section) => section.find('pre').toArray().map((node) => section.find(node).text());

test('current, historical, and exact-target references have distinct identities', () => {
  for (const family of ['grpc', 'dotnet', 'python', 'javascript']) {
    const current = currentRelease[family];
    const previous = family === 'grpc' ? '0.5.1' : '0.1.0';
    const root = `api/${family}`;
    assert.match(html(`${root}/sa-2026.1.0529.7/analysis-operations`)('title').text(), new RegExp(`${current} · SA 2026`));
    assert.match(html(`${root}/sa-2024.1.0508.5/analysis-operations`)('title').text(), new RegExp(`${current} · SA 2024`));
    assert.match(html(`${root}/sa-2026.1.0529.7/${previous}/analysis-operations`)('title').text(), new RegExp(`${previous} · SA 2026`));
    const recent = family === 'grpc' ? ['0.12.0'] : [clientReleases[family].first, clientReleases[family].previous];
    for (const release of recent) for (const target of exactTargets) {
      assert.match(html(`${root}/sa-${target}/${release}/analysis-operations`)('title').text(), new RegExp(`${release} · SA ${target}`));
    }
    if (family !== 'grpc') {
      const links = revision(family, 'analysis-operations/angle-between-line-and-plane', previous, '2026.1.0529.7').find('a').toArray().map((a) => a.attribs.href);
      assert.ok(links.some((href) => href.startsWith('/api/grpc/') && href.includes('#release-0.5.1-sa-2026.1.0529.7')), `${family} ${previous} keeps its server ${'0.5.1'} cross-reference`);
    }
  }
});

test('every release stays selectable on each target after the Server 0.14.0 releases', () => {
  const t24 = '2024.1.0508.5';
  const t26 = '2026.1.0529.7';
  const expected = {
    grpc: ['0.14.0', '0.12.0', '0.10.2', '0.10.1', '0.10.0', '0.9.0', '0.8.0', '0.7.0', '0.5.1'],
    dotnet: ['0.8.0', '0.7.0', '0.6.0', '0.5.2', '0.5.1', '0.5.0', '0.4.0', '0.3.0', '0.2.0', '0.1.0'],
    python: ['0.7.0', '0.6.0', '0.5.3', '0.5.2', '0.5.1', '0.5.0', '0.4.0', '0.3.0', '0.2.0', '0.1.0'],
    javascript: ['0.8.0', '0.7.0', '0.6.0', '0.5.3', '0.5.2', '0.5.0', '0.4.0', '0.3.0', '0.2.0', '0.1.0'],
  };
  for (const [family, releases] of Object.entries(expected)) {
    const oldest = releases.at(-1);
    // The first release of each family covered SA 2026 only.
    const addresses = releases.flatMap((release) => (release === oldest ? [t26] : [t26, t24])
      .map((target) => '/' + releaseBase(family, release, target)));
    for (const release of releases) for (const target of exactTargets) {
      if (release === oldest && target === t24) continue;
      const where = `${family} ${release} SA ${target}`;
      const page = html(releaseBase(family, release, target));
      assert.equal(page('meta[name="briosa:api-release"]').attr('content'), release, where);
      assert.equal(page('meta[name="briosa:sa-target"]').attr('content'), target, where);
      const links = page('article a').filter((_, a) => ['View Reference', 'Current View'].includes(page(a).text()));
      assert.deepEqual(links.toArray().map((a) => a.attribs.href), addresses, where);
      const here = links.filter((_, a) => page(a).text() === 'Current View');
      assert.deepEqual(here.toArray().map((a) => a.attribs.href), ['/' + releaseBase(family, release, target)], where);
      const toolbar = page('.api-toolbar').text();
      assert.ok(toolbar.includes('SA ' + target), where);
      assert.ok(toolbar.includes(release), where);
      assert.equal(toolbar.includes('Current'), release === currentRelease[family], where);
    }
  }
});

test('the 2024 API preserves narrower inputs and target-only operations', () => {
  const cad = revision('grpc', 'file-operations/direct-cad-access', '0.7.0', '2024.1.0508.5').text();
  assert.match(cad, /surface_compatibility_mode/);
  assert.match(cad, /Required/);
  const construct = revision('javascript', 'construction-operations/construct-objects-from-surface-faces---runtime-select', '0.2.0', '2024.1.0508.5').text();
  for (const field of ['constructPlanes', 'constructCylinders', 'constructSpheres', 'constructCones', 'constructLines', 'constructPoints', 'constructCircles']) {
    assert.ok(construct.includes(`${field}: boolean`), field);
    assert.ok(!construct.includes(`${field}?:`), field);
  }
  assert.match(revision('grpc', 'instrument-operations-crib-sheet-operations/run-crib-sheet', '0.7.0', '2024.1.0508.5').text(), /rpc RunCribSheet/);
  assert.equal(revision('grpc', 'instrument-operations-crib-sheet-operations/run-crib-sheet', '0.7.0', '2026.1.0529.7').length, 0);
});

test('client discovery references expose the current selector and reports', () => {
  for (const [family, field] of [['dotnet', 'ServerSelection'], ['python', 'server_selection'], ['javascript', 'serverSelection']]) {
    for (const target of ['/sa-2026.1.0529.7', '/sa-2024.1.0508.5']) {
      assert.ok(html(`api/${family}${target}/0.2.0/start`)('article').text().includes(field));
      const content = html(`api/${family}${target}/0.2.0/installation-selection`)('article').text();
      for (const model of ['BriosaServerSelection', 'BriosaInstallation', 'BriosaDiscoveryReport', 'BriosaDiscoveryDiagnostic']) assert.ok(content.includes(model));
    }
  }
});

test('the nine operations Server 0.10.0 retired keep unavailable views with their history', () => {
  for (const family of ['grpc', 'dotnet', 'python', 'javascript']) {
    const release = family === 'grpc' ? '0.9.0' : '0.4.0';
    for (const target of ['2024.1.0508.5', '2026.1.0529.7']) {
      const $ = html(`api/${family}/sa-${target}/construction-operations/mirror-objects`);
      assert.match($('meta[name="robots"]').attr('content'), /noindex/, `${family} ${target}`);
      assert.match($('article').text(), family === 'grpc' ? /Server 0\.10\.0 removed this operation/ : /Client 0\.5\.0 removed this method \(with Server 0\.10\.0\)/, `${family} ${target}`);
      assert.ok(revision(family, 'construction-operations/mirror-objects', release, target).length, `${family} ${target} keeps the ${release} contract`);
    }
  }
});

test('current operation pages show admission profiles, risk flags, and duration class', () => {
  for (const family of ['grpc', 'dotnet', 'python', 'javascript']) {
    for (const target of ['2024.1.0508.5', '2026.1.0529.7']) {
      const text = html(`api/${family}/sa-${target}/file-operations/get-working-directory`)('.api-op').text();
      assert.match(text, /Admission Profiles:\s*read-only, standard, device, full · Risk Flags:\s*filesystem_metadata · Duration Class:\s*quick/, `${family} ${target}`);
      const cad = html(`api/${family}/sa-${target}/file-operations/direct-cad-access`)('.api-op').text();
      assert.match(cad, /interactive opt-in/, `${family} ${target} names its request-option guard`);
    }
  }
});

test('the published Server 0.9.0 discovery contract lists every worker runtime state', () => {
  for (const target of ['2024.1.0508.5', '2026.1.0529.7']) {
    assert.match(html(`api/grpc/sa-${target}/0.9.0/discovery`)('article').text(), /WORKER_RUNTIME_STATE_STOPPING = 5;/, target);
  }
});

test('major-2 robot Machine ID references use the instrument ID family', () => {
  for (const target of ['2024.1.0508.5', '2026.1.0529.7']) {
    for (const family of ['grpc', 'dotnet', 'python', 'javascript']) {
      for (const operation of ['get-robotmachine-parameter', 'start-robotmachine-interface', 'stop-robotmachine-interface']) {
        const contract = html(`api/${family}/sa-${target}/robot-operations/${operation}`)('.api-contract').text();
        assert.match(contract, /CollectionInstrumentId/, `${family} ${target} ${operation}`);
        assert.doesNotMatch(contract, /CollectionMachineId/, `${family} ${target} ${operation}`);
      }
    }
  }
});

test('the naming release preserves historical signatures and qualifier notes', () => {
  for (const family of ['grpc', 'dotnet', 'python', 'javascript']) {
    const current = family === 'grpc' ? '0.8.0' : '0.3.0';
    const previous = family === 'grpc' ? '0.7.0' : '0.2.0';
    for (const target of ['2024.1.0508.5', '2026.1.0529.7']) {
      const id = 'analysis-operations/angle-between-line-and-plane';
      const before = revision(family, id, previous, target).find('.api-revision-contract').text();
      const after = revision(family, id, current, target).find('.api-revision-contract').text();
      assert.match(before, /angle_tolerance_0_0_for_none|angleTolerance00ForNone/);
      assert.doesNotMatch(after, /angle_tolerance_0_0_for_none|angleTolerance00ForNone/);
      assert.match(after, /angle_tolerance|angleTolerance/);
      assert.match(after, /0\.0 disables this tolerance/);
      // The history summary must report the rename, never claim the tables match.
      const summary = revision(family, id, current, target).find('.api-revision-changes').text();
      if (family === 'grpc') assert.match(summary, /Renamed angle_tolerance_0_0_for_none → angle_tolerance/);
      else assert.doesNotMatch(summary, /Parameter tables match/);
    }
  }
});

test('released clients show the inputs their packages accept on each target', () => {
  const set = 'relationship-operations/set-relationship-associated-data';
  const get = 'relationship-operations/get-relationship-associated-data';
  const report = 'reporting-operations/make-new-sa-report';
  const extract = 'relationship-operations/extract-geometry-from-point-clouds';
  for (const target of ['2024.1.0508.5', '2026.1.0529.7']) {
    for (const [family, repo, version, previous] of Object.entries({
      dotnet: ['briosa-dotnet', '0.5.1'],
      python: ['briosa-py', '0.5.1'],
      javascript: ['briosa-js', '0.5.3'],
    }).flatMap(([name, [source, before]]) => Object.values(clientReleases[name]).map((release) => [name, source, release, before]))) {
      const {previous: lastBefore, current: newest} = clientReleases[family];
      const onServer014 = version !== lastBefore;
      const current = (method) => {
        const source = `https://github.com/spatialanalyzer/${repo}/tree/v${version}/targets/${target}`;
        let contract;
        if (version === newest) {
          const page = html(`api/${family}/sa-${target}/${method}`);
          assert.equal(page(`a[href="${source}"]`).length, 1, `${family} ${target} ${method}`);
          assert.equal(page('meta[name="briosa:api-release"]').attr('content'), version);
          contract = page('.api-op');
        } else {
          const section = revision(family, method, version, target);
          assert.equal(section.find(`li[id="release-${version}-sa-${target}"] a[href="${source}"]`).length, 1, `${family} ${version} ${target} ${method}`);
          contract = section.find('.api-revision-contract');
        }
        assert.equal(contract.length, 1, `${family} ${version} ${target} ${method}`);
        assert.doesNotMatch(contract.text(), /Candidate Source|Planned for JavaScript 0\.6/i);
        // Only the Server 0.14.0 clients have the opt-in, and only on this read.
        if (!onServer014 || method !== get) assert.doesNotMatch(contract.text(), /allow_?partial_?results/i, `${family} ${version} ${target} ${method}`);
        const signature = contract.find('pre').first().text();
        if (family === 'python' && version === '0.5.3') {
          const prior = revision(family, method, '0.5.2', target).find('pre').first().text();
          assert.equal(signature, prior, `Python 0.5.3 keeps the 0.5.2 signature on ${target} for ${method}`);
        }
        return signature;
      };
      const input = {
        dotnet: (snake, camel, type, optional) => `IEnumerable<${type}>${optional ? '?' : ''} ${camel}${optional ? ' = null' : ''},`,
        python: (snake, camel, type, optional) => `${snake}: Iterable[${type}]${optional ? ' | None = None' : ''},`,
        javascript: (snake, camel, type, optional) => `readonly ${camel}${optional ? '?' : ''}: Iterable<${type}>${optional ? ' | undefined' : ''};`,
      }[family];
      const checkList = (method, snake, camel, type) => {
        const first = revision(family, method, previous, target).find('pre').first().text();
        assert.ok(first.includes(input(snake, camel, type, false)), `${family} ${previous} ${target} requires ${snake}`);
        assert.ok(current(method).includes(input(snake, camel, type, true)), `${family} ${version} ${target} ${snake}`);
        if (family === 'dotnet') {
          const last = revision(family, method, '0.5.2', target).find('pre').first().text();
          assert.ok(last.includes(input(snake, camel, type, true)), `.NET 0.5.2 already accepted ${snake} on ${target}`);
        }
        if (family === 'javascript') {
          const last = revision(family, method, '0.5.2', target).find('pre').first().text();
          assert.ok(last.includes(input(snake, camel, type, false)), `JavaScript 0.5.2 still required ${snake} on ${target}`);
        }
      };
      for (const [snake, camel] of [['individual_points', 'individualPoints'], ['point_groups', 'pointGroups'], ['point_clouds', 'pointClouds'], ['objects', 'objects']]) {
        checkList(set, snake, camel, snake === 'individual_points' ? 'PointName' : 'CollectionObjectName');
      }
      const before = revision(family, set, lastBefore, target).find('pre').first().text();
      assert.equal(current(set), before, `${family} ${version} ${target} keeps the ${lastBefore} Set signature`);
      if (target === '2026.1.0529.7') {
        checkList(extract, 'bounding_points', 'boundingPoints', 'PointName');
        const signature = current(extract);
        assert.ok(signature.includes(input('seed_points', 'seedPoints', 'PointName', false)));
        assert.ok(signature.includes({
          dotnet: 'GeometryType geometryType,',
          python: 'geometry_type: GeometryType,',
          javascript: 'readonly geometryType: GeometryType;',
        }[family]), family + ' requires the geometry type');
      } else {
        const page = html('api/' + family + '/sa-' + target + '/' + extract);
        assert.equal(page('meta[name="briosa:api-release"]').attr('content'), newest);
        assert.equal(page('meta[name="briosa:sa-target"]').attr('content'), target);
        assert.equal(page('.api-op').length, 0);
        assert.ok(page('article').text().includes('This method is not documented as available in Briosa ' + newest + ' for SA ' + target + '.'));
        assert.ok(page('article a[href="/api/' + family + '/sa-2026.1.0529.7/' + extract + '"]').length > 0);
        assert.equal(revision(family, extract, version, target).length, 0, `${family} ${version} never documents it for ${target}`);
        assert.equal(revision(family, extract, version, '2026.1.0529.7').length, 1, `${family} ${version} keeps it for SA 2026`);
      }
      // Both report names are object references until the current client.
      const name = version === newest ? 'CollectionItemName' : 'CollectionObjectName';
      const reportSignature = current(report);
      assert.ok(reportSignature.includes({
        dotnet: `${name}? saReportTemplate = null`,
        python: `sa_report_template: ${name} | None = None`,
        javascript: `readonly saReportTemplate?: ${name} | undefined;`,
      }[family]), `${family} ${version} ${target} takes the template as ${name}`);
      assert.ok(reportSignature.includes({
        dotnet: `${name} newSaReportName,`,
        python: `new_sa_report_name: ${name},`,
        javascript: `readonly newSaReportName: ${name};`,
      }[family]), `${family} ${version} ${target} requires the report name as ${name}`);
      if (family === 'javascript') {
        assert.ok(revision(family, report, previous, target).find('pre').first().text().includes('readonly saReportTemplate: CollectionObjectName;'));
      }
      const strict = current(get);
      const last = revision(family, get, {dotnet: '0.5.2', javascript: '0.5.3', python: '0.5.2'}[family], target).find('pre').first().text();
      assert.ok(strict.length > 0);
      // Python and JavaScript added a strict choice to the signature. Leaving it out
      // keeps the earlier call, which is the .NET signature in every release.
      const strictChoice = {
        dotnet: '',
        python: '        allow_partial_results: Literal[False] | None = None,\n',
        javascript: '  readonly allowPartialResults?: false | undefined;\n',
      }[family];
      if (onServer014) assert.ok(strict.includes(strictChoice), `${family} ${version} ${target} defaults to the strict Get`);
      assert.equal(onServer014 ? strict.replace(strictChoice, '') : strict, last, `${family} ${version} ${target} keeps its strict Get signature`);
    }
  }
});

test('both client releases for Server 0.14.0 keep the strict read first and the opt-in separate', () => {
  const get = 'relationship-operations/get-relationship-associated-data';
  const optIn = {
    dotnet: ['public Task<RelationshipAssociatedData> GetRelationshipAssociatedDataAsync(', 'public Task<RelationshipAssociatedDataWithRetrievals> GetRelationshipAssociatedDataWithRetrievalsAsync(', 'bool allowPartialResults,', 'allowPartialResults: true'],
    python: ['-> RelationshipAssociatedData: ...', '-> RelationshipAssociatedDataRead: ...', 'allow_partial_results: Literal[True],', 'allow_partial_results=True'],
    javascript: ['): Promise<RelationshipAssociatedData>;', '): Promise<RelationshipAssociatedDataWithOutputs>;', 'readonly allowPartialResults: true;', 'allowPartialResults: true'],
  };
  for (const [family, {previous, first, current}] of Object.entries(clientReleases)) for (const target of exactTargets) {
    const where = `${family} ${target}`;
    const [strict, partial, required, request] = optIn[family];
    const page = html(`api/${family}/sa-${target}/${get}`);
    const shown = {
      [first]: codes(revision(family, get, first, target).find('.api-revision-contract')),
      [current]: codes(page('.api-op')),
    };
    for (const [release, blocks] of Object.entries(shown)) {
      assert.equal(blocks.length, 4, `${where} ${release}`);
      assert.ok(blocks[0].includes(strict), `${where} ${release} strict signature`);
      assert.ok(!blocks[0].includes(partial) && !blocks[0].includes(required), `${where} ${release} strict signature has no opt-in`);
      assert.doesNotMatch(blocks[1], /allow_?partial_?results|WithRetrievals|WithOutputs/i, `${where} ${release} strict call`);
      assert.ok(blocks[2].includes(partial) && blocks[2].includes(required), `${where} ${release} opt-in signature`);
      assert.ok(blocks[3].includes(request), `${where} ${release} opt-in call`);
    }
    assert.deepEqual(shown[current], shown[first], `${where} read signatures and examples are the same in ${first} and ${current}`);
    assert.deepEqual(codes(revision(family, get, current, target).find('.api-revision-contract')), shown[current], `${where} history and current page agree`);
    const earlier = revision(family, get, previous, target).find('.api-revision-contract');
    assert.equal(earlier.length, 1, where);
    assert.doesNotMatch(earlier.text(), /allow_?partial_?results|WithRetrievals|WithOutputs|RelationshipAssociatedDataRead/i, `${where} ${previous} has only the strict read`);
  }
  for (const target of exactTargets) {
    const request = (section) => section.find('pre').filter((_, node) => section.find(node).text().includes('rpc GetRelationshipAssociatedData(')).first().text();
    assert.doesNotMatch(request(revision('grpc', get, '0.12.0', target)), /allow_partial_results/, target);
    assert.match(request(revision('grpc', get, '0.14.0', target)), /optional bool allow_partial_results = 2;/, target);
    const option = html(`api/grpc/sa-${target}/${get}`)('.api-op tr#request-allow-partial-results');
    assert.equal(option.length, 1, target);
    assert.equal(option.find('td').last().text().trim(), 'false', target);
  }
});

test('each client release states the server and compatibility it requires', () => {
  const clients = {dotnet: '.NET', python: 'Python', javascript: 'JavaScript'};
  for (const [family, {previous, first, current}] of Object.entries(clientReleases)) for (const target of exactTargets) {
    const where = `${clients[family]} ${target}`;
    const overview = (release) => flat(html(releaseBase(family, release, target))('article').text());
    for (const release of [previous, first, current]) {
      const command = {
        dotnet: `dotnet add package Briosa.${target} --version ${release}`,
        python: `python -m pip install briosa-${target.replaceAll('.', '-')}==${release}`,
        javascript: `npm install --save-exact briosa@npm:@spatialanalyzer/briosa-${target}@${release}`,
      }[family];
      assert.equal(html(releaseBase(family, release, target))('article pre').first().text().trim(), command, `${where} ${release} installs itself`);
    }
    const now = overview(current);
    assert.ok(now.includes(`Client ${current} requires Server 0.14.0 with compatibility 4.1 or a later revision of 4 for the same exact SA target.`), where);
    // A page can state a requirement more than once, so each statement has to agree.
    for (const [, release, revision] of now.matchAll(/Clients? (\d+\.\d+\.\d+) (?:needs?|requires?|accepts?) (?:Server 0\.14\.0 with )?compatibility (\d+\.\d+)/g)) {
      assert.equal(revision, {[current]: '4.1', [first]: '4.0'}[release], `${where} Client ${release}`);
    }
    assert.match(now, /rejects 0\.14\.0-dev\.2, which declares 4\.0, and Server 0\.13\.1 and earlier, even when you pin a version or an executable path/, where);
    assert.ok(now.includes(`Keep Client ${first} for a server that declares 4.0.`), where);
    assert.ok(now.includes(`Client ${first} accepts compatibility 4.0 or a later revision of 4, so it also works with Server 0.14.0 at 4.1.`), where);
    assert.match(now, /changes 95 inputs on 90 (?:functions and )?methods from CollectionObjectName to CollectionItemName\./, where);
    const before = overview(first);
    assert.ok(before.includes(`Client ${first} requires Server 0.14.0 or a later compatible release for the same exact SA target. It rejects Server 0.13.1 and earlier before launch`), where);
    assert.ok(before.includes(`Keep Client ${previous} for applications that use Server`), where);
    assert.doesNotMatch(before, new RegExp(`Client ${current.replaceAll('.', '\\.')} (?:requires|changes)|CollectionItemName`), `${where} ${first} describes its own inputs`);
    assert.doesNotMatch(overview(previous), /Server 0\.14\.0|compatibility 4\./, `${where} ${previous} never claims Server 0.14.0`);
  }
  for (const target of exactTargets) {
    const server = flat(html('api/grpc/sa-' + target)('article').text());
    assert.match(server, /The clients in the first row require compatibility 4\.1 or a later revision of 4\./, target);
    assert.match(server, /Servers 0\.12\.0, 0\.13\.0 and 0\.13\.1 reported compatibility 3\.3\./, target);
  }
});

for (const target of ['2024.1.0508.5', '2026.1.0529.7']) {
  test('the .NET 0.6.0 migration matches the previous and current declarations on SA ' + target, () => {
    const root = 'api/dotnet/sa-' + target;
    for (const release of ['0.8.0', '0.7.0']) {
      assert.equal(html(releaseBase('dotnet', release, target))('article pre').first().text().trim(),
        'dotnet add package Briosa.' + target + ' --version ' + release);
    }
    const page = html(root + '/0.6.0');
    const overview = page('article');
    const text = overview.text().replace(/\s+/g, ' ');
    assert.equal(overview.find('pre').first().text().trim(), 'dotnet add package Briosa.' + target + ' --version 0.6.0');
    assert.match(text, /scaleImagePercent and calibrationId changed from int to int\?\. Either call can throw MissingMethodException/);
    assert.match(text, /custom delegate supplies its own optional defaults\. Set those defaults to null/);
    assert.match(text, /default now omits the field\. Both 0 and default\(int\) send zero/);
    assert.match(text, /missing coordinate throws JsonException.*applications built against 0\.5\.2 that load 0\.6\.0 without rebuilding/);
    const previousDefaults = overview.find('table').filter((_, table) =>
      page(table).text().includes('Value Sent on Omission in 0.5.2'));
    assert.equal(previousDefaults.length, 1);
    const rows = previousDefaults.find('tbody tr').toArray().map(row =>
      page(row).find('td').toArray().map(cell => page(cell).text().trim()));
    const points = 'construction-operations-points-and-groups/';
    const calibration = 'instrument-operations-nikon-metrology-laser-radars-lr/lr-apdis-activate-mcm-calibration';
    const cases = [
      [points + 'construct-point-groups-from-vector-groups', 'ConstructPointGroupsFromVectorGroupsAsync', 'string', 'optionalGroupNameSuffix', '""'],
      [points + 'construct-points-at-intersection-of-principle-object-axes-and-surfaces', 'ConstructPointsAtIntersectionOfPrincipalObjectAxesAndSurfacesAsync', 'string', 'pointSuffix', '""'],
      ['construction-operations-callout-views-and-callouts/create-picture-callout', 'CreatePictureCalloutAsync', 'int', 'scaleImagePercent', '100'],
      [calibration, 'LrApdisActivateMcmCalibrationAsync', 'string', 'calibrationName', '""'],
      [calibration, 'LrApdisActivateMcmCalibrationAsync', 'int', 'calibrationId', '-1'],
    ];
    assert.deepEqual(rows, cases.map(([, method, , name, value]) => [method, name, value]));
    for (const [route, method, type, name, value] of cases) {
      const prior = revision('dotnet', route, '0.5.2', target).find('pre').first().text();
      const current = html(root + '/' + route)('.api-op pre').first().text();
      assert.ok(prior.includes(method + '(') && prior.includes(type + ' ' + name + ' = ' + value + ','), name);
      assert.ok(current.includes(method + '(') && current.includes(type + '? ' + name + ' = null,'), name);
      for (const release of ['0.6.0', '0.7.0', '0.8.0']) {
        assert.equal(revision('dotnet', route, release, target).find('pre').first().text(), current, release + ' ' + name);
      }
    }
    for (const [path, required] of [['/0.5.2/value-types', false], ['/0.6.0/value-types', true], ['/0.7.0/value-types', true], ['/value-types', true]]) {
      const page = html(root + path);
      const vector = page('article pre').filter((_, node) => page(node).text().includes('public sealed record Vector\n'));
      assert.equal(vector.length, 1);
      assert.equal(vector.text().includes('[System.Diagnostics.CodeAnalysis.SetsRequiredMembers]'), required);
      for (const axis of ['X', 'Y', 'Z']) {
        assert.ok(vector.text().includes('public ' + (required ? 'required ' : '') + 'double ' + axis + ' { get; init; }'), axis);
      }
    }
  });

  test('JavaScript 0.6.0 pins the right package and explains both module systems on SA ' + target, () => {
    const root = 'api/javascript/sa-' + target;
    const alias = 'briosa@npm:@spatialanalyzer/briosa-' + target;
    assert.equal(html(root + '/0.5.3')('article pre').first().text().trim(), 'npm install ' + alias + '@0.5.3');
    // Clients 0.7.0 and 0.8.0 keep the module loading that 0.6.0 introduced.
    for (const release of ['0.6.0', '0.7.0', '0.8.0']) {
      const overview = html(releaseBase('javascript', release, target))('article');
      const text = overview.text().replace(/\s+/g, ' ');
      assert.equal(overview.find('pre').first().text().trim(), 'npm install --save-exact ' + alias + '@' + release);
      assert.ok(text.includes('^20.19.0 || ^22.13.0 || >=23.5.0 <27'), release);
      assert.match(text, /engine-strict=true, npm stops with EBADENGINE/, release);
      assert.ok(text.includes("const { createBriosaClient } = require('briosa')"), release);
      assert.match(text, /0\.5\.x, use dynamic import\. Synchronous require\('briosa'\) fails with ERR_PACKAGE_PATH_NOT_EXPORTED/, release);
      assert.match(text, /TypeScript 6\.0\.3.*NodeNext or CommonJS.*import briosa = require\('briosa'\)/, release);
      assert.match(text, /TypeScript 5\.6\.3.*NodeNext.*await import\('briosa'\).*'resolution-mode': 'import'.*skipLibCheck to true/, release);
      assert.match(text, /pass undefined to leave it out of the request\. Passing null rejects the call locally with a TypeError/, release);
      const report = revision('javascript', 'reporting-operations/make-new-sa-report', release, target).find('.api-revision-contract').text().replace(/\s+/g, ' ');
      assert.match(report, release === '0.6.0'
        ? /await makeNewSaReport\(briosa, \{ newSaReportName \}\).*Servers 0\.10\.0 through 0\.13\.1 accept this request\. Client 0\.5\.x requires a template/
        : /await makeNewSaReport\(briosa, \{ newSaReportName \}\).*Server 0\.14\.0 accepts this request\. Client 0\.5\.x requires a template/, release);
    }
  });
}

test('installation guidance identifies the public packages and keeps a fallback for mirrors', () => {
  const installPage = html('install');
  const releases = html('docs/releases');
  const checkLink = (page, label, href) => {
    const link = page('article a').filter((_, node) => page(node).text().trim() === label);
    assert.equal(link.length, 1, label);
    assert.equal(link.attr('href'), href, label);
  };
  for (const [page, catalogLabel, assetsLabel, version, servers] of [
    [installPage, 'Public downloads catalog', 'Server 0.14.0 release assets', '0.14.0', 'Servers 0.13.1 and 0.14.0'],
    [html('docs/deployment/windows'), 'signed public catalog', 'Server 0.14.0 assets', '0.14.0', 'Servers 0.13.1 and 0.14.0'],
    [releases, 'Briosa Downloads', 'Server 0.13.1 release assets', '0.13.1', 'Server 0.13.1'],
  ]) {
    const text = page('article').text().replace(/\s+/g, ' ');
    assert.match(text, new RegExp(`signed public catalog (?:includes|offers) Installer 0\\.4\\.2 and ${servers.replaceAll('.', '\\.')} for (?:both SA targets|SA 2024\\.1\\.0508\\.5 and 2026\\.1\\.0529\\.7)\\.`), catalogLabel);
    assert.doesNotMatch(text, /public catalog (?:listed|offered|included) (?:Installer 0\.4\.1|0\.4\.1|Server 0\.13\.0)/, catalogLabel);
    checkLink(page, catalogLabel, 'https://briosa.dev/downloads');
    checkLink(page, assetsLabel, 'https://github.com/spatialanalyzer/briosa/releases/tag/v' + version);
  }
  assert.match(releases('article').text().replace(/\s+/g, ' '), /signed public catalog includes 0\.13\.1 and 0\.14\.0 on both targets\./);
  checkLink(releases, '0.14.0 release', 'https://github.com/spatialanalyzer/briosa/releases/tag/v0.14.0');
  checkLink(releases, 'Choose the matching server', '/install#install-a-briosa-server');
  checkLink(installPage, 'run the GitHub setup package', '#install-and-open-the-app');
  assert.equal(installPage('#install-a-briosa-server').length, 1);
  assert.equal(installPage('#install-and-open-the-app').length, 1);
  const install = installPage('article').text().replace(/\s+/g, ' ');
  assert.match(install, /exact SpatialAnalyzer \(SA\) release, 2024\.1\.0508\.5 or 2026\.1\.0529\.7/);
  assert.match(install, /If your catalog or mirror lacks 0\.14\.0, download .*?Verify the SHA-256 checksum before extraction/);
  assert.match(install, /If your source lacks Installer 0\.4\.2, close the app and run the GitHub setup package/);
});

test('the recovery examples pass the mode only where the client requires it', () => {
  const $ = html('docs/getting-started/run-the-server');
  const section = $('#diagnose-or-recover-the-sdk').nextUntil('h2');
  const examples = {
    csharp: /await briosa\.RecoverSpatialAnalyzerSdkAsync\(\);\s*sdk = await briosa\.ConnectToSpatialAnalyzerAsync\(\);/,
    python: /await briosa\.recover_spatial_analyzer_sdk\(\s*SpatialAnalyzerSdkRecoveryMode\.REPLACE_WITHOUT_REPLAY,?\s*\)\s*sdk = await briosa\.connect_to_spatial_analyzer\(\)/,
    ts: /await briosa\.recoverSpatialAnalyzerSdk\('replaceWithoutReplay'\);\s*sdk = await briosa\.connectToSpatialAnalyzer\(\);/,
  };
  for (const [language, expected] of Object.entries(examples)) {
    const block = section.find('.language-' + language + ' pre');
    assert.equal(block.length, 1, language);
    assert.match(block.text(), expected, language);
  }
});

test('optional input advice preserves earlier JavaScript requirements and the .NET template floor', () => {
  const guide = html('docs/getting-started/run-the-server')('article').text().replace(/\s+/g, ' ');
  assert.match(guide, /JavaScript\/TypeScript 0\.5\.x requires the template, all four lists and, on SA 2026, the bounding points\./);
  for (const target of ['2024.1.0508.5', '2026.1.0529.7']) {
    for (const release of ['0.6.0', '0.7.0', '0.8.0']) {
      const net = html(releaseBase('dotnet', release, target))('article').text().replace(/\s+/g, ' ');
      assert.match(net, /You can omit saReportTemplate from MakeNewSaReportAsync on Servers 0\.10\.0 through 0\.13\.1\./, release);
    }
    const set = 'relationship-operations/set-relationship-associated-data';
    for (const [version, optional] of [['0.4.0', true], ['0.5.3', false], ['0.6.0', true], ['0.7.0', true], ['0.8.0', true]]) {
      const declaration = revision('javascript', set, version, target).find('pre').first().text();
      for (const name of ['individualPoints', 'pointGroups', 'pointClouds', 'objects']) {
        assert.ok(declaration.includes(name + (optional ? '?:' : ':')), `${target} ${version} ${name}`);
      }
    }
  }
});

test('the install guide and enum warning match the client and installer releases', () => {
  const install = html('install');
  const installer = 'https://github.com/spatialanalyzer/briosa-installer/releases/download/v0.4.2/briosa-installer-0.4.2-win-x64';
  for (const suffix of ['-setup.exe', '-setup.exe.sha256', '.zip', '.zip.sha256', '.provenance.json']) {
    assert.ok(install(`a[href="${installer}${suffix}"]`).length, suffix);
  }
  const guide = html('docs/getting-started/run-the-server')('article').text();
  for (const target of ['2024.1.0508.5', '2026.1.0529.7']) {
    assert.ok(guide.includes(`dotnet add package Briosa.${target} --version 0.8.0`));
    assert.ok(guide.includes(`briosa-${target.replaceAll('.', '-')}==0.7.0`));
    assert.ok(guide.includes(`npm install --save-exact briosa@npm:@spatialanalyzer/briosa-${target}@0.8.0`));
    const values = html(`api/python/sa-${target}/value-types`)('article').text();
    assert.match(values, /0\.5\.0 (?:and|or) 0\.5\.1/);
    assert.match(values, /ObjectType\s*SURFACE\s*POLY_SURFACE/);
  }
  const warning = html('docs/releases')('#python-enum-corrections').nextUntil('h3').text();
  assert.match(warning, /0\.5\.0 and 0\.5\.1/);
  assert.match(warning, /TRANSFORMATION_MATRIX_TIMESTAMP\s*FRAME_NAME_TRANSFORMATION_MATRIX_TIMESTAMP/);
});

for (const target of ['2024.1.0508.5', '2026.1.0529.7']) {
  test('the released JavaScript resolver accepts cancellation for SA ' + target, () => {
    for (const release of ['0.6.0', '0.7.0', '0.8.0']) {
      const selection = html(releaseBase('javascript', release, target) + '/installation-selection')('article');
      assert.match(selection.find('pre').text(), /resolveInstallation\(\s*selection\?: BriosaServerSelection,\s*signal\?: AbortSignal,\s*platform\?: DiscoveryPlatform,\s*\): Promise<BriosaInstallation>;/, release);
      assert.match(selection.text(), /abort reason/i, release);
      const resolver = 'https://github.com/spatialanalyzer/briosa-js/blob/v' + release + '/targets/' + target + '/src/serverDiscovery.ts#L283';
      assert.equal(selection.find('a[href="' + resolver + '"]').length, 1, release);
      assert.doesNotMatch(selection.find('pre').text(), /discoverInstallations\([^)]*signal/, release);
    }
  });

  test('Python upgrade examples use the owning operation group for SA ' + target, () => {
    const guide = html('docs/releases')('article').text();
    const methods = [
      ['gdt-analysis', 'gdt_operations', 'get_gdt_options'],
      ['construction-operations-points-and-groups', 'construction_operations', 'construct_point_groups_from_vector_groups'],
      ['construction-operations-points-and-groups', 'construction_operations', 'construct_points_at_intersection_of_principal_object_axes_and_surfaces'],
      ['construction-operations-callout-views-and-callouts', 'construction_operations', 'create_picture_callout'],
      ['instrument-operations-nikon-metrology-laser-radars-lr', 'instrument_operations', 'lr_apdis_activate_mcm_calibration'],
    ];
    for (const [group, owner, method] of methods) {
      const call = 'client.' + owner + '.' + method;
      // The MP label uses "Principle" where the Python method uses "principal".
      const slug = method.replaceAll('_', '-').replace('principal', 'principle');
      const page = html('api/python/sa-' + target + '/' + group + '/' + slug);
      assert.ok(guide.includes(call), call);
      assert.ok(page('.api-op').text().includes(call), call);
    }
  });

  test('the .NET reference gives the distance result and target-specific members for SA ' + target, () => {
    for (const release of ['0.6.0', '0.7.0', '0.8.0']) {
      const page = html(releaseBase('dotnet', release, target) + '/value-types');
      const types = page('article');
      const records = types.find('pre').map((_, node) => page(node).text()).get();
      const distance = records.find(code => code.includes('record GetPointToPointDistanceResult'));
      assert.ok(distance, release);
      for (const member of ['Vector VectorRepresentation', 'double XValue', 'double YValue', 'double ZValue', 'double Magnitude']) {
        assert.ok(distance.includes('public required ' + member + ' { get; init; }'), release + ' ' + member);
      }
      const url = 'https://github.com/spatialanalyzer/briosa-dotnet/blob/v' + release + '/targets/' + target + '/src/Briosa.Client/OperationResults.cs';
      assert.ok(types.find('a[href="' + url + '"]').length > 0, release);
      const cone = records.find(code => code.includes('record GetConePropertiesResult'));
      assert.ok(cone, release);
      const hasCutLength = target === '2026.1.0529.7';
      assert.equal(cone.includes('public required double CutLengthFromApex { get; init; }'), hasCutLength, release);
      assert.equal(records.join('\n').match(/\bCutLengthFromApex\b/g)?.length ?? 0, hasCutLength ? 1 : 0, release);
    }
  });

  test('gRPC accepts an omitted report template for SA ' + target, () => {
    const report = 'reporting-operations/make-new-sa-report';
    const field = (contract, name) => contract.find('tr').filter((_, row) => contract.find(row).find('code').first().text() === name);
    const value = (contract, name) => flat(field(contract, name).first().find('td').last().text()).trim();
    const released = revision('grpc', report, '0.12.0', target).find('.api-revision-contract');
    assert.equal(value(released, 'new_sa_report_name'), 'Required');
    assert.equal(value(released, 'sa_report_template'), 'Omitted');
    assert.match(released.text(), /skips the template setter/);
    assert.doesNotMatch(released.text(), /CollectionItemName|new_sa_report_item|sa_report_template_item/);
    // Server 0.14.0 adds an item field beside each name. The template stays optional.
    const contract = html('api/grpc/sa-' + target + '/' + report)('.api-op');
    for (const name of ['new_sa_report_name', 'new_sa_report_item']) {
      assert.equal(value(contract, name), 'Exactly one of new_sa_report_name and new_sa_report_item', name);
    }
    for (const name of ['sa_report_template', 'sa_report_template_item']) assert.equal(value(contract, name), 'Omitted', name);
    assert.match(flat(contract.text()), /Omit this field and sa_report_template_item to skip the template setter\. Supply at most one of them\./);
    for (const line of [
      'optional CollectionObjectName new_sa_report_name = 1;',
      'optional CollectionObjectName sa_report_template = 2;',
      'optional CollectionItemName new_sa_report_item = 3;',
      'optional CollectionItemName sa_report_template_item = 4;',
    ]) assert.ok(contract.find('pre').first().text().includes(line), line);
  });
}

for (const target of ['2024.1.0508.5', '2026.1.0529.7']) {
  test('the shared gRPC reference distinguishes Server 0.13.1 behavior on SA ' + target, () => {
    // Server 0.12.0's reference also covers 0.13.0 and 0.13.1. Its methods are
    // history revisions, and its groups keep the shared note at the release address.
    const method = (name) => {
      const section = revision('grpc', name, '0.12.0', target);
      assert.equal(section.find('.api-revision-contract').length, 1, name);
      const entry = section.find('li[id="release-0.12.0-sa-' + target + '"]');
      assert.equal(entry.find('a[href="https://github.com/spatialanalyzer/briosa/tree/v0.13.1/targets/' + target + '"]').length, 1, name);
      const group = 'api/grpc/sa-' + target + '/0.12.0/' + name.split('/')[0];
      assert.equal(entry.find('a[href="/' + group + '"]').text(), 'Group Notes', name);
      assert.equal(html(group)('.api-same-contract').text(), 'Servers 0.13.0 and 0.13.1 serve this same contract; Release Status lists their changes.');
      const current = html('api/grpc/sa-' + target + '/' + name);
      assert.equal(current('.api-op').length, 1, name);
      assert.equal(current('a[href="https://github.com/spatialanalyzer/briosa/tree/v0.14.0/targets/' + target + '"]').length, 1, name);
      assert.equal(current('.api-same-contract').length, 0, name);
      // Server 0.14.0 keeps each of these contracts except the read, which gains an option.
      const unchanged = name !== 'relationship-operations/get-relationship-associated-data';
      assert.equal(section.find('li[id="release-0.14.0-sa-' + target + '"]').length, unchanged ? 1 : 0, name);
      return section;
    };
    const body = section => section.find('.api-revision-contract').text().replace(/\s+/g, ' ');
    const rowOf = (section, id) => section.find('tr[id="' + section.find('h2[id]').attr('id') + '-' + id + '"]');
    const lastCell = (section, name) => {
      const row = rowOf(section, 'request-' + name.replaceAll('_', '-'));
      assert.equal(row.length, 1, name);
      return row.find('td').last().text().trim();
    };
    const relationship = id => method('relationship-operations/' + id);
    const listRule = 'Required in 0.12.0 and 0.13.0, optional in 0.13.1';
    const set = relationship('set-relationship-associated-data');
    for (const field of ['individual_points', 'point_groups', 'point_clouds', 'objects']) {
      assert.equal(lastCell(set, field), listRule);
    }
    assert.match(body(set), /at least one of the four list wrappers/);
    assert.match(body(set), /NOT_EMPTY.*point_groups\.values/);
    assert.match(body(set), /omits all four wrappers.*no request_validation/);
    assert.match(body(set), /skipped setter.*kept or cleared/);
    const get = relationship('get-relationship-associated-data');
    assert.match(body(get), /DataLoss.*sdk-output-retrieval-failed.*Completed.*No partial/);
    assert.match(body(get), /if the worker reports a per-call SDK getter fault, that fault takes precedence even when other getters return false\./);
    assert.match(body(get), /If the worker exits before replying, completion can be unknown\. Check the returned replay guidance and application state/);
    assert.match(body(get), /OPERATION_FAILURE_KIND_SDK_CALL_FAULTED and diagnostic code sdk-output-getter-faulted\./);
    assert.match(body(get), /only the faulted output carries that code\. A refused list in the same call keeps sdk-output-retrieval-failed\./);
    assert.doesNotMatch(body(get), /allow_partial_results|output-getters-refused|0\.14\.0/);
    assert.match(rowOf(get, 'response-associated-data').text(), /Relationship Type, Individual Points, Point Groups, Point Clouds, Objects/);
    for (const name of ['create-points-to-objects-map', 'get-objects-from-points-to-objects-map-point-list']) {
      assert.equal(lastCell(relationship(name), 'points_to_objects_map_name'),
        'Empty string in 0.13.1, the word Empty in 0.12.0 and 0.13.0');
    }
    if (target === '2026.1.0529.7') {
      assert.equal(lastCell(relationship('extract-geometry-from-point-clouds'), 'bounding_points'), listRule);
      assert.equal(lastCell(relationship('set-relationship-auto-vectors-group-default-prefix'), 'non_geom_rel_vg_default_prefix'),
        'Auto Vectors: and one space in 0.13.1, no trailing space in 0.12.0 and 0.13.0');
    } else {
      for (const id of ['extract-geometry-from-point-clouds', 'set-relationship-auto-vectors-group-default-prefix']) {
        const unavailable = html('api/grpc/sa-' + target + '/relationship-operations/' + id);
        assert.equal(unavailable('.api-op').length, 0);
        assert.equal(revision('grpc', 'relationship-operations/' + id, '0.12.0', target).length, 0, id);
      }
    }
    const mesh = method('cloud-and-mesh-operations/generate-general-mesh');
    assert.match(lastCell(mesh, 'maximum_triangle_size'), /^0\.050000 in 0\.13\.1, 0 in 0\.12\.0 and 0\.13\.0$/);
    assert.match(lastCell(mesh, 'smallest_hole_diameter'), /^0\.250000 in 0\.13\.1, 0 in 0\.12\.0 and 0\.13\.0$/);
    assert.match(body(mesh), /SUPPORTED_CHOICE.*json_file\.embedded_file/);
    for (const [name, list] of [['objects', 'object_names'], ['relationships', 'relationships']]) {
      const page = method('view-control/highlight-' + name);
      assert.equal(lastCell(page, 'high_light_' + name), 'false');
      assert.match(lastCell(page, list), /empty list in 0\.12\.0 and 0\.13\.0/i);
      assert.match(body(page), /skips the list setter and sends the flag alone/);
      assert.match(body(page), /public call still needs licensed confirmation/);
    }
    for (const order of ['zxz', 'zyz']) {
      const angles = method('construction-operations-other-mp-types/decompose-transform-into-doubles-euler-' + order);
      assert.match(body(angles), /second_rz.*1e-5.*DataLoss.*result-mapping-failed/);
      assert.match(body(angles), /still needs licensed confirmation/);
    }
  });

  test('published clients document their own requirements with Server 0.13.1 on SA ' + target, () => {
    const association = 'set-relationship-associated-data';
    const methods = target === '2024.1.0508.5' ? [association] : [association, 'extract-geometry-from-point-clouds'];
    for (const family of ['dotnet', 'python', 'javascript']) {
      for (const method of methods) {
        const version = clientReleases[family].previous;
        // The group at the release address names the release, and the method's
        // history keeps the text that release published.
        const page = html(releaseBase(family, version, target) + '/relationship-operations');
        const text = revision(family, 'relationship-operations/' + method, version, target).find('.api-revision-contract').text().replace(/\s+/g, ' ');
        assert.equal(page('meta[name="briosa:api-release"]').attr('content'), version);
        assert.equal(page('meta[name="briosa:sa-target"]').attr('content'), target);
        assert.deepEqual(page('.api-applies .sl-chip').toArray().map(node => page(node).text().trim()),
          ['SA ' + target, 'Client ' + version]);
        assert.match(text, /Server 0\.13\.1/);
        assert.doesNotMatch(text, /planned for Server 0\.13\.1|planned for JavaScript|0\.14\.0|allow_?partial_?results/i);
        if (family === 'javascript') {
          assert.match(text, /With Client 0\.6\.0 and Server 0\.13\.1/);
          assert.match(text, /undefined.*null.*TypeError.*empty list.*reject/i);
          assert.match(text, /Client 0\.5\.x and Servers 0\.10\.0 through 0\.13\.0 require/);
          if (method === association) {
            assert.match(text, /rejects requests that omit all four lists/);
            assert.match(text, /MP code 2 for individual points, point groups or point clouds alone/);
            assert.match(text, /MP code 3 for objects alone, point groups with objects, and all four lists together/);
          } else {
            assert.match(text, /nonempty seedPoints/);
          }
        } else {
          assert.match(text, /Server 0\.13\.0/);
          assert.doesNotMatch(text, /0\.6\.0/);
          if (method === association) {
            assert.match(text, /at least one list/i);
            assert.match(text, /empty list.*fails validation/i);
          }
        }
      }
    }
  });
}

for (const target of exactTargets) {
  test('both client releases for Server 0.14.0 document their own requirements on SA ' + target, () => {
    const association = 'set-relationship-associated-data';
    const methods = target === '2024.1.0508.5' ? [association] : [association, 'extract-geometry-from-point-clouds'];
    for (const [family, {first, current}] of Object.entries(clientReleases)) {
      for (const version of [first, current]) for (const method of methods) {
        const where = `${family} ${version} ${method}`;
        const group = releaseBase(family, version, target) + '/relationship-operations';
        const page = html(version === current ? group + '/' + method : group);
        const contract = version === current ? page('.api-op')
          : revision(family, 'relationship-operations/' + method, version, target).find('.api-revision-contract');
        const text = flat(contract.text());
        assert.equal(page('meta[name="briosa:api-release"]').attr('content'), version, where);
        assert.equal(page('meta[name="briosa:sa-target"]').attr('content'), target, where);
        assert.deepEqual(page('.api-applies .sl-chip').toArray().map(node => page(node).text().trim()),
          ['SA ' + target, 'Client ' + version], where);
        assert.match(text, /Server 0\.14\.0/, where);
        assert.doesNotMatch(text, /planned for|candidate source|allow_?partial_?results/i, where);
        if (family === 'javascript') {
          assert.ok(text.includes(`With Client ${version} and Server 0.14.0`), where);
          assert.match(text, /undefined.*null.*TypeError.*empty list.*reject/i, where);
          assert.match(text, /Client 0\.5\.x and Servers 0\.10\.0 through 0\.13\.0 require/, where);
          if (method === association) {
            assert.match(text, /rejects requests that omit all four lists/, where);
            assert.match(text, /MP code 2 for individual points, point groups or point clouds alone/, where);
            assert.match(text, /MP code 3 for objects alone, point groups with objects, and all four lists together/, where);
          } else {
            assert.match(text, /nonempty seedPoints/, where);
          }
        } else {
          assert.match(text, /Server 0\.13\.0/, where);
          if (method === association) {
            assert.match(text, /at least one list/i, where);
            assert.match(text, /empty list.*fails validation/i, where);
          }
        }
      }
    }
  });
}

for (const target of ['2024.1.0508.5', '2026.1.0529.7']) {
  test('SDK generation timeouts and Windows launch paths stay explicit on SA ' + target, () => {
    for (const action of ['stop', 'recover']) {
      const page = html('api/python/sa-' + target + '/' + action + '-spatial-analyzer-sdk');
      const body = page('article').text().replace(/\s+/g, ' ');
      const request = action === 'stop' ? 'stop' : 'recovery';
      assert.match(body, /Since Python 0\.5\.2, timeout covers.*state read.*remaining time/);
      assert.ok(body.includes(`transport-deadline-exceeded without sending the ${request} request`), target + ' ' + action);
      assert.match(body, /already accepted.*inspect SDK state/);
    }
    const launch = html('api/javascript/sa-' + target + '/launch-spatial-analyzer')('article').text().replace(/\s+/g, ' ');
    assert.match(launch, /JavaScript 0\.5\.3.*jobFilePath.*fully qualified.*UNC.*extended-length/);
    assert.match(launch, /single leading separator.*TypeError/);
    assert.match(launch, /server checks that the file exists/i);
  });
}

for (const target of ['2024.1.0508.5', '2026.1.0529.7']) {
  test('gRPC distinguishes Any, omitted and unspecified types on SA ' + target, () => {
    const readMethod = route => {
      const page = html('api/grpc/sa-' + target + '/' + route);
      assert.equal(page('.api-op').length, 1, route);
      return page('.api-op').text().replace(/\s+/g, ' ');
    };
    const feature = 'gdt-analysis/';
    const cases = [
      'get-feature-check-datum-references', 'get-feature-check-cylinder-eval-options',
      'set-feature-check-cylinder-eval-options', 'evaluate-feature-check',
      'enabledisable-datum-alignment-for-feature-check', 'datum-alignment',
      'set-feature-check-reporting-frame', 'get-feature-check-reporting-frame',
      'set-feature-check-reporting-options', 'get-feature-check-reporting-options',
    ];
    for (const id of cases) {
      const text = readMethod(feature + id);
      assert.match(text, /0\.13\.1 preserves.*ITEM_TYPE_ANY/);
      assert.match(text, /feature_check\.item_type defaults to ITEM_TYPE_FEATURE_CHECK/);
      assert.match(text, /ITEM_TYPE_UNSPECIFIED.*SUPPORTED_CHOICE/);
      assert.match(text, /Servers 0\.12\.0 and 0\.13\.0.*explicit/);
      if (id === 'enabledisable-datum-alignment-for-feature-check') {
        assert.match(text, /alignment\.item_type defaults to ITEM_TYPE_ALIGNMENT/);
      }
    }
    for (const id of ['make-gdt-datum-annotation', 'make-gdt-feature-check-annotation']) {
      const text = readMethod('gdt-construction/' + id);
      assert.match(text, /ITEM_TYPE_ANY.*auxiliary_geometry_relationship\.item_type defaults to ITEM_TYPE_RELATIONSHIP/);
      assert.match(text, /ITEM_TYPE_UNSPECIFIED.*SUPPORTED_CHOICE/);
    }
    for (const [id, name, fallback] of [
      [feature + 'set-feature-check-reporting-frame', 'reporting_frame', 'FRAME'],
      ['gdt-construction/make-surface-face-list-from-surface', 'surface', 'SURFACE'],
    ]) {
      const text = readMethod(id);
      assert.match(text, /0\.13\.1 preserves.*OBJECT_TYPE_ANY/);
      assert.ok(text.includes(name + '.object_type defaults to OBJECT_TYPE_' + fallback), id);
      assert.match(text, /OBJECT_TYPE_UNSPECIFIED.*same default as omission/);
    }
    for (const id of [
      feature + 'feature-inspection-auto-filter', feature + 'evaluate-feature-checks',
      feature + 'generate-feature-check-summary', 'gdt-construction/delete-feature-checks',
      'instrument-operations/auto-measure-batch-of-features',
      'relationship-operations/generate-geometry-relationship-summary',
    ]) {
      assert.match(readMethod(id), /uses ITEM_TYPE_ANY when the field is absent or set to ITEM_TYPE_UNSPECIFIED/);
    }
  });
}

for (const target of ['2024.1.0508.5', '2026.1.0529.7']) {
  test('datum choices use the ItemType wire numbers on SA ' + target, () => {
    for (const name of ['get', 'set']) {
      const page = html('api/grpc/sa-' + target + '/gdt-analysis/' + name + '-datum-measurements');
      const datum = page('.api-op').text().replace(/\s+/g, ' ');
      assert.match(datum, /Omit datum\.item_type to select ITEM_TYPE_ANY\./);
      assert.match(datum, /explicit ITEM_TYPE_UNSPECIFIED \(0\) fails with InvalidArgument and SUPPORTED_CHOICE on datum\.item_type/);
      assert.match(datum, /0\.13\.1 also checks that the supplied ItemType name.*ObjectType/);
      assert.match(datum, /ITEM_TYPE_PLANE \(26\)\. The numeric value of OBJECT_TYPE_PLANE is 17\b[^.]*\bITEM_TYPE_ELLIPSE\b/);
      assert.match(datum, /ITEM_TYPE_EVENT.*InvalidArgument.*SUPPORTED_CHOICE.*datum\.item_type/);
    }
  });
}

const pythonExitCodes = [
  ['2', 'server-configuration-invalid'],
  ['3', 'server-endpoint-bind-failed'],
  ['Any other, or unavailable', 'server-process-exited'],
];

function tableRows($, heading) {
  const section = $('#' + heading).nextUntil('h2, h3');
  const table = section.filter('table').add(section.find('table'));
  assert.equal(table.length, 1, heading);
  return table.find('tbody tr').toArray().map(row =>
    $(row).find('td').toArray().map(cell => $(cell).text().trim()));
}

for (const target of ['2024.1.0508.5', '2026.1.0529.7']) {
  const route = 'api/python/sa-' + target + '/';
  const article = page => html(route + page)('article').text().replace(/\s+/g, ' ');

  test('Python 0.5.3 maps observed exits during the initial server checks on SA ' + target, () => {
    for (const release of ['0.5.3', '0.6.0', '0.7.0']) {
      const address = releaseBase('python', release, target) + '/';
      const page = html(address + 'installation-selection');
      const exit = page('#early-server-exits').nextUntil('h2, h3').text().replace(/\s+/g, ' ');
      assert.deepEqual(tableRows(page, 'early-server-exits'), pythonExitCodes, release);
      assert.match(exit, /GetServerInfo and ListCapabilities.*detects an exit before accepting both replies/, release);
      assert.match(exit, /0\.5\.0 through 0\.5\.2 report server-process-exited.*exit codes 2 and 3/, release);
      assert.match(exit, /0\.13\.1 exits with code 2 for invalid configuration.*code 3.*bind/, release);
      assert.match(exit, /0\.10\.0 through 0\.13\.0 use code 2 only for invalid logging or telemetry settings and never use code 3/, release);
      assert.match(exit, /standard error.*only/, release);
      assert.match(exit, /checks the process again before accepting.*exit even if a listener answered/, release);
      assert.match(exit, /nothing answers.*keeps running.*startup-timeout/, release);
      assert.match(exit, /ends when the client accepts both replies.*SDK starts can raise BriosaTransportError/, release);
      if (release !== '0.5.3') assert.match(exit, /Server 0\.14\.0 uses the same codes as Server 0\.13\.1\./, release);
      const start = flat(html(address + 'start')('article').text());
      assert.match(start, /ValueError if the total is smaller/, release);
      assert.match(start, /max_file_size_mib=300.*200 MiB.*exit code 2.*server-configuration-invalid/, release);
    }
    const older = article('0.5.2/installation-selection');
    assert.match(older, /Python 0\.5\.2 reports server-process-exited.*exit codes 2 and 3/);
    assert.doesNotMatch(older, /Client 0\.5\.3/);
  });

  test('Python distinguishes stale and excluded path pins on SA ' + target, () => {
    for (const release of ['0.5.3', '0.6.0', '0.7.0']) {
      const address = releaseBase('python', release, target) + '/';
      const page = html(address + 'installation-selection');
      const discovery = page('#startup-failures').nextUntil('h2, h3').text().replace(/\s+/g, ' ');
      const rows = tableRows(page, 'startup-failures');
      assert.deepEqual(rows.slice(0, 2), [
        ['The executable_path pin points to an installation with a missing required file or invalid metadata', 'server-installation-invalid'],
        ['The executable_path pin names a valid installation and allowed_scopes excludes portable', 'server-installation-incompatible'],
      ], release);
      assert.match(discovery, /missing executable reports server-installation-invalid whatever the scopes are/, release);
      assert.match(discovery, /pin is valid and allowed_scopes excludes portable.*suggests installation_id.*contains no path/, release);
      assert.match(discovery, /protection check gets a server-installation-unprotected diagnostic/, release);
      assert.match(discovery, /no candidates and detects a missing required file or invalid server metadata, the selection code is server-installation-invalid\./, release);
      assert.match(discovery, /damaged executable can pass this check\. If Windows refuses to launch it, start\(\) reports server-process-start-failed\./, release);
      assert.match(discovery, /Installer's own product.*receipt and skips it.*server-distribution-not-found/, release);
      assert.ok(page('article a').toArray().some(a => page(a).attr('href') ===
        'https://github.com/spatialanalyzer/briosa-py/blob/v' + release + '/targets/' + target + '/src/briosa/installation_models.py'), release);
    }
  });

  test('Python SDK errors describe the failure and require a fresh state check on SA ' + target, () => {
    for (const [release, servers] of [['0.5.3', 'Servers 0.13.0 and 0.13.1'], ['0.6.0', 'Server 0.14.0'], ['0.7.0', 'Server 0.14.0']]) {
      const address = releaseBase('python', release, target) + '/';
      const page = html(address + 'lifecycle');
      const heading = 'application-state-on-sdk-application-errors';
      assert.deepEqual(tableRows(page, heading), [
        ['APPLICATION_NOT_FOUND', 'NOT_RUNNING'],
        ['APPLICATION_AMBIGUOUS', 'AMBIGUOUS'],
      ], release);
      const state = page('#' + heading).nextUntil('h2, h3').text().replace(/\s+/g, ' ');
      assert.match(state, /An SDK lifecycle call that fails with kind APPLICATION_NOT_FOUND or APPLICATION_AMBIGUOUS raises BriosaSpatialAnalyzerError with the matching kind\./, release);
      assert.match(state, /ownership is NONE, application_generation is None, state_revision is 0 and state\.diagnostic_code is None/, release);
      assert.ok(state.includes(`On ${servers}, a busy SDK lifecycle lock can cause Connect and Reconnect to fail with sdk-lifecycle-transition-in-progress before the server checks the SDK generation.`), release);
      assert.match(state, /Once the request acquires the lock, the server checks the SDK generation before reading application state\. A stale generation fails with sdk-generation-stale even when the application is absent\./, release);
      assert.match(state, /Both conflicts raise BriosaSpatialAnalyzerSdkError\. After sdk-generation-stale, call get_spatial_analyzer_sdk_state\(\) to refresh the SDK generation before deciding how to proceed\. Reading application state alone leaves the cached SDK generation unchanged\./, release);
      assert.match(state, /Once the generation and connectability checks pass, Connect and Reconnect report APPLICATION_NOT_FOUND for any application state other than RUNNING or AMBIGUOUS,/, release);
      assert.match(state, /The error leaves the client's retained application state unchanged\./, release);
      assert.match(state, /never report the ambiguous kind.*retained state supplies the generation guard for close_owned_spatial_analyzer\(\)\. Call get_spatial_analyzer_state\(\) to refresh the application state/, release);
      for (const action of ['connect-to', 'reconnect-to', 'launch', 'close-owned']) {
        const method = html(address + action + '-spatial-analyzer');
        assert.ok(method('article a[href$="#' + heading + '"]').length, release + ' ' + action);
        assert.match(method('article').text(), /get_spatial_analyzer_state\(\)/, release);
      }
    }
  });
}

test('the client release table and install commands agree for both SpatialAnalyzer releases', () => {
  const page = html('docs/releases');
  const products = page('#available-products').nextUntil('h2').find('tbody tr');
  const home = html('index');
  const commands = home('main code').map((_, item) => home(item).text().trim().replace(/^>\s*/, '')).get();
  const guide = html('docs/getting-started/run-the-server')('article').text();
  const server = products.filter((_, row) => page(row).children().first().text().startsWith('Briosa Server'));
  assert.equal(server.find('a[href="https://github.com/spatialanalyzer/briosa/releases/tag/v0.14.0"]').text(), '0.14.0');
  for (const [label, repo, version] of [
    ['.NET client', 'briosa-dotnet', '0.8.0'],
    ['Python client', 'briosa-py', '0.7.0'],
    ['JavaScript/TypeScript client', 'briosa-js', '0.8.0'],
  ]) {
    const product = products.filter((_, row) => page(row).children().first().text() === label);
    assert.equal(product.length, 1, label);
    const release = 'https://github.com/spatialanalyzer/' + repo + '/releases/tag/v' + version;
    assert.equal(product.find('a[href="' + release + '"]').text(), version);
    for (const target of ['2024.1.0508.5', '2026.1.0529.7']) {
      const net = repo === 'briosa-dotnet';
      const py = repo === 'briosa-py';
      const id = net ? 'Briosa.' + target : py ? 'briosa-' + target.replaceAll('.', '-') : '@spatialanalyzer/briosa-' + target;
      const registry = ver => net ? 'https://www.nuget.org/packages/' + id + '/' + ver :
        py ? 'https://pypi.org/project/' + id + '/' + ver + '/' : 'https://www.npmjs.com/package/' + id + '/v/' + ver;
      const install = ver => net ? 'dotnet add package ' + id + ' --version ' + ver :
        py ? 'python -m pip install ' + id + '==' + ver : 'npm install --save-exact briosa@npm:' + id + '@' + ver;
      assert.equal(product.find('a[href="' + registry(version) + '"]').text(), 'SA ' + target.slice(0, 4));
      // The first client for Server 0.14.0 and the client for Server 0.13.1 keep their own rows.
      const {first, previous} = clientReleases[net ? 'dotnet' : py ? 'python' : 'javascript'];
      for (const [earlier, servers] of [[first, '0.14.0'], [previous, '0.10.0 through 0.13.1']]) {
        const name = label.replace(/ client$/, '') + ' ' + earlier;
        const row = page('#packages-for-earlier-clients').nextUntil('h2,h3').find('tbody tr')
          .filter((_, item) => page(item).children().first().text() === name);
        assert.equal(row.length, 1, name);
        assert.equal(row.children().eq(1).text(), servers, name);
        assert.equal(row.find('a[href="https://github.com/spatialanalyzer/' + repo + '/releases/tag/v' + earlier + '"]').text(), earlier, name);
        assert.equal(row.find('a[href="' + registry(earlier) + '"]').text(), 'SA ' + target.slice(0, 4), name);
      }
      assert.ok(guide.includes(install(version)), install(version));
      if (target === '2026.1.0529.7') assert.ok(commands.includes(install(version)), install(version));
      if (py) continue;
      const heading = net ? 'breaking-changes-in-net-060' : 'javascript-module-loading';
      const updates = page('#client-and-installer-updates').nextUntil('h2,h3');
      assert.ok(updates.find('a[href="#' + heading + '"]').length, heading);
      const rows = page('#' + heading).nextUntil('h2,h3').find('tbody tr');
      const row = rows.filter((_, item) => page(item).children().first().text() === target);
      assert.equal(row.length, 1, target);
      assert.equal(row.find('a[href="' + registry('0.6.0') + '"]').text(), id);
      assert.equal(row.find('code').text(), install('0.6.0'));
    }
  }
});

test('the startup guide pairs each server with the client versions that match it', () => {
  const guide = html('docs/getting-started/run-the-server');
  const rows = guide('article tbody tr').toArray()
    .map((row) => guide(row).children().toArray().map((cell) => guide(cell).text()).join(' '));
  for (const row of [
    '0.14.0 4.1 0.8.0 0.7.0 0.8.0',
    '0.14.0 4.1 0.7.0 0.6.0 0.7.0',
    '0.13.1 3.3 0.6.0 0.5.3 0.6.0',
    '0.14.0 Item --version 0.8.0 ==0.7.0 @0.8.0',
    '0.14.0 Object --version 0.7.0 ==0.6.0 @0.7.0',
    '0.13.1 Object --version 0.6.0 ==0.5.3 @0.6.0',
  ]) assert.equal(rows.filter((text) => text === row).length, 1, row);
  assert.match(flat(guide('article').text()), /require compatibility 4\.1 or a later 4\.x revision\. The clients in the second row send object references and accept 4\.0 or a later 4\.x revision\./);
});

test('the four 0.6.0 registry packages have separate simulator results', () => {
  const page = html('docs/releases');
  const updates = page('#client-and-installer-updates').nextUntil('h2,h3').text().replace(/\s+/g, ' ');
  assert.match(updates, /\.NET 0\.6\.0 reached NuGet and JavaScript\/TypeScript 0\.6\.0 reached npm on December 15, 2026/);
  const checks = page('#package-verification').nextUntil('h2,h3');
  const record = checks.find('a[href="https://github.com/spatialanalyzer/briosa/issues/612#issuecomment-7720235501"]');
  assert.equal(record.length, 1);
  const summary = record.closest('li').text().replace(/\s+/g, ' ');
  assert.match(summary, /Each of the four 0\.6\.0 packages passed 16 scenarios against both the Server 0\.13\.0 and Server 0\.13\.1 simulators for its target/);
  assert.match(summary, /All four rejected Server 0\.9\.2 before launch/);
  assert.match(summary, /128 passes and four rejections were separate from the Server 0\.13\.1 release checks/);
  const evidence = checks.text().replace(/\s+/g, ' ');
  assert.match(evidence, /NuGet signatures verified for both \.NET 0\.6\.0 packages/);
  assert.match(evidence, /npm tarballs for JavaScript\/TypeScript 0\.6\.0 matched the publishing artifacts byte for byte/);
});

test('licensed frame observations stay separate from radial and command-line checks', () => {
  const page = html('docs/releases');
  const limits = page('#known-limits-in-server-0131').nextUntil('h2,h3');
  const evidence = [
    ['SA 2024.1.0508.5', 'https://github.com/spatialanalyzer/briosa/issues/607#issuecomment-7721197759'],
    ['SA 2026.1.0529.7', 'https://github.com/spatialanalyzer/briosa/issues/607#issuecomment-7720144313'],
  ];
  const item = limits.find('a[href="https://github.com/spatialanalyzer/briosa/issues/551"]').closest('li');
  assert.equal(item.length, 1);
  for (const [label, href] of evidence) {
    const link = item.find('a').filter((_, a) => page(a).text() === label);
    assert.equal(link.length, 1, label);
    assert.equal(link.attr('href'), href, label);
  }
  const observation = item.text().replace(/\s+/g, ' ');
  assert.match(observation, /On each fixture, all three copies returned MP code 2\. Each reversed only the requested coordinate and preserved the origin\./);
  assert.match(observation, /On both targets, the first shipped positive X radial trial stopped with an unknown outcome\. Neither 0\.13\.1 trial reached an unsigned name\./);
  assert.match(observation, /An axis error dialog appeared while the 2026 call was pending and during recovery on 2024\. Do not repeat the call to recover a result\./);
  const validation = page('#validation-of-server-0131').nextUntil('h2,h3').text().replace(/\s+/g, ' ');
  assert.match(validation, /On each target, a later frame check used the published Server 0\.13\.1 package\. The separate radial check used its worker directly\. Neither check exercised the CLI or MCP\./);
  const radial = page('#radial-projection').nextUntil('h2,h3');
  assert.equal(radial.find('a[href="https://github.com/spatialanalyzer/briosa/issues/614"]').length, 1);
  const findings = radial.text().replace(/\s+/g, ' ');
  assert.match(findings, /Parallel projection is unchanged\./);
  assert.match(findings, /2024\.1\.0508\.5 and 2026\.1\.0529\.7 verified the destination for each unsigned axis using the 0\.14\.0-dev\.2 worker\./);
  assert.match(findings, /The harness changed the axis argument.*corrected public RPC.*still needs a licensed check\./);
  assert.match(findings, /earlier signed X trials used the worker from the 0\.13\.1 package directly\. Both outcomes remain unknown.*Never repeat an interrupted projection/);
  const read = page('#choose-whether-to-accept-partial-relationship-data').nextUntil('h2,h3');
  assert.equal(read.find('a[href="https://github.com/spatialanalyzer/briosa/issues/616"]').length, 1);
  assert.match(read.text().replace(/\s+/g, ' '), /0\.14\.0-dev\.2.*generated gRPC, the packaged CLI and MCP each read one fresh plane fit.*FIXTURE_PENDING/);
  for (const route of ['windows', 'agent-lifecycle-control', 'cli-and-mcp']) {
    const guide = html('docs/deployment/' + route);
    const text = guide('article').text().replace(/\s+/g, ' ');
    assert.ok(guide('article a[href="https://github.com/spatialanalyzer/briosa/issues/616"]').length, route);
    assert.match(text, /0\.14\.0-dev\.2/, route);
    assert.ok(guide('article a[href="https://github.com/spatialanalyzer/briosa/issues/534"]').length, route);
    if (route === 'windows') assert.match(text, /No licensed CLI or MCP check has run against the signed Server 0\.13\.0 or 0\.13\.1 packages on either target/);
    if (route === 'agent-lifecycle-control') assert.match(text, /The tools issued no lifecycle changes in those checks/);
    if (route === 'cli-and-mcp') assert.match(text, /No licensed CLI or MCP check has run against the published Server 0\.13\.1 packages/);
  }
  for (const route of ['install', 'docs/intro', 'docs/getting-started/first-request']) {
    const guide = html(route);
    assert.ok(guide('main a[href="/docs/deployment/cli-and-mcp"]').length, route);
    const table = guide('main tbody tr').map((_, tr) => guide(tr).children().map((_, td) => guide(td).text()).get().join(' ')).get();
    const hasCompatibilityColumn = route !== 'install';
    assert.equal(table.find((row) => row.startsWith('0.14.0 ')), hasCompatibilityColumn ? '0.14.0 4.1 0.8.0 0.7.0 0.8.0' : '0.14.0 0.8.0 0.7.0 0.8.0', route);
    assert.ok(table.includes(hasCompatibilityColumn ? '0.14.0 4.1 0.7.0 0.6.0 0.7.0' : '0.14.0 0.7.0 0.6.0 0.7.0'), route);
    assert.ok(table.includes(hasCompatibilityColumn ? '0.13.1 3.3 0.6.0 0.5.3 0.6.0' : '0.13.1 0.6.0 0.5.3 0.6.0'), route);
  }
});

test('the Python upgrade notes separate wheel verification from the Server 0.13.1 release', () => {
  const page = html('docs/releases');
  assert.deepEqual(tableRows(page, 'python-startup-and-discovery-diagnostics'), pythonExitCodes);
  const guide = page('article').text().replace(/\s+/g, ' ');
  assert.match(guide, /no candidates and detects a missing required file or invalid server metadata, the selection code is server-installation-invalid\./);
  assert.match(guide, /damaged executable can pass discovery\. If Windows refuses to launch it, start\(\) reports server-process-start-failed\./);
  assert.match(guide, /release checks did not include Python 0\.5\.3.*each published wheel passed all 16 scenarios.*Server 0\.13\.0.*Server 0\.13\.1 simulators/);
  for (const slug of ['2024-1-0508-5', '2026-1-0529-7']) {
    const url = 'https://pypi.org/project/briosa-' + slug;
    assert.equal(page('#package-verification').nextUntil('h2,h3').find('a[href="' + url + '/0.5.3/"]').length, 1, slug);
    assert.equal(page('#available-products').nextUntil('h2,h3').find('a[href="' + url + '/0.7.0/"]').length, 1, slug);
    for (const version of ['0.6.0', '0.5.3']) {
      assert.equal(page('#packages-for-earlier-clients').nextUntil('h2,h3').find('a[href="' + url + '/' + version + '/"]').length, 1, slug + ' ' + version);
    }
  }
});

test('caller restrictions survive the move to compatibility 4.1', () => {
  const guide = html('docs/deployment/operation-admission');
  const warning = guide('#caller-restriction').nextUntil('h2,h3').filter('.alert--warning').text().replace(/\s+/g, ' ');
  assert.match(warning, /GetServerInfo.*major 3 from revision 2.*major 4 from revision 0/);
  assert.match(warning, /Server 0\.14\.0 reports 4\.1/);
  assert.match(warning, /stop before sending the call.*Never drop the restriction/);
});

test('the upgrade distinguishes gRPC validation details from client errors', () => {
  for (const route of ['releases', 'concepts/execution-outcomes']) {
    const text = html('docs/' + route)('article').text().replace(/\s+/g, ' ');
    assert.match(text, /Direct gRPC callers can read request_validation(?:\.field_path)?[^.]*\. The language clients do not expose/i, route);
  }
});

test('lifecycle help quotes the Server 0.14.0 CLI', () => {
  const guide = html('docs/deployment/agent-lifecycle-control');
  const usage = guide('pre').filter((_, node) => guide(node).text().includes('lifecycle status [--endpoint URL]')).text();
  assert.match(usage, /Commands that contact a Briosa server work with Server 0\.14\.0 or later for SA 2026\.1\.0529\.7\./);
  assert.doesNotMatch(usage, /Server 0\.10\./);
});

test('the upgrade guide distinguishes changed paths and earlier diagnostics', () => {
  const article = route => html('docs/' + route)('article').text().replace(/\s+/g, ' ');
  const release = article('releases');
  assert.match(release, /A per-call SDK getter fault reported by the worker takes precedence over a refusal\. If the worker exits before replying, completion can be unknown\./);
  assert.match(release, /checked 13 published client packages per target\. Ten 0\.5\.x packages each passed 16 scenarios against the simulator\. Three 0\.4\.0 packages rejected the server before launch\./);
  assert.match(release, /omit datum\.item_type to select ITEM_TYPE_ANY\./);
  assert.match(release, /explicit ITEM_TYPE_UNSPECIFIED \(0\) still fails with InvalidArgument and SUPPORTED_CHOICE/);
  assert.match(release, /ITEM_TYPE_PLANE \(26\)\. The numeric value of OBJECT_TYPE_PLANE is 17\b[^.]*\bITEM_TYPE_ELLIPSE\b/);
  assert.match(release, /FilterGeometryRelationshipOutlierCloudPoints.*metrics\.first_pass_minimum_error.*GetRelationshipAssociatedData still reports point_groups for its point group list\./);
  assert.match(release, /appsettings\.json.*Connection setup.*package directory/);
  const startup = article('deployment/diagnostics');
  assert.match(startup, /Python 0\.5\.2 reports server-process-exited for both exit codes.*standard error/);
  for (const route of ['releases', 'deployment/cli-and-mcp', 'concepts/execution-outcomes']) {
    assert.match(article(route), /sdk-recovery-required.*0\.13\.0.*worker-not-ready.*worker-execution-queue-closed/, route);
  }
});

test('validation and startup event links use each target’s Server 0.14.0 guides', () => {
  const cli = html('docs/deployment/cli-and-mcp');
  const logging = html('docs/deployment/logging');
  for (const target of ['2024.1.0508.5', '2026.1.0529.7']) {
    const root = 'https://github.com/spatialanalyzer/briosa/blob/v0.14.0/targets/' + target + '/docs/operations/';
    const guide = cli('article a').filter((_, a) => cli(a).text().includes('SA ' + target + ' CLI guide'));
    assert.equal(guide.length, 1);
    assert.equal(guide.attr('href'), root + 'briosa-cli.md');
    assert.match(guide.text(), /\(v0\.14\.0\)/);
    const reference = logging('article a').filter((_, a) => logging(a).text().includes('SA ' + target + ' observability reference'));
    assert.equal(reference.length, 1);
    assert.equal(reference.attr('href'), root + 'server-observability.md');
  }
});
