/**
 * AX PROJECT 착수 현황 웹앱
 *
 * 회사별 시트(성우랜드, 서연씨엔에프 ...)를 읽어 검색 · 상세 화면에 보여줍니다.
 * 시트 안의 구역은 행 번호가 아니라 '■ 제목'으로 찾으므로 행을 추가 · 삭제해도 됩니다.
 *
 *   ■ 기본 정보   회사명 · 프로젝트명 · 프로젝트 목표 + 'OO 링크'(바로가기) + 기타 항목
 *   ■ 담당자      이름 | 소속 | 역할 | 전화번호 | 메일
 *   ■ KPI        구분 | 분야 | 핵심지표(KPI) | 단위 | 현재수준 | 목표수준 | 가중치 | 그래프
 *                선택 열: 추이 | 미흡 상한 | 보통 상한
 *   ■ 마일스톤    단계 | 단계명 | 과업 | 담당자 | 계획 시작 | 계획 종료 | 상태 | 링크
 *   ■ LOG        일자 | 제목 | 내용 | 자료(버튼 이름) | URL
 *
 * (선택) 스마트칩 링크까지 읽으려면 편집기 왼쪽 '서비스 +' → 'Google Sheets API'를 추가하세요.
 */

// ───────── 설정 ─────────
var SPREADSHEET_ID = '1eS6A_P2BNxDg8FI4XoQm-SFjZubvEVcamC8Eyhk92FY';
// 왼쪽 네비게이션 메뉴를 관리하는 시트. 헤더 이름(분류 · 제목 · URL · 설명)으로 열을 찾으므로 열 순서는 바꿔도 됩니다.
var NAV_SHEET = '네비게이션';
var NAV_HEADER_ROW = 1;           // 헤더가 있는 행
var NAV_START_ROW = 2;            // 메뉴 데이터가 시작하는 행
var NAV_HEADERS = { category: '분류', title: '제목', url: 'URL', desc: '설명' };
// 제조 프로세스 가이드의 '공정별 솔루션 적용 가이드'가 읽는 시트. 헤더 이름으로 열을 찾으므로 열 순서는 바꿔도 됩니다.
var CASE_SHEET = '공정별적용사례';
var CASE_PUBLISH_VALUE = 'Y';      // '웹 게시' 열이 이 값이고
var CASE_DONE_VALUE = '완료';       // '상태' 열이 이 값인 행만 화면에 내려보냅니다
var CASE_HEADERS = {
  id: '사례ID', status: '상태', publish: '웹 게시', company: '회사명', project: '프로젝트명', program: '사업명',
  process: '적용 공정', detail: '세부 공정·설비', solution: 'AI 솔루션', asis: 'As-Is (문제)', tobe: 'To-Be (적용 내용)',
  kpi: 'KPI 항목', before: '도입 전', target: '목표', actual: '달성 (도입 후)', unit: '단위', rate: '개선율(자동)',
  result: '목표 달성 내용', doneDate: '완료일', pm: '담당 PM', source: '근거 출처', note: '비고',
};
var CASE_NUMBER_FIELDS = ['before', 'target', 'actual', 'rate'];   // 숫자 그대로 보내는 열 (화면에서 서식 적용)

var EXCLUDED_SHEETS = ['샘플', NAV_SHEET, CASE_SHEET, '솔루션별 공정단계'];   // 검색에서 빼는 시트. 이름이 '_'로 시작하는 시트도 제외
var ADMIN_KEYWORD = 'admin';      // 이 단어로 검색하면 모든 회사가 나옵니다 (대소문자 · 공백 무시)
var SEARCH_SCAN_ROWS = 30;        // 검색 목록을 만들 때 위에서부터 읽는 행 수 ('■ 기본 정보'가 이 안에 있어야 함)
var SEARCH_CACHE_SECONDS = 120;   // 검색 목록 캐시 시간(초). 회사명을 바꾸면 최대 이 시간 뒤에 반영
// 경로만 적은 링크(예: 'dashboard.html?company=sw') 앞에 붙일 주소. 끝에 / 포함. 비어 있으면 무시
var LINK_BASE_URL = '';

var STAGES = [
  ['PM00', '기획'], ['PM01', '사전 준비'], ['PM02', 'Kick-Off'], ['PM03', '데이터 수집 및 정의'],
  ['PM04', '시스템 분석/설계'], ['PM05', '데이터 분석 및 모델링'], ['PM06', '서비스 구축'],
  ['PM07', '서비스 시범 운영 및 오픈'], ['PM08', '완료'],
];

// '■ 제목'에 이 단어가 들어 있으면 해당 구역으로 봅니다 (대소문자 무시). 목록에 없는 구역은 무시합니다.
var SECTION = { INFO: '기본 정보', MEMBERS: '담당자', KPI: 'KPI', MILESTONE: '마일스톤', LOG: 'LOG' };

// 기본 정보에서 정해진 자리에 보여주는 항목. 나머지 행은 바로가기 · 정보 항목으로 자동 표시됩니다.
var INFO_FIELDS = { '회사명': 'company', '프로젝트명': 'projectName', '프로젝트 목표': 'goal' };

// 각 구역의 열 위치 (A열 = 0)
var COL = {
  INFO: { LABEL: 0, VALUE: 1 },
  MEMBER: { NAME: 0, ORG: 1, ROLE: 2 },
  TASK: { STAGE: 0, STAGE_NAME: 1, TASK: 2, OWNER: 3, START: 4, END: 5, STATUS: 6, LINK: 7 },
  LOG: { DATE: 0, TITLE: 1, CONTENT: 2, FILE: 3, URL: 4 },
};

// 하이퍼링크 · 스마트칩을 읽을 열. 이 열만 따로 읽어 속도를 아낍니다.
var LINK_COLUMNS = unique([COL.INFO.VALUE, COL.TASK.LINK, COL.LOG.FILE, COL.LOG.URL]);

// 웹앱 안에서 여는 페이지. 키 → HTML 파일 이름 · 제목
//   웹앱주소?page=키          → 왼쪽 네비게이션을 유지한 채 본문에 페이지를 보여 줍니다 (공유용 바로가기)
//   웹앱주소?page=키&full=1   → 네비게이션 없이 페이지만 전체 화면으로
// 네비게이션 시트 URL 칸에 '?page=키'라고 적으면 메뉴에서 앱 안 페이지로 열립니다.
//   cases: true 인 페이지는 HTML 안의 'window.IX_CASES=null' 자리에 공정별적용사례 데이터를 넣어 내려보냅니다.
var PAGES = {
  'manufacturing-process': { file: 'ManufacturingProcess', title: 'INTERX 제조 프로세스 · 솔루션 적용 가이드', cases: true },
  'interx-ds': { file: 'InterxDs', title: 'INTERX 화면설계서 가이드 제작' },
  'team-howwork': { file: 'AX_Project_team_howwork', title: 'AX Project 교육 영상' },
};

// ───────── 웹앱 진입점 ─────────
function doGet(e) {
  var p = (e && e.parameter) || {};
  var page = PAGES.hasOwnProperty(p.page) ? PAGES[p.page] : null;
  var out = page && p.full === '1'
    ? HtmlService.createHtmlOutput(pageHtml(p.page))
    : HtmlService.createHtmlOutputFromFile('Index'); // 페이지 키는 Index가 주소에서 읽어 본문에 엽니다
  return out
    .setTitle(page ? page.title : 'AX PROJECT')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

// 앱 안 페이지의 HTML. Index가 본문 프레임(iframe)에 넣어 보여 줍니다.
function getPage(key) {
  if (!PAGES.hasOwnProperty(key)) throw new Error('페이지를 찾을 수 없습니다: ' + key);
  return { key: key, title: PAGES[key].title, html: pageHtml(key) };
}

// 페이지 HTML. cases 페이지는 적용 사례 데이터를 넣습니다. 시트를 읽지 못해도 페이지는 열리고, 화면에 안내가 나옵니다.
function pageHtml(key) {
  var page = PAGES[key];
  var html = HtmlService.createHtmlOutputFromFile(page.file).getContent();
  if (!page.cases) return html;
  var data = null;
  var err = '';
  try {
    data = getCaseStudies();
  } catch (e) {
    err = String(e && e.message || e);
    console.warn('적용 사례를 읽지 못했습니다: ' + err);
  }
  // '<'를 이스케이프해 데이터 안의 '</script>'가 스크립트를 끊지 않게 합니다. 함수로 바꿔 '$' 문자도 그대로 둡니다.
  var json = JSON.stringify(data).replace(/</g, '\\u003c');
  // HtmlService가 파일을 읽을 때 스크립트 안의 /* 주석 */을 지워 'window.IX_CASES=null'만 남습니다.
  // 그래서 주석 자리표시자 대신 이 대입문 자체를 찾아 바꿉니다(주석이 남아 있어도 됨).
  var slot = /window\.IX_CASES\s*=\s*(?:\/\*__IX_CASES__\*\/\s*)?null/;
  var found = slot.test(html);
  if (!found) console.warn('페이지에서 window.IX_CASES=null 자리를 찾지 못했습니다: ' + page.file);
  return html.replace(slot, function () { return 'window.IX_CASES=' + json; });
}

// 공정별적용사례 시트에서 상태가 '완료'이고 '웹 게시'가 Y인 행만 돌려줍니다. 헤더 행은 '사례ID' 칸으로 찾습니다(위 10행 안).
// [{ id, status, company, project, program, process, detail, solution, asis, tobe, kpi, before, target, actual, unit, rate, result, doneDate, pm, source, note }]
function getCaseStudies() {
  var sh = openSpreadsheet().getSheetByName(CASE_SHEET);
  if (!sh) throw new Error('\'' + CASE_SHEET + '\' 시트를 찾을 수 없습니다.');
  var lastRow = sh.getLastRow();
  var lastCol = sh.getLastColumn();
  if (lastRow < 1 || lastCol < 1) return [];

  var range = sh.getRange(1, 1, lastRow, lastCol);
  var shown = range.getDisplayValues();
  var raw = range.getValues();
  var idKey = normalize(CASE_HEADERS.id);
  var headerRow = -1;
  for (var i = 0; i < Math.min(10, shown.length); i++) {
    if (shown[i].some(function (v) { return normalize(v) === idKey; })) { headerRow = i; break; }
  }
  if (headerRow < 0) throw new Error('\'' + CASE_SHEET + '\' 시트에서 \'' + CASE_HEADERS.id + '\' 헤더를 찾을 수 없습니다.');

  var labels = shown[headerRow].map(normalize);
  var col = {};
  Object.keys(CASE_HEADERS).forEach(function (k) { col[k] = labels.indexOf(normalize(CASE_HEADERS[k])); });

  var out = [];
  for (var r = headerRow + 1; r < shown.length; r++) {
    var cell = function (k) { return col[k] > -1 ? String(shown[r][col[k]]).trim() : ''; };
    if (!cell('company') || cell('publish').toUpperCase() !== CASE_PUBLISH_VALUE || cell('status') !== CASE_DONE_VALUE) continue;
    var item = {};
    Object.keys(CASE_HEADERS).forEach(function (k) {
      if (k === 'publish') return;
      if (CASE_NUMBER_FIELDS.indexOf(k) > -1) {
        var v = col[k] > -1 ? raw[r][col[k]] : '';
        item[k] = typeof v === 'number' ? v : '';
      } else {
        item[k] = cell(k);
      }
    });
    out.push(item);
  }
  return out;
}

// 메뉴 URL이 앱 안 페이지('?page=키' 또는 웹앱주소?page=키)를 가리키면 그 키, 아니면 ''. full=1 이면 새 탭으로 엽니다.
function pageKeyOf(url) {
  var m = String(url || '').match(/^(?:\?|https:\/\/script\.google\.com\/[^?#]*\/(?:exec|dev)\?)(?:[^#]*&)?page=([^&#]+)/);
  if (!m || /[?&]full=1(?:&|#|$)/.test(url)) return '';
  var key = decodeURIComponent(m[1]);
  return PAGES.hasOwnProperty(key) ? key : '';
}

// 검색어와 일치하는 회사만 돌려줍니다. 전체 목록은 화면에 내려보내지 않습니다.
function searchCompanies(query) {
  var q = normalize(query);
  if (!q) return [];
  var showAll = q === normalize(ADMIN_KEYWORD);
  return companyIndex().filter(function (c) {
    return showAll || normalize(c.sheetName).indexOf(q) > -1 || normalize(c.company).indexOf(q) > -1;
  });
}

// 회사 시트 하나를 읽어 상세 화면 데이터로 돌려줍니다.
function getProject(sheetName) {
  var sh = isProjectSheet(sheetName) && openSpreadsheet().getSheetByName(sheetName);
  if (!sh) throw new Error('프로젝트를 찾을 수 없습니다.');

  var rows = sh.getDataRange().getDisplayValues();
  var data = parseSheet(rows, linkReader(sh, rows.length));
  data.sheetName = sheetName;
  data.generatedAt = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm');
  return data;
}

// ───────── 왼쪽 네비게이션 ─────────
// '네비게이션' 시트를 분류별로 묶어 돌려줍니다. [{ category, items: [{ title, url, desc, page }] }]
// - page: URL이 앱 안 페이지(PAGES)를 가리키면 그 키. 메뉴에서 새 탭 대신 본문에 엽니다.
// - 분류 순서는 시트에 처음 나온 순서, 분류 안의 제목은 행 순서를 따릅니다.
// - 분류나 제목이 비어 있는 행(빈 행 포함)은 건너뜁니다. 값 앞뒤 공백은 지웁니다.
// - URL은 글자 · 하이퍼링크 모두 읽습니다. '?'로 시작하면 이 웹앱 주소 뒤에 붙입니다.
// - 캐시하지 않으므로 시트를 고치면 웹앱을 새로고침하는 것만으로 반영됩니다.
function getMenu() {
  // 스크립트가 연결된 스프레드시트를 쓰고, 독립 실행형 스크립트면 SPREADSHEET_ID 파일을 씁니다.
  var ss = SpreadsheetApp.getActiveSpreadsheet() || openSpreadsheet();
  var sh = ss.getSheetByName(NAV_SHEET);
  if (!sh) throw new Error('\'' + NAV_SHEET + '\' 시트를 찾을 수 없습니다.');

  var lastRow = sh.getLastRow();
  var lastCol = sh.getLastColumn();
  if (lastRow < NAV_START_ROW || lastCol < 1) return [];

  var header = sh.getRange(NAV_HEADER_ROW, 1, 1, lastCol).getDisplayValues()[0].map(normalize);
  var col = {};
  Object.keys(NAV_HEADERS).forEach(function (k) { col[k] = header.indexOf(normalize(NAV_HEADERS[k])); });
  if (col.category < 0 || col.title < 0) {
    throw new Error('\'' + NAV_SHEET + '\' 시트 ' + NAV_HEADER_ROW + '행에서 \'' + NAV_HEADERS.category + '\' · \'' + NAV_HEADERS.title + '\' 헤더를 찾을 수 없습니다.');
  }

  var count = lastRow - NAV_START_ROW + 1;
  var rows = sh.getRange(NAV_START_ROW, 1, count, lastCol).getDisplayValues();
  var links = col.url > -1 ? sh.getRange(NAV_START_ROW, col.url + 1, count, 1).getRichTextValues() : [];
  var appUrl = ScriptApp.getService().getUrl();

  var groups = [];
  var byName = {};
  rows.forEach(function (r, i) {
    var category = menuCell(r, col.category);
    var title = menuCell(r, col.title);
    if (!category || !title) return;

    var url = richLink(links[i] && links[i][0]) || menuCell(r, col.url);
    var page = pageKeyOf(url);
    url = url.charAt(0) === '?' ? appUrl + url : resolveUrl(url);

    var g = byName[category];
    if (!g) groups.push(g = byName[category] = { category: category, items: [] });
    g.items.push({ title: title, url: url, desc: menuCell(r, col.desc), page: page });
  });
  return groups;
}

function menuCell(row, c) {
  return c > -1 ? String(row[c]).trim() : '';
}

// 셀 전체 또는 일부 글자에 걸린 하이퍼링크 주소. 없으면 ''
function richLink(rt) {
  if (!rt) return '';
  var url = rt.getLinkUrl();
  rt.getRuns().forEach(function (run) { url = url || run.getLinkUrl(); });
  return url || '';
}

// ───────── 시트 접근 ─────────
function openSpreadsheet() {
  return SpreadsheetApp.openById(SPREADSHEET_ID);
}

function isProjectSheet(name) {
  return !!name && name.charAt(0) !== '_' && EXCLUDED_SHEETS.indexOf(name) === -1;
}

// 검색용 회사 목록 { sheetName, company, projectName }. 매번 모든 시트를 읽지 않도록 잠시 캐시합니다.
function companyIndex() {
  var cache = CacheService.getScriptCache();
  var hit = cache.get('company-index');
  if (hit) return JSON.parse(hit);

  var list = openSpreadsheet().getSheets().filter(function (sh) {
    return isProjectSheet(sh.getName());
  }).map(function (sh) {
    var n = Math.min(SEARCH_SCAN_ROWS, sh.getLastRow());
    var rows = n > 0 ? sh.getRange(1, 1, n, 2).getDisplayValues() : [];
    var info = parseInfo(splitSections(rows)[SECTION.INFO], rowLinks(noLinks));
    return { sheetName: sh.getName(), company: info.company || sh.getName(), projectName: info.projectName };
  });
  cache.put('company-index', JSON.stringify(list), SEARCH_CACHE_SECONDS);
  return list;
}

// ───────── 셀 안의 링크 ─────────
// 화면에 보이는 글자만으로는 알 수 없는 하이퍼링크 · HYPERLINK 수식 · 스마트칩 주소를 읽습니다.
// LINK_COLUMNS 열만 읽고, (행, 열) → 주소 목록을 돌려주는 함수를 만듭니다. 행 · 열은 0부터 시작합니다.
function linkReader(sh, rowCount) {
  if (!rowCount) return noLinks;
  var byCol = {};
  LINK_COLUMNS.forEach(function (c) {
    var range = sh.getRange(1, c + 1, rowCount, 1);
    byCol[c] = { rich: range.getRichTextValues(), formulas: range.getFormulas() };
  });
  var chips = chipLinks(sh.getName());

  return function (i, c) {
    var col = byCol[c];
    if (!col) return [];
    var out = [];
    var rt = col.rich[i] && col.rich[i][0];
    if (rt) {
      rt.getRuns().forEach(function (run) { pushUnique(out, run.getLinkUrl()); });
      pushUnique(out, rt.getLinkUrl());
    }
    var m = String((col.formulas[i] && col.formulas[i][0]) || '').match(/^=\s*HYPERLINK\(\s*"([^"]+)"/i);
    if (m) pushUnique(out, m[1]);
    (chips[i + ',' + c] || []).forEach(function (u) { pushUnique(out, u); });
    return out;
  };
}

function noLinks() { return []; }

// 스마트칩 주소는 Sheets API 고급 서비스로만 읽을 수 있습니다. 서비스가 없으면 빈 값을 돌려줍니다.
function chipLinks(sheetName) {
  var out = {};
  if (typeof Sheets === 'undefined') return out;
  var quoted = "'" + sheetName.replace(/'/g, "''") + "'!";
  try {
    var res = Sheets.Spreadsheets.get(SPREADSHEET_ID, {
      ranges: LINK_COLUMNS.map(function (c) { var l = String.fromCharCode(65 + c); return quoted + l + ':' + l; }),
      fields: 'sheets.data(startRow,startColumn,rowData.values(hyperlink,chipRuns))',
    });
    res.sheets[0].data.forEach(function (grid) {
      (grid.rowData || []).forEach(function (row, r) {
        (row.values || []).forEach(function (cell, c) {
          var urls = [];
          pushUnique(urls, cell.hyperlink);
          (cell.chipRuns || []).forEach(function (run) {
            pushUnique(urls, run.chip && run.chip.richLinkProperties && run.chip.richLinkProperties.uri);
          });
          if (urls.length) out[((grid.startRow || 0) + r) + ',' + ((grid.startColumn || 0) + c)] = urls;
        });
      });
    });
  } catch (e) {
    console.warn('스마트칩 링크를 읽지 못했습니다: ' + e);
  }
  return out;
}

// ───────── 시트 파싱 ─────────
// rows: getDisplayValues() 결과 / cellLinks: linkReader() 결과 (생략 가능)
function parseSheet(rows, cellLinks) {
  var sections = splitSections(rows);
  var links = rowLinks(cellLinks || noLinks);
  var tasks = parseTasks(sections[SECTION.MILESTONE], links);
  return {
    info: parseInfo(sections[SECTION.INFO], links),
    members: parseMembers(sections[SECTION.MEMBERS]),
    kpis: parseKpis(sections[SECTION.KPI]),
    tasks: tasks,
    logs: parseLogs(sections[SECTION.LOG], links),
    summary: summarize(tasks),
  };
}

// 칸에 글자로 적힌 주소 + 하이퍼링크 · 스마트칩 주소를 합쳐 돌려주는 함수를 만듭니다.
function rowLinks(cellLinks) {
  return function (row, c) {
    var out = splitUrls(row[c]);
    cellLinks(row.idx, c).forEach(function (u) { pushUnique(out, u); });
    return out;
  };
}

// '■ 제목' 행을 기준으로 구역을 나눕니다. 각 행에는 원래 행 번호(idx)를 남겨 둡니다.
function splitSections(rows) {
  var keys = Object.keys(SECTION).map(function (k) { return SECTION[k]; });
  var out = {};
  var current = null;
  rows.forEach(function (r, i) {
    var first = String(r[0]).trim();
    if (first.charAt(0) === '■') {
      var title = first.toUpperCase();
      current = keys.filter(function (k) { return title.indexOf(k.toUpperCase()) > -1; })[0] || null;
      if (current) out[current] = [];
      return;
    }
    if (!current) return;
    var row = r.map(function (v) { return String(v).trim(); });
    row.idx = i;
    out[current].push(row);
  });
  return out;
}

// 구역의 첫 번째 비어 있지 않은 행은 헤더로 보고 건너뜁니다. 빈 행은 무시합니다.
function tableRows(rows) {
  return (rows || []).filter(function (r) {
    return r.some(function (v) { return v !== ''; });
  }).slice(1);
}

// 기본 정보
// - 회사명 · 프로젝트명 · 프로젝트 목표 → 정해진 자리
// - 항목명이 '링크'로 끝나는 행 → 바로가기 (값이 비어 있어도 표시, 시트 순서대로)
// - 그 밖의 행 → 값에 링크가 있으면 바로가기, 글자면 정보 항목(extras)
function parseInfo(rows, links) {
  var info = { company: '', projectName: '', goal: '', shortcuts: [], extras: [] };
  var C = COL.INFO;
  (rows || []).forEach(function (r) {
    var label = r[C.LABEL];
    var value = r[C.VALUE] || '';
    if (!label) return;

    var field = INFO_FIELDS[label];
    if (field) { info[field] = value; return; }

    var urls = links(r, C.VALUE);
    if (/링크$/.test(label) || urls.length) info.shortcuts.push({ label: label, links: urls });
    else if (value) info.extras.push({ label: label, text: value });
  });
  return info;
}

function parseMembers(rows) {
  var C = COL.MEMBER;
  var header = (rows || []).find(function (r) {
    return r.some(function (v) { return v !== ''; });
  }) || [];
  header = header.map(normalize);
  var phone = header.indexOf('전화번호');
  var email = header.findIndex(function (label) {
    return label === '메일' || label === '이메일' || label === 'email';
  });
  return tableRows(rows).map(function (r) {
    return { name: r[C.NAME], org: r[C.ORG], role: r[C.ROLE], phone: r[phone] || '', email: r[email] || '' };
  }).filter(function (m) { return m.name; });
}

function parseKpis(rows) {
  var header = (rows || []).find(function (row) { return row.some(Boolean); });
  if (!header) return [];
  var names = {
    category: '구분', field: '분야', name: '핵심지표(KPI)', unit: '단위',
    current: '현재수준', target: '목표수준', weight: '가중치', chart: '그래프',
    trend: '추이', low: '미흡 상한', medium: '보통 상한',
  };
  var labels = header.map(normalize);
  var keys = Object.keys(names);
  var columns = keys.map(function (key) { return labels.indexOf(normalize(names[key])); });
  return tableRows(rows).map(function (row) {
    var kpi = {};
    keys.forEach(function (key, i) { kpi[key] = row[columns[i]] || ''; });
    return kpi;
  }).filter(function (kpi) { return kpi.name; });
}

function parseTasks(rows, links) {
  var C = COL.TASK;
  return tableRows(rows).map(function (r) {
    return {
      stage: r[C.STAGE], stageName: r[C.STAGE_NAME], task: r[C.TASK], owner: r[C.OWNER],
      planStart: r[C.START], planEnd: r[C.END], status: r[C.STATUS] || '대기',
      link: links(r, C.LINK)[0] || '', linkText: r[C.LINK],
    };
  }).filter(function (t) { return t.task; });
}

// LOG: 최신 날짜가 위로 옵니다. 날짜가 같으면 시트에서 아래에 있는 기록이 위로 옵니다.
// 링크는 URL 열 → (없으면) 자료 열에 걸린 하이퍼링크 · 스마트칩 순서로 찾습니다. 자료 열 글자는 버튼 이름입니다.
function parseLogs(rows, links) {
  var C = COL.LOG;
  return tableRows(rows).map(function (r, i) {
    return {
      date: r[C.DATE], day: dateKey(r[C.DATE]), title: r[C.TITLE], content: r[C.CONTENT],
      link: links(r, C.URL)[0] || links(r, C.FILE)[0] || '', linkText: r[C.FILE], order: i,
    };
  }).filter(function (l) {
    return l.title || l.content || l.link || l.linkText;
  }).sort(function (a, b) {
    if (a.day !== b.day) return a.day < b.day ? 1 : -1;
    return b.order - a.order;
  }).map(function (l) {
    delete l.order;
    return l;
  });
}

// 단계별 진행 현황 · 진척률 · 현재 단계 (완료되지 않은 첫 단계)
function summarize(tasks) {
  var byStage = {};
  var done = 0;
  tasks.forEach(function (t) {
    var s = byStage[t.stage] || (byStage[t.stage] = { name: t.stageName, total: 0, done: 0 });
    s.total++;
    if (t.status === '완료') { s.done++; done++; }
  });
  var stages = STAGES.map(function (s) {
    var hit = byStage[s[0]] || { total: 0, done: 0 };
    return { code: s[0], name: hit.name || s[1], total: hit.total, done: hit.done };
  });
  var current = stages.filter(function (s) { return s.done < s.total; })[0];
  return {
    stages: stages,
    total: tasks.length,
    progress: tasks.length ? done / tasks.length : null,
    currentStage: current ? { code: current.code, name: current.name } : null,
  };
}

// ───────── 유틸 ─────────
function normalize(s) {
  return String(s || '').replace(/\s+/g, '').toLowerCase();
}

function pushUnique(arr, u) {
  if (u && arr.indexOf(u) === -1) arr.push(u);
}

function unique(arr) {
  var out = [];
  arr.forEach(function (v) { pushUnique(out, v); });
  return out;
}

// 한 칸에 링크를 여러 개 넣을 수 있습니다(줄바꿈 또는 공백으로 구분).
function splitUrls(text) {
  return String(text || '').split(/\s+/).map(resolveUrl).filter(Boolean);
}

// http(s) 주소는 그대로, 경로만 적은 링크는 LINK_BASE_URL을 붙입니다. 그 밖의 글자는 ''
function resolveUrl(u) {
  if (!u) return '';
  if (/^https?:\/\//i.test(u)) return u;
  if (!LINK_BASE_URL || /^[a-z][a-z0-9+.-]*:/i.test(u) || !/[\/.]/.test(u)) return '';
  return LINK_BASE_URL + u.replace(/^\/+/, '');
}

// '2026-10-12', '2026. 10. 12', '2026/10/12' → '2026-10-12'. 날짜가 아니면 '' (LOG 정렬용)
function dateKey(s) {
  var m = String(s || '').match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/);
  if (!m) return '';
  return m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2);
}

// Node 테스트용 (Apps Script에서는 무시됨)
if (typeof module !== 'undefined') module.exports = { parseSheet: parseSheet, splitUrls: splitUrls };
