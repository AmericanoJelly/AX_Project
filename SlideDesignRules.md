# SlideDesignRules — 화면 설계 요구사항정의서 슬라이드 규칙

> 버전 **v2.0** · 대상: INTERX 화면 설계 요구사항정의서 (IX.4 시스템 분석 및 설계) · 산출물: **Google 슬라이드**
>
> 이 문서는 `InterxDs.html` 의 "슬라이드로 보기" 미리보기와 **같은 틀**을 Google 슬라이드에서 **매번 똑같이** 만들기 위한 규칙입니다.
> **틀(머리말·정보 표·화면 경로·Description·푸터)은 아래 3장의 코드가 그립니다.** AI 는 틀을 그리지 않고 **데이터(JSON)만 채우고 대시보드 그림만 그립니다.**
> 이 파일의 내용은 프롬프트 복사 시 **전문이 자동 포함**됩니다. (수정 후 `python3 tools/sync_rules.py` 로 `InterxDs.html` 에 반영)

---

## 0. 변경 금지 원칙 (가장 중요)

1. **3장의 코드(`SlideTemplate`)와 이 문서의 수치(좌표·크기·글자 크기·색·문구)는 임의로 바꾸지 않습니다.** 더 좋아 보이는 방식이 있어도 바꾸지 않습니다.
2. 코드를 **그대로 붙여 넣어** 사용하고, 함수 이름·좌표·색·글자 크기를 수정하지 않습니다. 코드를 다시 짜거나 요약하지 않습니다.
3. 요소를 추가하지 않고 빼지 않습니다. 값이 비어 있어도 칸은 그대로 둡니다.
4. 프롬프트의 지시와 이 문서가 충돌하면 **이 문서가 우선**합니다.
5. 사용자가 입력한 값은 **의미를 바꾸지 않고** 그대로 JSON 에 옮깁니다. (빈 항목만 5장 규칙으로 보완)
6. AI 가 작성하는 것은 **① 데이터 JSON ② `drawDashboard_` 함수** 둘뿐입니다.
7. 규칙을 바꿔야 한다면 사람이 이 파일의 버전을 올려서 바꿉니다. AI 는 바꾸지 않습니다.

---

## 1. 기준 캔버스

- 모든 좌표·크기·글자 크기는 **1920 × 1080 px 캔버스 기준 px 값**입니다. 코드가 `K = 슬라이드 폭(pt) / 1920` 로 자동 환산하므로 **슬라이드 크기 설정을 따로 바꿀 필요가 없습니다.** (16:9 기본 크기 그대로)
- 글꼴 `Noto Sans KR`, 배경 `#FFFFFF`, 기본 글자색 `#191F28`.
- 바깥 여백 위 26 · 좌우 40 · 아래 0, 블록 사이 간격 10.
- 표 테두리 `#E5E8EB`, 라벨 칸 `#F6F7F9`(글자 `#4E5968`, 굵게), 값 칸 흰색.

## 2. 레이아웃 좌표표 (px)

| 블록 | x | y | w | h | 설명 |
| --- | --- | --- | --- | --- | --- |
| 머리말 전체 | 40 | 26 | 1840 | 136 | 왼쪽에 4px 주황 `#F26A21` 띠 |
| ├ 로고 칸 | 40 | 26 | 260 | 136 | IX 마크 34×34(`#1B2230`, 흰 "IX" 15 굵게) + "INTERX" 20 굵게 |
| ├ 중앙 표 | 300 | 26 | 1200 | 136 | 3행(각 45.33), 라벨 130 / 값 1070 |
| └ 오른쪽 표 | 1500 | 26 | 380 | 136 | 4행(각 34), 라벨 110 / 값 270 |
| 페이지 정보 표 | 40 | 172 | 1840 | 96 | 3행(각 32), 열 폭 130·970·110·260·110·260 |
| 화면 경로 행 | 40 | 278 | 1840 | 40 | 라벨 130 / 경로 값 1230 / Description 제목 480 |
| 본문 왼쪽(대시보드 틀) | 54 | 332 | 1332 | 678 | 안쪽 여백 14, 높이 `A−28` |
| 본문 오른쪽(Description) | 1400 | 318 | 480 | 706 | 항목이 위→아래로 쌓임 |
| 푸터 | 40 | 1036 | 1840 | 44 | 위쪽 선 1px |

- 본문 높이 `A` = **706** (y 318 → 1024). 본문 카드 테두리 x 40, y 278, w 1840, h 746.
- 왼쪽 본문과 Description 사이 세로선 x 1400.

### 글자 크기 (px)
| 위치 | 크기 | 굵기 |
| --- | --- | --- |
| 표 라벨 · 값 | 13 | 라벨 굵게 |
| 머리말 중앙 값 | 14 | 굵게 |
| 로고 글자 | 20 | 굵게 |
| Description 제목 칸 | 14 | 굵게 · 글자 `#B9470C` · 배경 `#FFF1E7` |
| 기능명 | 14 | 굵게 |
| 컴포넌트 유형 | 11 | `#8B95A1` |
| 기능 설명 · 소제목 내용 | 12.5 | `#4E5968`, 줄간격 155% |
| 소제목 | 11 | 굵게 · `#8B95A1` |
| 연계 API · 테이블명 | 12 | |
| 푸터 | 12 (INTERX 15 · 번호 15) | |

### Description 항목 구조 (번호 순서대로 쌓음)
- 번호 칸 폭 56: 지름 26 · `#1B2230` · 흰 글자 13 굵게 원, 항목 높이의 세로 가운데.
- 연계 API / 테이블명 2행(각 28, 라벨 90): 값이 없어도 칸은 둡니다.
- 아래에 텍스트 블록: `기능명  컴포넌트유형` → 기능 설명 → (값이 있는 소제목만) `표시 항목 · 조회 조건 · 갱신 방식 · 동작·상호작용 · 예외 처리 · 비고`. **빈 소제목은 만들지 않습니다.**
- 표시 항목은 줄마다 `•` 글머리표.
- 항목 사이는 `#E5E8EB` 1px 선.

---

## 3. SlideTemplate (Google Apps Script) — 그대로 사용

슬라이드 한 장의 틀과 **장 나눔 계산**이 모두 이 코드에 들어 있습니다. 수정하지 말고 그대로 붙여 넣습니다.
`drawDashboard_(sl, f, sc, pg)` 는 AI 가 따로 작성하며, 없으면 빈 틀만 남습니다.

```javascript
/* ===== SlideTemplate v2.0 · 수정 금지 ===== */
var K = 1, INSX = 0, INSY = 0;
var FONT = 'Noto Sans KR', BODY_H = 706;
var CL = {ink:'#191F28', sub:'#4E5968', mute:'#8B95A1', line:'#E5E8EB', label:'#F6F7F9', orange:'#F26A21',
          navy:'#1B2230', blue:'#1747E5', descBg:'#FFF1E7', descInk:'#B9470C', white:'#FFFFFF', canvas:'#F2F4F6'};
var SECS = [['displayItems','표시 항목'],['filters','조회 조건'],['refresh','갱신 방식'],
            ['interaction','동작 · 상호작용'],['exception','예외 처리'],['note','비고']];

function rect_(sl, x, y, w, h, fill, line, shape) {
  var s = sl.insertShape(shape || SlidesApp.ShapeType.RECTANGLE, x*K, y*K, w*K, h*K);
  if (fill) s.getFill().setSolidFill(fill); else s.getFill().setTransparent();
  if (line) { s.getBorder().setWeight(0.5); s.getBorder().getLineFill().setSolidFill(line); }
  else s.getBorder().setTransparent();
  return s;
}
function text_(sl, x, y, w, h, str, o) {
  if (str === '' || str == null) return null;
  var t = sl.insertTextBox(String(str), (x-INSX)*K, (y-INSY)*K, (w+2*INSX)*K, (h+2*INSY)*K);
  var tr = t.getText();
  tr.getTextStyle().setFontFamily(FONT).setFontSize(o.size*K).setBold(!!o.bold).setForegroundColor(o.color || CL.ink);
  tr.getParagraphStyle().setParagraphAlignment(o.align === 'left' ? SlidesApp.ParagraphAlignment.START
    : o.align === 'right' ? SlidesApp.ParagraphAlignment.END : SlidesApp.ParagraphAlignment.CENTER);
  t.setContentAlignment(o.valign === 'top' ? SlidesApp.ContentAlignment.TOP : SlidesApp.ContentAlignment.MIDDLE);
  return t;
}
function cell_(sl, x, y, w, h, str, o) {
  o = o || {};
  rect_(sl, x, y, w, h, o.fill || CL.white, CL.line);
  text_(sl, x, y, w, h, str, {size:o.size||13, bold:o.bold, color:o.color, align:o.align, valign:o.valign});
}
function lab_(sl, x, y, w, h, str, size) { cell_(sl, x, y, w, h, str, {fill:CL.label, bold:true, color:CL.sub, size:size||13}); }

/* 글자 폭 추정(장 나눔 계산용): 한글·전각 1.0em, 영문·숫자 0.55em */
function lines_(str, size, width) {
  var n = 0;
  String(str || '').split('\n').forEach(function (p) {
    var w = 0; for (var i = 0; i < p.length; i++) w += p.charCodeAt(i) > 255 ? 1 : 0.55;
    n += Math.max(1, Math.ceil(w * size * 1.04 / width));
  });
  return n;
}
function secs_(it) {
  var out = [];
  SECS.forEach(function (s) {
    var v = String(it[s[0]] || '').trim(); if (!v) return;
    if (s[0] === 'displayItems') v = v.split('\n').filter(function (l) { return l.trim(); }).map(function (l) { return '• ' + l.trim(); }).join('\n');
    out.push([s[1], v]);
  });
  return out;
}
function itemH_(it) {
  var h = 56 + 10 + 22 + 12;                       // API 2행 + 위 여백 + 기능명 + 아래 여백
  h += lines_(it.description, 12.5, 400) * 19.4;
  secs_(it).forEach(function (s) { h += 17 + lines_(s[1], 12.5, 400) * 19.4 + 4; });
  return Math.ceil(h);
}
function paginate_(data) {
  var out = [], n = 0;
  (data.screens || []).forEach(function (sc) {
    var groups = [[]], used = 0;
    (sc.items || []).forEach(function (it) {
      var h = itemH_(it);
      if (groups[groups.length-1].length && used + h > BODY_H) { groups.push([]); used = 0; }
      groups[groups.length-1].push(it); used += h;
    });
    groups.forEach(function (g, i) { out.push({sc:sc, items:g, part:i+1, parts:groups.length, no:++n}); });
  });
  return out;
}

function drawPage_(sl, data, pg) {
  var sc = pg.sc, x, y;
  // ① 머리말
  rect_(sl, 40, 26, 1840, 136, CL.white, CL.line, SlidesApp.ShapeType.ROUND_RECTANGLE);
  rect_(sl, 40, 26, 4, 136, CL.orange, null);
  rect_(sl, 121, 77, 34, 34, CL.navy, null, SlidesApp.ShapeType.ROUND_RECTANGLE);
  text_(sl, 121, 77, 34, 34, 'IX', {size:15, bold:true, color:CL.white});
  text_(sl, 163, 77, 110, 34, 'INTERX', {size:20, bold:true, align:'left'});
  var mid = [['단 계','IX.4 시스템 분석 및 설계'],['세부활동','화면 설계 (요구사항 정의)'],['문 서 명',(data.docName||'')+' 화면설계']];
  mid.forEach(function (r, i) {
    y = 26 + i*136/3; lab_(sl, 300, y, 130, 136/3, r[0]);
    cell_(sl, 430, y, 1070, 136/3, r[1], {size:14, bold:true, color: i===2 ? CL.blue : CL.ink});
  });
  var rt = [['문서번호', data.docNo||''],['작성일자', data.createdAt||''],['버 전', data.version||''],['페 이 지', String(pg.no)]];
  rt.forEach(function (r, i) { y = 26 + i*34; lab_(sl, 1500, y, 110, 34, r[0]); cell_(sl, 1610, y, 270, 34, r[1], {align:'left'}); });
  // ② 페이지 정보 표
  var nm = sc.name + (pg.parts > 1 ? '  (' + pg.part + '/' + pg.parts + ')' : '');
  var info = [[['페이지 명',nm],['작성자',data.author||''],['작성일',data.createdAt||'']],
              [['목적',sc.purpose||''],['상위메뉴',sc.menuTop||''],['사용자',sc.users||'']],
              [['내용',sc.notes||''],['하위메뉴',sc.menuSub||''],['Serial No',sc.serial||'']]];
  var cx = [40, 170, 1140, 1250, 1510, 1620], cw = [130, 970, 110, 260, 110, 260];
  info.forEach(function (row, i) {
    y = 172 + i*32;
    row.forEach(function (c, j) {
      lab_(sl, cx[j*2], y, cw[j*2], 32, c[0]); cell_(sl, cx[j*2+1], y, cw[j*2+1], 32, c[1]);
    });
  });
  // ③ 본문 카드
  rect_(sl, 40, 278, 1840, 746, CL.white, CL.line, SlidesApp.ShapeType.ROUND_RECTANGLE);
  lab_(sl, 40, 278, 130, 40, '화면 경로'); cell_(sl, 170, 278, 1230, 40, sc.path||'');
  cell_(sl, 1400, 278, 480, 40, 'Description', {fill:CL.descBg, bold:true, color:CL.descInk, size:14});
  rect_(sl, 1400, 318, 0.5, 706, CL.line, null);
  var fr = rect_(sl, 54, 332, 1332, 678, CL.canvas, CL.line, SlidesApp.ShapeType.ROUND_RECTANGLE);
  fr.setTitle('DASHBOARD_FRAME');
  if (typeof drawDashboard_ === 'function') drawDashboard_(sl, {x:54, y:332, w:1332, h:678, K:K}, sc, pg);
  // Description 항목
  var top = 318;
  pg.items.forEach(function (it, i) {
    var h = itemH_(it);
    if (i > 0) rect_(sl, 1400, top, 480, 0.5, CL.line, null);
    rect_(sl, 1415, top + (h-26)/2, 26, 26, CL.navy, null, SlidesApp.ShapeType.ELLIPSE);
    text_(sl, 1415, top + (h-26)/2, 26, 26, String(it.no), {size:13, bold:true, color:CL.white});
    lab_(sl, 1456, top, 90, 28, '연계 API', 12);   cell_(sl, 1546, top, 334, 28, it.api||'', {size:12, align:'left'});
    lab_(sl, 1456, top+28, 90, 28, '테이블명', 12); cell_(sl, 1546, top+28, 334, 28, it.table||'', {size:12, align:'left'});
    // 텍스트 블록 (한 상자 안에서 구간별 서식)
    var segs = [{t:(it.name||'') + '  ', s:14, b:true, c:CL.ink}, {t:(it.type||'') + '\n', s:11, b:false, c:CL.mute},
                {t:(it.description||'') + '\n', s:12.5, b:false, c:CL.sub}];
    secs_(it).forEach(function (s) { segs.push({t:s[0] + '\n', s:11, b:true, c:CL.mute}); segs.push({t:s[1] + '\n', s:12.5, b:false, c:CL.sub}); });
    var full = segs.map(function (s) { return s.t; }).join('').replace(/\n$/, '');
    var tb = text_(sl, 1468, top + 66, 400, h - 78, full, {size:12.5, color:CL.sub, align:'left', valign:'top'});
    if (tb) {
      var tr = tb.getText(), pos = 0;
      tr.getParagraphStyle().setLineSpacing(155);
      segs.forEach(function (s) {
        var end = Math.min(pos + s.t.length, full.length);
        if (end > pos) tr.getRange(pos, end).getTextStyle().setFontSize(s.s*K).setBold(s.b).setForegroundColor(s.c);
        pos += s.t.length;
      });
    }
    top += h;
  });
  // ④ 푸터
  rect_(sl, 40, 1036, 1840, 0.5, CL.line, null);
  text_(sl, 40, 1036, 90, 44, 'INTERX', {size:15, bold:true, align:'left'});
  text_(sl, 124, 1036, 160, 44, 'Standard Form', {size:12, color:CL.mute, align:'left'});
  text_(sl, 860, 1036, 200, 44, String(pg.no), {size:15, bold:true, color:CL.sub});
  text_(sl, 1280, 1036, 600, 44, 'IX-SF-04(R0)  Copyright © INTERX. All rights reserved.', {size:12, color:CL.mute, align:'right'});
}

function buildDeck(data) {
  var pres = SlidesApp.create((data.docName || '화면설계') + ' 요구사항정의서');
  K = pres.getPageWidth() / 1920; INSX = 7.2 / K; INSY = 3.6 / K;
  var first = pres.getSlides()[0];
  paginate_(data).forEach(function (pg) {
    drawPage_(pres.appendSlide(SlidesApp.PredefinedLayout.BLANK), data, pg);
  });
  first.remove();
  Logger.log(pres.getUrl());
  return pres.getUrl();
}
/* ===== /SlideTemplate ===== */
```

### 데이터 JSON 형식 (`buildDeck(data)` 에 전달)

```javascript
var data = {
  docName: '서비스명',            // 문서명 = "<서비스명> 화면설계"
  docNo: '', createdAt: 'YYYY-MM-DD', version: 'v1.0',
  author: '이름 (역할)',
  screens: [{
    name: '화면 이름', purpose: '', users: '', notes: '',
    menuTop: '', menuSub: '', path: '', serial: 'SCR-001',
    items: [{
      no: 1, type: '컴포넌트 유형',
      name: '기능명', description: '기능 설명',
      api: '', table: '',
      displayItems: '줄바꿈으로 구분', filters: '', refresh: '', interaction: '', exception: '', note: ''
    }]
  }]
};
buildDeck(data);
```

- `items` 는 **번호 순서**이며 번호는 대시보드의 번호 배지와 일치해야 합니다.
- 장 나눔은 코드(`paginate_`)가 합니다. AI 는 장을 나누지 않습니다.

---

## 4. 대시보드 영역 (AI 가 그리는 유일한 부분)

대시보드 틀은 코드가 `DASHBOARD_FRAME`(x54 y332 w1332 h678) 으로 그립니다. AI 는 **`drawDashboard_(sl, f, sc, pg)` 함수만** 작성합니다.

- `f` = 틀의 좌표(px, 1920 기준)와 `K`. 그릴 때는 SlideTemplate 의 `rect_`, `text_`, `cell_` 을 **그대로 재사용**하고, **틀 밖으로 나가지 않습니다.**
- **모든 장에 같은 대시보드를 그립니다.** 정의서가 `(2/3)` 으로 이어져도 왼쪽 화면은 빠지지 않습니다.
- 한 화면 전체를 보여 주고, 길면 **비율을 줄여서** 틀 안에 통째로 맞춥니다. 자르거나 나누지 않습니다.
- 각 컴포넌트 왼쪽 위에 **번호 배지**(지름 18, 초록 `#0FBF8A`, 흰 글자 굵게)를 붙이고 번호는 Description 번호와 **일치**시킵니다.
- 내용은 **사용자가 쓴 기능 정의와 데이터를 판단해서** 채웁니다.
  - 기능명, 기능 설명, 표시 항목, 조회 조건에서 지표 이름·컬럼·단위·필터 이름을 뽑아 제목·라벨·축·범례·표 머리글에 그대로 씁니다.
  - 참고 자료의 지표명·설비명·라인명·수치를 우선 쓰고, 없는 값만 현실적인 샘플 값으로 채우며 화면에 `샘플 데이터` 를 표시합니다.
  - 컴포넌트 유형(KPI 타일, 라인 차트, 표 등)은 바꾸지 않고 **내용만** 반영합니다.
- 제품 화면 셸: 배경 `#F4F5F7`, 왼쪽 사이드바(폭 196, 남색 `#0F1B3D`), 상단 바(높이 44, 흰색). 시간 타임라인·환경 수치·왼쪽 패널(달력/요약 수치)은 **선택한 화면에서만** 그리고, 선택하지 않은 영역은 생략해 본문을 넓힙니다. 관리/분석 화면은 공통 영역 없이 넓은 본문을 씁니다.
- 컴포넌트는 **번호 순서대로 위→아래, 왼→오** 배치합니다. 유형별로 재정렬·묶지 않습니다.
- 색: 강조·번호 배지·차트 기본 계열 초록 `#0FBF8A`, 계열 순서 `#0FBF8A #4C6EF5 #F59F00 #E8508C #845EF7 #22B8CF`, 상태 OK `#3366FF` · NG `#F04452` · 경고 `#F5A100` · 정지 `#8B95A1`. 브랜드 주황은 OK 판정 색으로 쓰지 않고 상태는 색 + 텍스트로 표시합니다.

---

## 5. 빈 항목 처리

- **기능명 · 기능 설명이 비어 있으면**: 고객 정보, 화면 목적, 컴포넌트 유형, 다른 입력값, 참고 자료를 바탕으로 판단해 작성하고 끝에 `(추정)` 을 붙입니다.
- **연계 API · 테이블명 · 그 밖의 추가 항목이 비어 있으면**: 지어내지 않고 `''` 로 둡니다. (칸은 유지)
- 목적 · 사용자 · 내용이 비어 있어도 같습니다.

---

## 6. 완료 전 점검

- [ ] SlideTemplate 코드를 한 글자도 바꾸지 않고 그대로 썼는가
- [ ] 데이터 JSON 이 입력값을 요약·변경 없이 담았고, 번호 순서인가
- [ ] 모든 장에 대시보드가 그려졌고 번호 배지가 Description 번호와 일치하는가
- [ ] 대시보드가 틀(x54 y332 w1332 h678) 밖으로 나가지 않았는가
- [ ] 빈 소제목이 만들어지지 않았는가 (코드가 처리)
- [ ] 마지막에 화면별 슬라이드 장 수를 한 줄로 요약했는가
