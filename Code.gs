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
// Manual & Guide 페이지가 쓰는 시트. 헤더 이름으로 열을 찾으므로 열 순서는 바꿔도 됩니다.
var MANUAL_SHEET = '매뉴얼';
var MANUAL_HEADERS = { title: 'title', url: 'url', cardType: 'cardType', cardColor: 'cardColor', id: 'id', createdAt: 'createdAt', updatedAt: 'updatedAt', stage: 'stage' };
var MANUAL_STAGES = ['PM00', 'PM01', 'PM02', 'PM03', 'PM04', 'PM05', 'PM06', 'PM07', 'PM08', '기타'];   // stage 허용 값 (빈 값 = 제목에서 PM00~PM08을 찾고, 없으면 기타)
var MANUAL_TYPES = ['폴더', '문서', '데이터베이스', '대시보드', '네트워크', '카메라', 'AI 노드', '3D 큐브', '서버'];   // cardType 허용 값 (빈 값 = 자동)
var MANUAL_COLORS = ['Blue', 'Navy', 'Cyan', 'Purple', 'Teal', 'Green', 'Slate'];                              // cardColor 허용 값 (빈 값 = 자동)

// 제조 프로세스 가이드의 'Best Innovation Case'가 읽는 시트. 헤더 이름으로 열을 찾으므로 열 순서는 바꿔도 됩니다.
var CASE_SHEET = 'Best Innovation Case';      // caseId | projectName | customer | solutionPoint | DT | Quality | Recipe | Inspection | asIs | toBe | data | solution | keyResults | referenceUrl | sortOrder | isPublished
var CASE_PROCESS_COLUMN = '공정과정';           // Best Innovation Case 시트의 열. 연결할 공정을 쉼표로 나열 (예: 설비, 생산, 품질검사)
var CASE_MAP_SHEET = 'Case_Process_Map';      // (선택) caseId | processId 를 한 줄씩 적는 보조 시트. 있으면 위 열과 합쳐서 씁니다
var CASE_SOLUTIONS = ['DT', 'Quality', 'Recipe', 'Inspection'];
var CASE_PROCESS_IDS = ['ORDER', 'PLAN', 'MATERIAL', 'EQUIPMENT', 'PRODUCTION', 'QUALITY', 'WAREHOUSE', 'SHIPPING'];
// 공정은 한글 이름이나 영문 ID 중 어느 쪽으로 적어도 됩니다.
var CASE_PROCESS_NAMES = { '수주': 'ORDER', '생산계획': 'PLAN', '자재': 'MATERIAL', '설비': 'EQUIPMENT', '생산': 'PRODUCTION', '품질검사': 'QUALITY', '창고': 'WAREHOUSE', '출하': 'SHIPPING' };

var EXCLUDED_SHEETS = ['샘플', NAV_SHEET, MANUAL_SHEET, CASE_SHEET, CASE_MAP_SHEET, '솔루션별 공정단계'];   // 검색에서 빼는 시트. 이름이 '_'로 시작하는 시트도 제외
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
var PAGES = {
  'manufacturing-process': { file: 'ManufacturingProcess', title: 'INTERX 제조 프로세스 · 솔루션 적용 가이드' },
  'interx-ds': { file: 'InterxDs', title: 'INTERX 화면설계 요구사항정의서' },
  'team-howwork': { file: 'AX_Project_team_howwork', title: 'AX Project 교육 영상' },
  'manual-guide': { file: 'ManualGuide', title: 'INTERX Manual & Guide' },
  'ai-dataset': { file: 'AiDataset', title: 'AI 학습 데이터 셋 구축' },
  'ontology': { file: 'Ontology', title: '온톨로지 · 지식그래프 샘플' },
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

// 페이지 HTML. Index가 본문 프레임(iframe)에 넣어 보여 줍니다.
function pageHtml(key) {
  return HtmlService.createHtmlOutputFromFile(PAGES[key].file).getContent();
}

// ───────── Best Innovation Case (제조 프로세스 가이드) ─────────
// 공개(isPublished)된 구축 사례와 공정 연결을 한 번에 내려보냅니다. 공정 · 솔루션 필터는 화면에서 합니다.
// → { cases: [{ caseId, projectName, customer, solutionPoint, solutions[], asIs, toBe, data, solution, keyResults, referenceUrl, sortOrder }], map: { ORDER: [caseId …], … } }
function getInnovationCases() {
  var ss = openSpreadsheet();
  var sh = ss.getSheetByName(CASE_SHEET);
  if (!sh) throw new Error('\'' + CASE_SHEET + '\' 시트를 찾을 수 없습니다.');

  var cases = [];
  var seen = {};
  tableByHeader_(sh).forEach(function (r) {
    var id = r.caseId;
    if (!id || !r.projectName || !r.customer) { console.warn('필수값(caseId · projectName · customer)이 비어 있어 건너뜁니다: 행 ' + r._row); return; }
    if (!yes_(r.isPublished)) return;
    var solutions = CASE_SOLUTIONS.filter(function (k) { return yes_(r[k]); });
    if (!solutions.length) { console.warn('적용 솔루션이 하나도 선택되지 않아 건너뜁니다: ' + id); return; }
    if (seen[id]) { console.warn('중복된 caseId 입니다. 첫 행만 사용합니다: ' + id); return; }
    seen[id] = true;
    var n = parseFloat(r.sortOrder);
    cases.push({
      caseId: id, projectName: r.projectName, customer: r.customer, solutionPoint: r.solutionPoint, solutions: solutions,
      asIs: r.asIs, toBe: r.toBe, data: r.data, solution: r.solution, keyResults: r.keyResults,
      referenceUrl: /^https?:\/\/\S+$/i.test(r.referenceUrl) ? r.referenceUrl : '',
      sortOrder: isNaN(n) ? null : n, _i: cases.length,
    });
  });
  cases.sort(function (a, b) {
    var x = a.sortOrder === null ? Infinity : a.sortOrder, y = b.sortOrder === null ? Infinity : b.sortOrder;
    return x === y ? a._i - b._i : x - y;
  });
  cases.forEach(function (c) { delete c._i; });

  var map = {};
  CASE_PROCESS_IDS.forEach(function (p) { map[p] = []; });
  var link = function (caseId, token, where) {
    var pid = processIdOf_(token);
    if (!pid) { if (token) console.warn('알 수 없는 공정입니다: ' + token + ' (' + where + ')'); return; }
    if (!seen[caseId]) return;                                   // 없거나 비공개인 caseId
    if (map[pid].indexOf(caseId) < 0) map[pid].push(caseId);     // 중복 연결은 한 번만
  };
  // 1) 사례 시트의 '공정과정' 열: "설비, 생산, 품질검사"
  tableByHeader_(sh).forEach(function (r) {
    String(r[CASE_PROCESS_COLUMN] || '').split(/[,，、\/·\n]+/).forEach(function (t) { link(r.caseId, t, r.caseId + ' 행 ' + r._row); });
  });
  // 2) (선택) Case_Process_Map 시트: 한 줄에 사례 하나, 공정 하나
  var mapSh = ss.getSheetByName(CASE_MAP_SHEET);
  if (mapSh) tableByHeader_(mapSh).forEach(function (r) { link(r.caseId, r.processId, CASE_MAP_SHEET + ' 행 ' + r._row); });
  return { cases: cases, map: map };
}

// 공정 이름(한글) 또는 ID(영문) → 공정 ID. 알 수 없으면 ''.
function processIdOf_(token) {
  var raw = String(token || '').replace(/\s+/g, '');
  if (CASE_PROCESS_NAMES.hasOwnProperty(raw)) return CASE_PROCESS_NAMES[raw];
  raw = raw.toUpperCase();
  return CASE_PROCESS_IDS.indexOf(raw) > -1 ? raw : '';
}

// 첫 행을 헤더로 보고 { 헤더: 값, _row } 객체 배열로 바꿉니다 (열 순서 무관, 빈 행 제외).
function tableByHeader_(sh) {
  var lastRow = sh.getLastRow(), lastCol = sh.getLastColumn();
  if (lastRow < 2 || lastCol < 1) return [];
  var vals = sh.getRange(1, 1, lastRow, lastCol).getDisplayValues();
  var head = vals[0].map(function (v) { return String(v).trim(); });
  var out = [];
  for (var r = 1; r < vals.length; r++) {
    var o = { _row: r + 1 }, any = false;
    head.forEach(function (k, c) {
      if (!k) return;
      var v = String(vals[r][c]).replace(/\r/g, '').trim();
      o[k] = v;
      if (v) any = true;
    });
    if (any) out.push(o);
  }
  return out;
}

function yes_(v) { return /^(y|yes|true|t|1|o|예)$/i.test(String(v == null ? '' : v).trim()); }

// ───────── Manual & Guide (매뉴얼 시트) ─────────
// 매뉴얼 시트: title | url | cardType | cardColor | id | createdAt | updatedAt  (1행 = 헤더)
// 시트에서 직접 고친 내용도 다음 조회 때 그대로 반영됩니다. id · createdAt · updatedAt 은 앱이 채우며, 시트에서 직접 추가한 행은 조회할 때 채워 줍니다.
function manualList() {
  return manualLocked_(function () {
    var m = manualOpen_();
    var now = manualNow_();
    var items = [];
    m.rows.forEach(function (r) {
      if (!r.title && !r.url) return;
      if (!r.id) {   // 시트에 직접 적은 행: 식별자와 등록 일시를 채웁니다
        r.id = manualNewId_();
        if (!r.createdAt) r.createdAt = now;
        manualWrite_(m, r.row, { id: r.id, createdAt: r.createdAt });
      }
      items.push(manualItem_(r));
    });
    return { items: items };
  });
}

// p: { id?(수정일 때), title, url, cardType?, cardColor? } → 저장된 항목
function manualSave(p) {
  p = p || {};
  var title = String(p.title || '').trim();
  var url = String(p.url || '').trim();
  if (!title) throw new Error('가이드 제목을 입력해 주세요.');
  if (title.length > 120) throw new Error('제목은 120자 이내로 입력해 주세요.');
  if (!manualUrlOk_(url)) throw new Error('http:// 또는 https:// 로 시작하는 올바른 링크를 입력해 주세요.');
  var cardType = MANUAL_TYPES.indexOf(p.cardType) > -1 ? p.cardType : '';
  var cardColor = MANUAL_COLORS.indexOf(p.cardColor) > -1 ? p.cardColor : '';
  var stage = MANUAL_STAGES.indexOf(p.stage) > -1 ? p.stage : '';

  return manualLocked_(function () {
    var m = manualOpen_();
    var now = manualNow_();
    var found = null;
    if (p.id) {
      found = m.rows.filter(function (r) { return r.id === p.id; })[0];
      if (!found) throw new Error('가이드를 찾을 수 없습니다. 다른 곳에서 삭제됐을 수 있어요. 새로고침해 주세요.');
      manualWrite_(m, found.row, { title: title, url: url, cardType: cardType, cardColor: cardColor, stage: stage, updatedAt: now });
      return manualItem_({ row: found.row, id: found.id, title: title, url: url, cardType: cardType, cardColor: cardColor, stage: stage, createdAt: found.createdAt || now, updatedAt: now });
    }
    var row = 2;
    m.rows.forEach(function (r) { if (r.title || r.url) row = r.row + 1; });   // 마지막으로 내용이 있는 행 다음 칸
    var rec = { title: title, url: url, cardType: cardType, cardColor: cardColor, stage: stage, id: manualNewId_(), createdAt: now, updatedAt: now };
    manualWrite_(m, row, rec);
    manualKeepDropdowns_(m, row);
    rec.row = row;
    return manualItem_(rec);
  });
}

// p: { id } → { id }. 해당 행만 삭제합니다 (Drive 원본 문서는 건드리지 않음)
function manualDelete(p) {
  var id = String((p && p.id) || '');
  if (!id) throw new Error('삭제할 가이드를 지정해 주세요.');
  return manualLocked_(function () {
    var m = manualOpen_();
    var found = m.rows.filter(function (r) { return r.id === id; })[0];
    if (!found) throw new Error('가이드를 찾을 수 없습니다. 이미 삭제됐을 수 있어요.');
    m.sh.deleteRow(found.row);
    return { id: id };
  });
}

function manualLocked_(fn) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try { return fn(); } finally { lock.releaseLock(); }
}

// 시트와 열 위치, 데이터 행을 읽습니다. 시트가 없으면 헤더와 함께 새로 만듭니다.
function manualOpen_() {
  var ss = openSpreadsheet();
  var sh = ss.getSheetByName(MANUAL_SHEET);
  if (!sh) {
    sh = ss.insertSheet(MANUAL_SHEET);
    var names = Object.keys(MANUAL_HEADERS).map(function (k) { return MANUAL_HEADERS[k]; });
    sh.getRange(1, 1, 1, names.length).setValues([names]).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.getRange(2, 3, 200, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(MANUAL_TYPES, true).build());
    sh.getRange(2, 4, 200, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(MANUAL_COLORS, true).build());
  }
  // 예전에 만든 시트에는 stage 열이 없으므로 맨 오른쪽에 붙입니다
  var head0 = sh.getRange(1, 1, 1, Math.max(sh.getLastColumn(), 1)).getDisplayValues()[0].map(normalize);
  if (head0.indexOf(normalize(MANUAL_HEADERS.stage)) < 0) {
    var sc = sh.getLastColumn() + 1;
    sh.getRange(1, sc).setValue(MANUAL_HEADERS.stage).setFontWeight('bold');
    sh.getRange(2, sc, 200, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(MANUAL_STAGES, true).build());
  }
  var lastCol = Math.max(sh.getLastColumn(), 1);
  var labels = sh.getRange(1, 1, 1, lastCol).getDisplayValues()[0].map(normalize);
  var col = {};
  Object.keys(MANUAL_HEADERS).forEach(function (k) { col[k] = labels.indexOf(normalize(MANUAL_HEADERS[k])); });
  ['title', 'url', 'id'].forEach(function (k) {
    if (col[k] < 0) throw new Error('\'' + MANUAL_SHEET + '\' 시트 1행에 \'' + MANUAL_HEADERS[k] + '\' 헤더가 필요합니다.');
  });
  var last = sh.getLastRow();
  var vals = last > 1 ? sh.getRange(2, 1, last - 1, lastCol).getDisplayValues() : [];
  var cell = function (r, k) { return col[k] > -1 ? String(r[col[k]]).trim() : ''; };
  var rows = vals.map(function (r, i) {
    var o = { row: i + 2 };
    Object.keys(MANUAL_HEADERS).forEach(function (k) { o[k] = cell(r, k); });
    return o;
  });
  return { sh: sh, col: col, rows: rows };
}

// 지정한 열에만 값을 씁니다. id · 일시는 시트가 날짜로 바꾸지 않도록 텍스트로 저장합니다.
function manualWrite_(m, row, fields) {
  Object.keys(fields).forEach(function (k) {
    if (m.col[k] < 0 || m.col[k] === undefined) return;
    var rng = m.sh.getRange(row, m.col[k] + 1);
    if (k === 'id' || k === 'createdAt' || k === 'updatedAt') rng.setNumberFormat('@');
    rng.setValue(fields[k]);
  });
}

// 행이 늘어도 cardType · cardColor 드롭다운이 이어지도록 2행의 규칙을 새 행에 복사합니다.
function manualKeepDropdowns_(m, row) {
  if (row <= 2 || m.col.cardType < 0 || m.col.cardColor < 0) return;
  [m.col.cardType, m.col.cardColor].forEach(function (c) {
    var target = m.sh.getRange(row, c + 1);
    if (target.getDataValidation()) return;
    var rule = m.sh.getRange(2, c + 1).getDataValidation();
    if (rule) target.setDataValidation(rule);
  });
}

function manualItem_(r) {
  return {
    id: r.id, title: r.title, url: r.url,
    cardType: MANUAL_TYPES.indexOf(r.cardType) > -1 ? r.cardType : '',
    cardColor: MANUAL_COLORS.indexOf(r.cardColor) > -1 ? r.cardColor : '',
    stage: MANUAL_STAGES.indexOf(r.stage) > -1 ? r.stage : '',
    createdAt: r.createdAt || '', updatedAt: r.updatedAt || '',
  };
}

function manualUrlOk_(url) {
  if (url.length > 2000) return false;
  var m = String(url).match(/^https?:\/\/([^\/?#@\s]+)(?:[\/?#]\S*)?$/i);   // http(s)만 허용 (javascript: 등 차단), 주소 안 계정 정보(@) 불가
  return !!m && /[.:]|^localhost$/i.test(m[1]) === true && !/[<>"']/.test(url);
}

function manualNow_() { return Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss'); }
function manualNewId_() { return 'g' + Utilities.getUuid().replace(/-/g, '').slice(0, 10); }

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
