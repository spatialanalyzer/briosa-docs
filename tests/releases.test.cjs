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
    const current = {grpc: '0.12.0', dotnet: '0.5.2', python: '0.5.3', javascript: '0.5.3'}[family];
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
      ['python', 'briosa-py', '0.5.3', '0.5.1'],
      ['javascript', 'briosa-js', '0.5.3', '0.5.2'],
    ]) {
      const current = (method) => {
        const page = html(`api/${family}/sa-${target}/${method}`);
        const source = `https://github.com/spatialanalyzer/${repo}/tree/v${version}/targets/${target}`;
        assert.equal(page(`a[href="${source}"]`).length, 1, `${family} ${target} ${method}`);
        assert.doesNotMatch(page('.api-op').text(), /Candidate Source|allow_?partial_?results|Planned for JavaScript 0\.6/i);
        const signature = page('.api-op pre').first().text();
        if (family === 'python') {
          const prior = revision(family, method, '0.5.2', target).find('pre').first().text();
          assert.equal(signature, prior, `Python 0.5.3 keeps the 0.5.2 signature on ${target} for ${method}`);
        }
        return signature;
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

test('installation guidance identifies the public packages and keeps a fallback for mirrors', () => {
  const installPage = html('install');
  const releases = html('docs/releases');
  const checkLink = (page, label, href) => {
    const link = page('article a').filter((_, node) => page(node).text().trim() === label);
    assert.equal(link.length, 1, label);
    assert.equal(link.attr('href'), href, label);
  };
  for (const [page, catalogLabel, assetsLabel] of [
    [installPage, 'Public downloads catalog', 'Server 0.13.1 release assets'],
    [html('docs/deployment/windows'), 'signed public catalog', 'Server 0.13.1 assets'],
    [releases, 'Briosa Downloads', 'Server 0.13.1 release assets'],
  ]) {
    const text = page('article').text().replace(/\s+/g, ' ');
    assert.match(text, /signed public catalog (?:includes|offers) Installer 0\.4\.2 and Server 0\.13\.1 for (?:both SA targets|SA 2024\.1\.0508\.5 and 2026\.1\.0529\.7)\./, catalogLabel);
    assert.doesNotMatch(text, /public catalog (?:listed|offered|included) (?:Installer 0\.4\.1|0\.4\.1|Server 0\.13\.0)/, catalogLabel);
    checkLink(page, catalogLabel, 'https://briosa.dev/downloads');
    checkLink(page, assetsLabel, 'https://github.com/spatialanalyzer/briosa/releases/tag/v0.13.1');
  }
  checkLink(releases, 'Choose the matching server', '/install#install-a-briosa-server');
  checkLink(installPage, 'run the GitHub setup package', '#install-and-open-the-app');
  assert.equal(installPage('#install-a-briosa-server').length, 1);
  assert.equal(installPage('#install-and-open-the-app').length, 1);
  const install = installPage('article').text().replace(/\s+/g, ' ');
  assert.ok(install.includes('on both targets (2026.1.0529.7 and 2024.1.0508.5)'));
  assert.match(install, /If your catalog or mirror lacks Server 0\.13\.1, download .*?verify its SHA-256 checksum/);
  assert.match(install, /If your source lacks Installer 0\.4\.2, close the app and run the GitHub setup package/);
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
    assert.ok(guide.includes(`briosa-${target.replaceAll('.', '-')}==0.5.3`));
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

for (const target of ['2024.1.0508.5', '2026.1.0529.7']) {
  test('the shared gRPC reference distinguishes Server 0.13.1 behavior on SA ' + target, () => {
    const method = (name) => {
      const page = html('api/grpc/sa-' + target + '/' + name);
      assert.equal(page('.api-op').length, 1, name);
      assert.equal(page('a[href="https://github.com/spatialanalyzer/briosa/tree/v0.13.1/targets/' + target + '"]').length, 1, name);
      assert.equal(page('.api-same-contract').text(), 'Servers 0.13.0 and 0.13.1 serve this same contract; Release Status lists their changes.');
      return page;
    };
    const body = page => page('.api-op').text().replace(/\s+/g, ' ');
    const lastCell = (page, name) => {
      const row = page('.api-op tr#request-' + name.replaceAll('_', '-'));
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
    assert.match(get('.api-op tr#response-associated-data').text(), /Relationship Type, Individual Points, Point Groups, Point Clouds, Objects/);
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
        const page = html('api/' + family + '/sa-' + target + '/relationship-operations/' + method);
        const text = page('.api-op').text().replace(/\s+/g, ' ');
        assert.match(text, /Server 0\.13\.1/);
        assert.match(text, /Server 0\.13\.0/);
        assert.doesNotMatch(text, /planned for Server 0\.13\.1|0\.6\.0|0\.14\.0/i);
        if (family === 'javascript') {
          assert.match(text, method === association ? /JavaScript 0\.5\.3 requires all four lists/ : /JavaScript 0\.5\.3 requires both/);
        } else if (method === association) {
          assert.match(text, /at least one list/i);
          assert.match(text, /empty list.*fails validation/i);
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
    const page = html(route + 'installation-selection');
    const exit = page('#early-server-exits').nextUntil('h2, h3').text().replace(/\s+/g, ' ');
    assert.deepEqual(tableRows(page, 'early-server-exits'), pythonExitCodes);
    assert.match(exit, /GetServerInfo and ListCapabilities.*detects an exit before accepting both replies/);
    assert.match(exit, /0\.5\.0 through 0\.5\.2 report server-process-exited.*exit codes 2 and 3/);
    assert.match(exit, /0\.13\.1 exits with code 2 for invalid configuration.*code 3.*bind/);
    assert.match(exit, /0\.10\.0 through 0\.13\.0 use code 2 only for invalid logging or telemetry settings and never use code 3/);
    assert.match(exit, /standard error.*only/);
    assert.match(exit, /checks the process again before accepting.*exit even if a listener answered/);
    assert.match(exit, /nothing answers.*keeps running.*startup-timeout/);
    assert.match(exit, /ends when the client accepts both replies.*SDK starts can raise BriosaTransportError/);
    const start = article('start');
    assert.match(start, /ValueError if the total is smaller/);
    assert.match(start, /max_file_size_mib=300.*200 MiB.*exit code 2.*server-configuration-invalid/);
    const older = article('0.5.2/installation-selection');
    assert.match(older, /Python 0\.5\.2 reports server-process-exited.*exit codes 2 and 3/);
    assert.doesNotMatch(older, /Client 0\.5\.3/);
  });

  test('Python distinguishes stale and excluded path pins on SA ' + target, () => {
    const page = html(route + 'installation-selection');
    const discovery = page('#startup-failures').nextUntil('h2, h3').text().replace(/\s+/g, ' ');
    const rows = tableRows(page, 'startup-failures');
    assert.deepEqual(rows.slice(0, 2), [
      ['The executable_path pin points to an installation with a missing required file or invalid metadata', 'server-installation-invalid'],
      ['The executable_path pin names a valid installation and allowed_scopes excludes portable', 'server-installation-incompatible'],
    ]);
    assert.match(discovery, /missing executable reports server-installation-invalid whatever the scopes are/);
    assert.match(discovery, /pin is valid and allowed_scopes excludes portable.*suggests installation_id.*contains no path/);
    assert.match(discovery, /protection check gets a server-installation-unprotected diagnostic/);
    assert.match(discovery, /no candidates and detects a missing required file or invalid server metadata, the selection code is server-installation-invalid\./);
    assert.match(discovery, /damaged executable can pass this check\. If Windows refuses to launch it, start\(\) reports server-process-start-failed\./);
    assert.match(discovery, /Installer's own product.*receipt and skips it.*server-distribution-not-found/);
    assert.ok(page('article a').toArray().some(a => page(a).attr('href') ===
      'https://github.com/spatialanalyzer/briosa-py/blob/v0.5.3/targets/' + target + '/src/briosa/installation_models.py'));
  });

  test('Python SDK errors describe the failure and require a fresh state check on SA ' + target, () => {
    const page = html(route + 'lifecycle');
    const heading = 'application-state-on-sdk-application-errors';
    assert.deepEqual(tableRows(page, heading), [
      ['APPLICATION_NOT_FOUND', 'NOT_RUNNING'],
      ['APPLICATION_AMBIGUOUS', 'AMBIGUOUS'],
    ]);
    const state = page('#' + heading).nextUntil('h2, h3').text().replace(/\s+/g, ' ');
    assert.match(state, /An SDK lifecycle call that fails with kind APPLICATION_NOT_FOUND or APPLICATION_AMBIGUOUS raises BriosaSpatialAnalyzerError with the matching kind\./);
    assert.match(state, /ownership is NONE, application_generation is None, state_revision is 0 and state\.diagnostic_code is None/);
    assert.match(state, /On Servers 0\.13\.0 and 0\.13\.1, a busy SDK lifecycle lock can cause Connect and Reconnect to fail with sdk-lifecycle-transition-in-progress before the server checks the SDK generation\./);
    assert.match(state, /Once the request acquires the lock, the server checks the SDK generation before reading application state\. A stale generation fails with sdk-generation-stale even when the application is absent\./);
    assert.match(state, /Both conflicts raise BriosaSpatialAnalyzerSdkError\. After sdk-generation-stale, call get_spatial_analyzer_sdk_state\(\) to refresh the SDK generation before deciding how to proceed\. Reading application state alone leaves the cached SDK generation unchanged\./);
    assert.match(state, /Once the generation and connectability checks pass, Connect and Reconnect report APPLICATION_NOT_FOUND for any application state other than RUNNING or AMBIGUOUS,/);
    assert.match(state, /The error leaves the client's retained application state unchanged\./);
    assert.match(state, /never report the ambiguous kind.*retained state supplies the generation guard for close_owned_spatial_analyzer\(\)\. Call get_spatial_analyzer_state\(\) to refresh the application state/);
    for (const action of ['connect-to', 'reconnect-to', 'launch', 'close-owned']) {
      const method = html(route + action + '-spatial-analyzer');
      assert.ok(method('article a[href$="#' + heading + '"]').length, action);
      assert.match(method('article').text(), /get_spatial_analyzer_state\(\)/);
    }
  });
}

test('the Python upgrade notes separate wheel verification from the Server 0.13.1 release', () => {
  const page = html('docs/releases');
  assert.deepEqual(tableRows(page, 'python-startup-and-discovery-diagnostics'), pythonExitCodes);
  const guide = page('article').text().replace(/\s+/g, ' ');
  assert.match(guide, /no candidates and detects a missing required file or invalid server metadata, the selection code is server-installation-invalid\./);
  assert.match(guide, /damaged executable can pass discovery\. If Windows refuses to launch it, start\(\) reports server-process-start-failed\./);
  assert.match(guide, /release checks did not include Python 0\.5\.3.*each published wheel passed all 16 scenarios.*Server 0\.13\.0.*Server 0\.13\.1 simulators/);
  for (const slug of ['2024-1-0508-5', '2026-1-0529-7']) {
    const url = 'https://pypi.org/project/briosa-' + slug + '/0.5.3/';
    assert.ok(page('#available-products').nextUntil('h2').find('a[href="' + url + '"]').length, slug);
  }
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

test('validation and startup event links use each target’s Server 0.13.1 guides', () => {
  const cli = html('docs/deployment/cli-and-mcp');
  const logging = html('docs/deployment/logging');
  for (const target of ['2024.1.0508.5', '2026.1.0529.7']) {
    const root = 'https://github.com/spatialanalyzer/briosa/blob/v0.13.1/targets/' + target + '/docs/operations/';
    const guide = cli('article a').filter((_, a) => cli(a).text().includes('SA ' + target + ' CLI guide'));
    assert.equal(guide.length, 1);
    assert.equal(guide.attr('href'), root + 'briosa-cli.md');
    assert.match(guide.text(), /\(v0\.13\.1\)/);
    const reference = logging('article a').filter((_, a) => logging(a).text().includes('SA ' + target + ' observability reference'));
    assert.equal(reference.length, 1);
    assert.equal(reference.attr('href'), root + 'server-observability.md');
  }
});
