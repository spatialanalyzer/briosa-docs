new Crawler({
  /*
   * Keep new Crawler as the first statement for the hosted editor's parser.
   * Replace the three placeholders in Algolia, never with private credentials
   * in this repository. Preserve the existing crawler schedule and safety checks.
   * Uses the standard DocSearch v3 record format (also used by UI v4/v5).
   * https://docsearch.algolia.com/docs/templates/#docusaurus-v2-and-later-template
   */
  appId: 'YOUR_APP_ID',
  apiKey: 'YOUR_CRAWLER_API_KEY',
  indexPrefix: '',
  rateLimit: 8,
  maxDepth: 10,
  startUrls: ['https://briosa.dev/'],
  sitemaps: ['https://briosa.dev/sitemap.xml'],
  discoveryPatterns: ['https://briosa.dev/**'],
  exclusionPatterns: [
    'https://briosa.dev/downloads/**',
    'https://briosa.dev/assets/**',
    'https://briosa.dev/search**',
    'https://briosa.dev/mp-command-catalog/2026.1.0529.7/**',
    'https://briosa.dev/mp-command-catalog/2024.1.0508.5/**',
    'https://briosa.dev/mp-command-catalog/commands',
    'https://briosa.dev/mp-command-catalog/commands/',
    'https://briosa.dev/mp-command-catalog/commands/index**',
  ],
  actions: [{
    indexName: 'YOUR_INDEX_NAME',
    pathsToMatch: ['https://briosa.dev/**'],
    recordExtractor: ({$, url, helpers}) => {
      const path = url.pathname.replace(/\/$/, '');
      // Also enforce exclusions during extraction, including future SA targets.
      if (
        url.hostname !== 'briosa.dev' || url.search ||
        /^\/(?:downloads|assets)(?:\/|$)/.test(path) ||
        path === '/search' || path === '/404' || path === '/404.html' ||
        /^\/mp-command-catalog\/\d/.test(path) ||
        /^\/mp-command-catalog\/commands(?:\/index(?:\.html)?)?$/.test(path) ||
        $('meta[http-equiv="refresh"], meta[name="robots"][content*="noindex"]').length
      ) return [];

      // Table anchors identify canonical commands; per-command target contexts
      // retain separate availability claims without duplicate search records.
      const groupsByAnchor = new Map();
      $('.catalog-command-table tbody tr').each((_, row) => {
        const link = $(row).find('a[href^="#"]').first().attr('href');
        if (link) groupsByAnchor.set(link.slice(1), $(row).attr('data-group'));
      });
      // Index article content, not repeated tables, filters, code-bar labels,
      // navigation, or page chrome.
      $('.hash-link, .api-code-bar, .catalog-command-table, .catalog-filter, .catalog-context-grid,' +
        ' nav, aside, .theme-doc-footer, .pagination-nav, .table-of-contents').remove();

      const text = (value) => value.replace(/\s+/g, ' ').trim();
      const blockElements = 'p, div, li, tr, td, th, dt, dd, h1, h2, h3, h4, h5, h6, summary, pre, section, article, header, footer, blockquote, br';
      const nodeText = (nodes) => {
        const wrapper = $('<div></div>').append(nodes.clone());
        wrapper.find(blockElements).before(' ').after(' ');
        return text(wrapper.text());
      };
      const meta = (name) => $(`meta[name="docsearch:${name}"]`).attr('content');
      // Search spellings are derived matching tokens, never new command identities.
      const spellings = (value) => {
        const split = value
          .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
          .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2');
        const compact = value.replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();
        const plainSnake = value.replace(/[^\p{L}\p{N}]+/gu, '_').replace(/^_|_$/g, '').toLowerCase();
        const snake = split.replace(/[^\p{L}\p{N}]+/gu, '_').replace(/^_|_$/g, '').toLowerCase();
        const terms = [];
        if (compact) terms.push(compact);
        if (plainSnake && terms.indexOf(plainSnake) === -1) terms.push(plainSnake);
        if (snake && terms.indexOf(snake) === -1) terms.push(snake);
        if (/async$/i.test(compact) && compact.length > 5) {
          const baseCompact = compact.slice(0, -5);
          if (baseCompact && terms.indexOf(baseCompact) === -1) terms.push(baseCompact);
          if (snake.endsWith('_async') && terms.indexOf(snake.slice(0, -6)) === -1) terms.push(snake.slice(0, -6));
        }
        return terms;
      };
      const utf8ByteLength = (value) => {
        let bytes = 0;
        for (let i = 0; i < value.length; i++) {
          const code = value.charCodeAt(i);
          if (code <= 0x7f) bytes += 1;
          else if (code <= 0x7ff) bytes += 2;
          else if (code >= 0xd800 && code <= 0xdbff && i + 1 < value.length) {
            const next = value.charCodeAt(i + 1);
            if (next >= 0xdc00 && next <= 0xdfff) {
              bytes += 4;
              i++;
              continue;
            }
            bytes += 3;
          } else {
            bytes += 3;
          }
        }
        return bytes;
      };
      const fitRecord = (record, maxBytes) => {
        const limit = maxBytes || 9500;
        if (!record.content || utf8ByteLength(JSON.stringify(record)) <= limit) return record;
        const full = record.content;
        let low = 0;
        let high = full.length;
        while (low < high) {
          let mid = (low + high + 1) >> 1;
          const prev = full.charCodeAt(mid - 1);
          if (prev >= 0xd800 && prev <= 0xdbff && mid < full.length) {
            const next = full.charCodeAt(mid);
            if (next >= 0xdc00 && next <= 0xdfff) {
              mid = mid - 1 > low ? mid - 1 : mid + 1;
            }
          }
          if (mid > high || mid <= low) break;
          record.content = full.slice(0, mid);
          if (utf8ByteLength(JSON.stringify(record)) <= limit) low = mid;
          else high = mid - 1;
        }
        let end = low;
        if (end > 0 && end < full.length) {
          const prev = full.charCodeAt(end - 1);
          if (prev >= 0xd800 && prev <= 0xdbff) end--;
        }
        const cut = full.slice(0, end);
        const space = cut.lastIndexOf(' ');
        record.content = space > end - 80 && space > 0 ? cut.slice(0, space) : cut;
        while (record.content && utf8ByteLength(JSON.stringify(record)) > limit) {
          let nextEnd = record.content.length - 1;
          if (nextEnd > 0) {
            const prev = record.content.charCodeAt(nextEnd - 1);
            if (prev >= 0xd800 && prev <= 0xdbff) nextEnd--;
          }
          record.content = record.content.slice(0, nextEnd);
        }
        return record;
      };
      const extractCodeIdentifiers = (rootNode, family) => {
        const ids = [];
        if (family === 'grpc') {
          const rpcPath = text(rootNode.find('.api-rpc-path').first().text());
          if (rpcPath) {
            const parts = rpcPath.split('/');
            const rpcName = parts[parts.length - 1];
            if (rpcName) ids.push(rpcName);
          }
          const opId = text(rootNode.find('.api-rpc-id code').first().text());
          if (opId) {
            ids.push(opId);
            const opParts = opId.split('.');
            if (opParts.length > 1) ids.push(opParts[opParts.length - 1]);
          }
        }
        const sigCodeEl = rootNode.find('[id$="signature"]').nextUntil('h2, h3').find('code').first();
        const codeEl = sigCodeEl.length ? sigCodeEl : rootNode.find('pre code').first();
        const sigCode = codeEl.text();
        if (sigCode) {
          const blockLang = (codeEl.closest('.api-code').attr('data-language') || '').toLowerCase();
          const classMatch = (codeEl.attr('class') || '').match(/\blanguage-([A-Za-z0-9#+-]+)/i);
          const lang = blockLang || (classMatch ? classMatch[1].toLowerCase() : '')
            || ({grpc: 'proto', dotnet: 'csharp', python: 'python', javascript: 'ts'}[family] || '');
          const ignored = /^(?:if|for|while|switch|catch|return|super|typeof|constructor)$/;
          let match;
          if (lang === 'proto' || lang === 'protobuf') {
            const re = /\brpc\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(/g;
            while ((match = re.exec(sigCode)) !== null) ids.push(match[1]);
          } else if (lang === 'python' || lang === 'py') {
            const re = /\b(?:async\s+)?def\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(/g;
            while ((match = re.exec(sigCode)) !== null) ids.push(match[1]);
          } else if (lang === 'csharp' || lang === 'cs' || lang === 'c#') {
            const re = /\bpublic\s+(?:static\s+)?(?:(?:Value)?Task(?:<[^\n(]+>)?|IAsyncEnumerable<[^\n(]+>)\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(/g;
            while ((match = re.exec(sigCode)) !== null) ids.push(match[1]);
          } else if (lang === 'ts' || lang === 'typescript' || lang === 'js' || lang === 'javascript') {
            const fnRe = /^\s*(?:export\s+)?(?:declare\s+)?(?:async\s+)?function\s+([A-Za-z_][A-Za-z0-9_]*)\s*(?:<[^\n(]+>)?\s*\(/gm;
            while ((match = fnRe.exec(sigCode)) !== null) {
              if (!ignored.test(match[1])) ids.push(match[1]);
            }
            const lines = sigCode.split(/\r?\n/);
            let inInterface = false;
            let depth = 0;
            for (let i = 0; i < lines.length; i++) {
              const line = lines[i];
              if (!inInterface) {
                if (/\binterface\s+[A-Za-z_][A-Za-z0-9_]*/.test(line) && line.indexOf('{') !== -1) {
                  inInterface = true;
                  depth = (line.match(/\{/g) || []).length - (line.match(/\}/g) || []).length;
                  if (depth <= 0) inInterface = false;
                }
                continue;
              }
              if (depth === 1) {
                const member = line.match(/^\s*(?:readonly\s+)?([a-z][A-Za-z0-9_]*)\s*(?:<[^\n(]+>)?\s*\(/);
                if (member && !ignored.test(member[1])) ids.push(member[1]);
              }
              depth += (line.match(/\{/g) || []).length - (line.match(/\}/g) || []).length;
              if (depth <= 0) {
                inInterface = false;
                depth = 0;
              }
            }
          }
        }
        return [...new Set(ids)];
      };

      if (path.startsWith('/mp-command-catalog/commands/')) {
        const records = [];
        $('article h2[id], article h3[id]').each((_, element) => {
          const heading = $(element);
          const section = heading.nextUntil(heading.is('h2') ? 'h1, h2' : 'h1, h2, h3');
          const label = text(heading.text());
          if (!groupsByAnchor.has(heading.attr('id'))) return;
          const contexts = [];
          const statuses = [];
          const seenTargets = new Set();
          const labels = {
            current: 'Current', next: 'Next', undecided: 'Undecided',
            uncommitted: 'Uncommitted', excluded: 'Excluded',
            'sdk-unavailable': 'SDK Unavailable',
          };
          section.find('.catalog-target-context')
            .add(section.filter('.catalog-target-context'))
            .each((_, node) => {
              const target = $(node).attr('data-target');
              const status = $(node).attr('data-status');
              const group = $(node).attr('data-group');
              const badge = text($(node).find('.catalog-status').first().text());
              if (!target || !/^\d{4}\.\d+\.\d{4}\.\d+$/.test(target) ||
                  !labels[status] || badge !== labels[status] || !group || seenTargets.has(target)) {
                throw new Error(`Missing or ambiguous reviewed command context: ${path}#${heading.attr('id')}`);
              }
              seenTargets.add(target);
              statuses.push(status);
              contexts.push(`${labels[status]} · SA ${target} · ${group}`);
            });
          if (contexts.length === 0) {
            throw new Error(`Missing reviewed command context: ${path}#${heading.attr('id')}`);
          }

          const anchor = heading.attr('id');
          const pageUrl = `https://briosa.dev${path}`;
          const context = contexts.join(' | ');
          const body = section.not('.catalog-command-meta, .catalog-status, .catalog-target-contexts').clone();
          body.find('.catalog-command-meta, .catalog-status, .catalog-target-contexts').remove();
          const pageRank = statuses.indexOf('current') !== -1 ? 20
            : (statuses.indexOf('next') !== -1 || statuses.indexOf('uncommitted') !== -1 || statuses.indexOf('undecided') !== -1) ? 12
            : 10;
          records.push(fitRecord({
            objectID: `${pageUrl}#${anchor}`,
            url: `${pageUrl}#${anchor}`,
            url_without_anchor: pageUrl,
            distinct_key: `${pageUrl}#${anchor}`,
            anchor,
            type: 'lvl2',
            title: label,
            hierarchy: {
              lvl0: 'MP Catalog', lvl1: context, lvl2: label,
              lvl3: null, lvl4: null, lvl5: null, lvl6: null,
            },
            content: text(`${context}. ${nodeText(body)}`),
            search_terms: [...new Set(spellings(label))],
            language: meta('language') || 'en',
            lang: meta('language') || 'en',
            version: meta('version') || 'current',
            docusaurus_tag: meta('docusaurus_tag') || 'docs-catalog-current',
            weight: {pageRank, level: 85, position: label.length},
          }));
        });
        return records;
      }

      const sections = {
        grpc: 'gRPC API', dotnet: '.NET API', python: 'Python API',
        javascript: 'JavaScript and TypeScript API',
      };
      const apiFamily = $('meta[name="briosa:api-family"]').attr('content');
      if (apiFamily) {
        const release = $('meta[name="briosa:api-release"]').attr('content');
        const target = $('meta[name="briosa:sa-target"]').attr('content');
        const command = $('meta[name="briosa:command-id"]').attr('content');
        const kind = $('meta[name="briosa:page-kind"]').attr('content');
        if (kind === 'group') return [];
        if (kind === 'history') {
          // One record per published contract, faceted by every release and
          // SA target that published it, ranked strictly below current docs.
          const title = text($('article h1').first().text());
          const root = 'https://briosa.dev' + path;
          const records = [];
          $('article section.api-revision').each((position, element) => {
            const revision = $(element);
            const heading = revision.children('h2[id]').first();
            const pairs = revision.find('.api-revision-pairs li[id]').toArray()
              .map((li) => $(li).attr('id').match(/^release-(.+?)-sa-(.+)$/)).filter(Boolean);
            if (!heading.length || !pairs.length || !command) throw new Error('Incomplete API history: ' + path);
            const releases = [...new Set(pairs.map((pair) => pair[1]))];
            const anchor = heading.attr('id');
            const codeIds = extractCodeIdentifiers(revision, apiFamily);
            records.push(fitRecord({
              objectID: root + '#' + anchor, url: root + '#' + anchor, url_without_anchor: root, distinct_key: root, anchor, type: 'lvl2',
              title,
              hierarchy: {lvl0: sections[apiFamily], lvl1: title + ' · Release History', lvl2: text(heading.text()), lvl3: null, lvl4: null, lvl5: null, lvl6: null},
              content: nodeText(revision.find('.api-revision-pairs').add(revision.find('.api-revision-contract'))),
              search_terms: [...new Set([title].concat(codeIds).flatMap(spellings))],
              language: 'en', lang: 'en', version: releases[0], docusaurus_tag: 'docs-' + apiFamily + '-history',
              api_family: apiFamily, api_release: releases, api_family_release: releases.map((r) => apiFamily + '-' + r),
              sa_target: [...new Set(pairs.map((pair) => pair[2]))], command_id: command,
              weight: {pageRank: 0, level: 20, position},
            }));
          });
          return records;
        }
        if (!release || !target || !command) throw new Error('Incomplete API context: ' + path);
        const title = text($('article h1').first().text());
        const root = 'https://briosa.dev' + path;
        const contract = $('article .api-contract');
        const records = [];
        if (kind === 'method') {
          const codeIds = extractCodeIdentifiers(contract, apiFamily);
          const contractCopy = contract.clone();
          contractCopy.find('.api-op-links').remove();
          const execHeading = contractCopy.find('h2#execution-notes');
          if (execHeading.length) {
            execHeading.nextUntil('h2').remove();
            execHeading.remove();
          }
          const walkthroughCopy = contractCopy.find('h2#first-call-walkthrough');
          if (walkthroughCopy.length) {
            walkthroughCopy.nextAll().remove();
            walkthroughCopy.remove();
          }
          const rpcText = nodeText(contractCopy.find('.api-rpc'));
          const sigHeading = contractCopy.find('h2#signature');
          const sigRawCode = sigHeading.length ? sigHeading.nextUntil('h2').find('pre code').first().text() : '';
          const sigCodeText = sigHeading.length ? nodeText(sigHeading.nextUntil('h2').find('pre')) : '';
          let sigLead = sigCodeText;
          let sigTail = '';
          if (apiFamily === 'grpc' && sigRawCode) {
            const rpcMatch = sigRawCode.match(/^\s*rpc\s+[^\r\n;]+;?/m);
            if (rpcMatch) {
              sigLead = text(rpcMatch[0]);
              sigTail = text(sigRawCode.slice(rpcMatch.index + rpcMatch[0].length));
            }
          }
          contractCopy.find('.api-rpc').remove();
          if (sigHeading.length) {
            sigHeading.nextUntil('h2').find('pre').remove();
          }
          const restText = nodeText(contractCopy);
          const bodyText = text([rpcText, sigLead, restText, sigTail].filter(Boolean).join(' · ')) || title;
          records.push(fitRecord({
            objectID: root,
            url: root, url_without_anchor: root, distinct_key: root, anchor: '',
            type: 'lvl1',
            title,
            hierarchy: {lvl0: sections[apiFamily], lvl1: title + ' · ' + release + ' · SA ' + target, lvl2: null, lvl3: null, lvl4: null, lvl5: null, lvl6: null},
            content: bodyText,
            search_terms: [...new Set([title].concat(codeIds).flatMap(spellings))],
            language: 'en', lang: 'en', version: release, docusaurus_tag: 'docs-' + apiFamily + '-' + release,
            api_family: apiFamily, api_release: release, api_family_release: apiFamily + '-' + release, sa_target: target, command_id: command,
            weight: {pageRank: 15, level: 80, position: title.length},
          }));
          const walkthrough = contract.find('h2#first-call-walkthrough');
          if (walkthrough.length) {
            records.push(fitRecord({
              objectID: root + '#first-call-walkthrough',
              url: root + '#first-call-walkthrough', url_without_anchor: root, distinct_key: root, anchor: 'first-call-walkthrough',
              type: 'lvl2',
              title: 'First Call Walkthrough',
              hierarchy: {lvl0: sections[apiFamily], lvl1: title + ' · ' + release + ' · SA ' + target, lvl2: 'First Call Walkthrough', lvl3: null, lvl4: null, lvl5: null, lvl6: null},
              content: nodeText(walkthrough.nextAll()),
              search_terms: [],
              language: 'en', lang: 'en', version: release, docusaurus_tag: 'docs-' + apiFamily + '-' + release,
              api_family: apiFamily, api_release: release, api_family_release: apiFamily + '-' + release, sa_target: target, command_id: command,
              weight: {pageRank: 10, level: 60, position: 1},
            }));
          }
          return records;
        }
        const leadNodes = [];
        contract.children().each((_, node) => {
          if ($(node).is('h2')) return false;
          leadNodes.push(node);
        });
        const leadText = leadNodes.length ? nodeText($(leadNodes)) : '';
        records.push(fitRecord({
          objectID: root,
          url: root, url_without_anchor: root, distinct_key: root, anchor: '',
          type: 'lvl1',
          title,
          hierarchy: {lvl0: sections[apiFamily], lvl1: title + ' · ' + release + ' · SA ' + target, lvl2: null, lvl3: null, lvl4: null, lvl5: null, lvl6: null},
          content: leadText || title,
          search_terms: [...new Set(spellings(title))],
          language: 'en', lang: 'en', version: release, docusaurus_tag: 'docs-' + apiFamily + '-' + release,
          api_family: apiFamily, api_release: release, api_family_release: apiFamily + '-' + release, sa_target: target, command_id: command,
          weight: {pageRank: 20, level: 90, position: title.length},
        }));
        const isValueTypes = command === 'value-types';
        contract.find('h2[id]').each((i, element) => {
          const heading = $(element);
          const anchor = heading.attr('id');
          const sectionTitle = text(heading.text());
          records.push(fitRecord({
            objectID: root + '#' + anchor,
            url: root + '#' + anchor, url_without_anchor: root,
            distinct_key: isValueTypes ? root + '#' + anchor : root,
            anchor,
            type: 'lvl2',
            title: sectionTitle,
            hierarchy: {lvl0: sections[apiFamily], lvl1: title + ' · ' + release + ' · SA ' + target, lvl2: sectionTitle, lvl3: null, lvl4: null, lvl5: null, lvl6: null},
            content: nodeText(heading.nextUntil('h2')),
            search_terms: [...new Set(spellings(sectionTitle))],
            language: 'en', lang: 'en', version: release, docusaurus_tag: 'docs-' + apiFamily + '-' + release,
            api_family: apiFamily, api_release: release, api_family_release: apiFamily + '-' + release, sa_target: target, command_id: command,
            weight: isValueTypes
              ? {pageRank: 15, level: 70, position: sectionTitle.length}
              : {pageRank: 10, level: 60, position: i + 1},
          }));
        });
        return records;
      }
      const section = path === '/install' ? 'Install'
        : path.startsWith('/mp-command-catalog') ? 'MP Catalog'
        : /^\/api(?:\/[a-z]+)?$/.test(path) ? 'API Reference'
        : path === '' ? 'Briosa' : 'Documentation';
      const extraTerms = path === '/api/dotnet' ? ['c#', 'csharp', 'dotnet'] : [];

      return helpers.docsearch({
        recordProps: {
          lvl0: {selectors: '', defaultValue: section},
          lvl1: 'header h1, main h1', lvl2: 'main h2', lvl3: 'main h3',
          lvl4: 'main h4', lvl5: 'main h5', lvl6: 'main h6',
          content: 'header:has(h1) p, main p, main li, main td, main pre',
        },
        indexHeadings: true,
        aggregateContent: true,
        recordVersion: 'v3',
      }).map((record) => {
        const ownHeading = record.type !== 'content' && record.hierarchy ? record.hierarchy[record.type] || null : null;
        const pageRank = record.type === 'lvl1' ? (path === '' ? 25 : 30)
          : record.type === 'lvl2' ? 18
          : record.type === 'content' ? 14 : 16;
        const terms = ownHeading ? spellings(ownHeading) : [];
        const mergedTerms = record.type === 'lvl1' ? terms.concat(extraTerms) : terms;
        return {
          ...record,
          title: ownHeading,
          distinct_key: record.url_without_anchor || record.url,
          search_terms: [...new Set(mergedTerms)],
          weight: {
            pageRank,
            level: record.weight && typeof record.weight.level === 'number' ? record.weight.level : 0,
            position: record.weight && typeof record.weight.position === 'number' ? record.weight.position : 0,
          },
        };
      });
    },
  }],
  initialIndexSettings: {
    'YOUR_INDEX_NAME': {
      attributesForFaceting: ['type', 'lang', 'language', 'version', 'docusaurus_tag', 'api_family', 'api_release', 'api_family_release', 'sa_target'],
      attributesToRetrieve: ['hierarchy', 'content', 'anchor', 'url', 'url_without_anchor', 'type'],
      attributesToHighlight: ['hierarchy', 'content'],
      attributesToSnippet: ['content:20'],
      camelCaseAttributes: ['hierarchy', 'content', 'title'],
      searchableAttributes: [
        'title,search_terms',
        'unordered(hierarchy.lvl1)',
        'unordered(hierarchy.lvl2)',
        'unordered(hierarchy.lvl3)',
        'unordered(hierarchy.lvl4)',
        'unordered(hierarchy.lvl5)',
        'unordered(hierarchy.lvl6)',
        'unordered(hierarchy.lvl0)',
        'content',
      ],
      distinct: true,
      attributeForDistinct: 'distinct_key',
      customRanking: ['desc(weight.pageRank)', 'desc(weight.level)', 'asc(weight.position)'],
      ranking: ['words', 'typo', 'attribute', 'proximity', 'exact', 'filters', 'custom'],
      separatorsToIndex: '#',
      highlightPreTag: '<span class="algolia-docsearch-suggestion--highlight">',
      highlightPostTag: '</span>',
      minWordSizefor1Typo: 3,
      minWordSizefor2Typos: 7,
      allowTyposOnNumericTokens: false,
      ignorePlurals: true,
      advancedSyntax: true,
      removeWordsIfNoResults: 'none',
    },
  },
});
