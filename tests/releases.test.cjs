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

test('current, historical, and exact-target references have distinct identities', () => {
  for (const family of ['grpc', 'dotnet', 'python', 'javascript']) {
    const current = {grpc: '0.12.0', dotnet: '0.5.2', python: '0.5.2', javascript: '0.5.3'}[family];
    const previous = family === 'grpc' ? '0.5.1' : '0.1.0';
    const root = `api/${family}`;
    assert.match(html(`${root}/sa-2026.1.0529.7/analysis-operations`)('title').text(), new RegExp(`${current} · SA 2026`));
    assert.match(html(`${root}/sa-2024.1.0508.5/analysis-operations`)('title').text(), new RegExp(`${current} · SA 2024`));
    assert.match(html(`${root}/sa-2026.1.0529.7/${previous}/analysis-operations`)('title').text(), new RegExp(`${previous} · SA 2026`));
    if (family !== 'grpc') {
      const links = revision(family, 'analysis-operations/angle-between-line-and-plane', previous, '2026.1.0529.7').find('a').toArray().map((a) => a.attribs.href);
      assert.ok(links.some((href) => href.startsWith('/api/grpc/') && href.includes('#release-0.5.1-sa-2026.1.0529.7')), `${family} ${previous} keeps its server ${'0.5.1'} cross-reference`);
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
    for (const [family, repo, version, previous] of [
      ['dotnet', 'briosa-dotnet', '0.5.2', '0.5.1'],
      ['python', 'briosa-py', '0.5.2', '0.5.1'],
      ['javascript', 'briosa-js', '0.5.3', '0.5.2'],
    ]) {
      const current = (method) => {
        const page = html(`api/${family}/sa-${target}/${method}`);
        const source = `https://github.com/spatialanalyzer/${repo}/tree/v${version}/targets/${target}`;
        assert.equal(page(`a[href="${source}"]`).length, 1, `${family} ${target} ${method}`);
        assert.doesNotMatch(page('.api-op').text(), /Candidate Source|allow_?partial_?results|Planned for JavaScript 0\.6/i);
        return page('.api-op pre').first().text();
      };
      const input = {
        dotnet: (snake, camel, type, optional) => `IEnumerable<${type}>${optional ? '?' : ''} ${camel}${optional ? ' = null' : ''},`,
        python: (snake, camel, type, optional) => `${snake}: Iterable[${type}]${optional ? ' | None = None' : ''},`,
        javascript: (snake, camel, type) => `readonly ${camel}: Iterable<${type}>;`,
      }[family];
      const checkList = (method, snake, camel, type) => {
        const first = revision(family, method, previous, target).find('pre').first().text();
        assert.ok(first.includes(input(snake, camel, type, false)), `${family} ${previous} ${target} requires ${snake}`);
        assert.ok(current(method).includes(input(snake, camel, type, family !== 'javascript')), `${family} ${version} ${target} ${snake}`);
      };
      for (const [snake, camel] of [['individual_points', 'individualPoints'], ['point_groups', 'pointGroups'], ['point_clouds', 'pointClouds'], ['objects', 'objects']]) {
        checkList(set, snake, camel, snake === 'individual_points' ? 'PointName' : 'CollectionObjectName');
      }
      if (target === '2026.1.0529.7') {
        checkList(extract, 'bounding_points', 'boundingPoints', 'PointName');
        assert.ok(current(extract).includes(input('seed_points', 'seedPoints', 'PointName', false)));
      }
      assert.ok(current(report).includes({
        dotnet: 'CollectionObjectName? saReportTemplate = null',
        python: 'sa_report_template: CollectionObjectName | None = None',
        javascript: 'readonly saReportTemplate: CollectionObjectName;',
      }[family]));
      assert.ok(current(get).length > 0);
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
    assert.ok(guide.includes(`Briosa.${target} --version 0.5.2`));
    assert.ok(guide.includes(`briosa-${target.replaceAll('.', '-')}==0.5.2`));
    assert.ok(guide.includes(`briosa@npm:@spatialanalyzer/briosa-${target}@0.5.3`));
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
    const selection = html('api/javascript/sa-' + target + '/installation-selection')('article');
    assert.match(selection.find('pre').text(), /resolveInstallation\(\s*selection\?: BriosaServerSelection,\s*signal\?: AbortSignal,\s*platform\?: DiscoveryPlatform,\s*\): Promise<BriosaInstallation>;/);
    assert.match(selection.text(), /abort reason/i);
    const resolver = 'https://github.com/spatialanalyzer/briosa-js/blob/v0.5.3/targets/' + target + '/src/serverDiscovery.ts#L283';
    assert.equal(selection.find('a[href="' + resolver + '"]').length, 1);
    assert.doesNotMatch(selection.find('pre').text(), /discoverInstallations\([^)]*signal/);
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
    const page = html('api/dotnet/sa-' + target + '/value-types');
    const types = page('article');
    const records = types.find('pre').map((_, node) => page(node).text()).get();
    const distance = records.find(code => code.includes('record GetPointToPointDistanceResult'));
    assert.ok(distance);
    for (const member of ['Vector VectorRepresentation', 'double XValue', 'double YValue', 'double ZValue', 'double Magnitude']) {
      assert.ok(distance.includes('public required ' + member + ' { get; init; }'), member);
    }
    const url = 'https://github.com/spatialanalyzer/briosa-dotnet/blob/v0.5.2/targets/' + target + '/src/Briosa.Client/OperationResults.cs';
    assert.ok(types.find('a[href="' + url + '"]').length > 0);
    const cone = records.find(code => code.includes('record GetConePropertiesResult'));
    assert.ok(cone);
    const hasCutLength = target === '2026.1.0529.7';
    assert.equal(cone.includes('public required double CutLengthFromApex { get; init; }'), hasCutLength);
    assert.equal(records.join('\n').match(/\bCutLengthFromApex\b/g)?.length ?? 0, hasCutLength ? 1 : 0);
  });

  test('gRPC accepts an omitted report template for SA ' + target, () => {
    const page = html('api/grpc/sa-' + target + '/reporting-operations/make-new-sa-report');
    const field = name => page('.api-op tr').filter((_, row) => page(row).find('code').first().text() === name);
    assert.equal(field('new_sa_report_name').find('td').last().text().trim(), 'Required');
    assert.equal(field('sa_report_template').first().find('td').last().text().trim(), 'Omitted');
    assert.match(page('.api-op').text(), /skips the template setter/);
  });
}
