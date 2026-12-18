# SlideDesignRules — 화면 설계 요구사항정의서 슬라이드 규칙

> 버전 **v2.0** · 대상: INTERX 화면 설계 요구사항정의서 (IX.4 시스템 분석 및 설계) · 산출물: **PPTX → Google 슬라이드**
>
> 이 문서는 `InterxDs.html` 의 "슬라이드로 보기" 미리보기와 **같은 틀**을 **매번 똑같이** 만들기 위한 규칙입니다.
> **제작 흐름: 좌표 값대로 PPTX 파일 생성 → Google 드라이브에 업로드해 Google 슬라이드로 변환.** Google Apps Script 나 Slides API 로 직접 만들지 않습니다.
> **틀(머리말·정보 표·화면 경로·Description·푸터)은 아래 3장의 Python 코드가 그립니다.** AI 는 틀을 그리지 않고 **데이터만 채우고 대시보드 그림만 그립니다.**
> 이 파일의 내용은 프롬프트 복사 시 **전문이 자동 포함**됩니다. (수정 후 `python3 tools/sync_rules.py` 로 `InterxDs.html` 에 반영)

---

## 0. 변경 금지 원칙 (가장 중요)

1. **3장의 코드(`SlideTemplate`)와 이 문서의 수치(좌표·크기·글자 크기·색·문구)는 임의로 바꾸지 않습니다.** 더 좋아 보이는 방식이 있어도 바꾸지 않습니다.
2. 코드를 **그대로 붙여 넣어** 사용하고, 함수 이름·좌표·색·글자 크기를 수정하지 않습니다. 코드를 다시 짜거나 요약하지 않습니다.
3. 요소를 추가하지 않고 빼지 않습니다. 값이 비어 있어도 칸은 그대로 둡니다.
4. 프롬프트의 지시와 이 문서가 충돌하면 **이 문서가 우선**합니다.
5. 사용자가 입력한 값은 **의미를 바꾸지 않고** 그대로 JSON 에 옮깁니다. (빈 항목만 5장 규칙으로 보완)
6. 최종 결과물은 **슬라이드(PPTX → Google 슬라이드) 하나**입니다. 코드·스크립트(.gs, Apps Script 포함)를 결과물로 내놓지 않습니다. AI 가 작성하는 것은 **① 데이터(`data`) ② `draw_dashboard` 함수** 둘뿐입니다.
7. **Google Apps Script(SlidesApp), Slides API 등으로 슬라이드를 직접 만들지 않으며 .gs 코드를 주지 않습니다.** 반드시 PPTX 를 만들고, 마지막에 사용자가 Google 드라이브에 올려 Google 슬라이드로 여는 방법을 안내합니다.
8. 규칙을 바꿔야 한다면 사람이 이 파일의 버전을 올려서 바꿉니다. AI 는 바꾸지 않습니다.

---

## 1. 기준 캔버스

- 모든 좌표·크기·글자 크기는 **1920 × 1080 px 캔버스 기준 px 값**입니다. 코드가 `1px = 9525 EMU` 로 환산해 슬라이드 크기를 **20in × 11.25in (16:9, 1920×1080 px 상당)** 으로 만듭니다. 글자 크기는 `px × 0.75 = pt` 입니다.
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
| 데이터 참조 | 12 | |
| 푸터 | 12 (INTERX 15 · 번호 15) | |

### Description 항목 구조 (번호 순서대로 쌓음)
- 번호 칸 폭 56: 지름 26 · `#1B2230` · 흰 글자 13 굵게 원, 항목 높이의 세로 가운데.
- **데이터 참조** 1행(높이 28, 라벨 90): 어떤 데이터를 쓰는지 말로 적는 칸. 값이 없어도 칸은 둡니다.
- 아래에 텍스트 블록: `기능명  컴포넌트유형` → 기능 설명 → `표시 항목 · 조회 조건 · 갱신 방식 · 동작·상호작용 · 예외 처리 · 비고` 소제목 6개. **값이 비어 있어도 소제목은 항상 만들고 값 자리는 비워 둡니다.** (기능 설명도 비어 있으면 자리만 둡니다)
- 표시 항목은 줄마다 `•` 글머리표.
- 항목 사이는 `#E5E8EB` 1px 선.

---

## 3. SlideTemplate (Python · python-pptx) — 그대로 사용

슬라이드 한 장의 틀과 **장 나눔 계산**이 모두 이 코드에 들어 있습니다. 수정하지 말고 그대로 붙여 넣습니다.
`pip install python-pptx` 가 필요합니다. `draw_dashboard(sl, f, sc, pg)` 는 AI 가 따로 작성하며(같은 파일에서 `build_deck` 호출 전에 정의), 없으면 빈 틀만 남습니다.

```python
# ===== SlideTemplate v3.0 · 수정 금지 =====
import math, json
from pptx import Presentation
from pptx.util import Emu, Pt
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR

PX = 9525                      # 1px(1920×1080 캔버스) = 9525 EMU → 슬라이드 20in × 11.25in (16:9)
FONT, BODY_H = 'Noto Sans KR', 706
CL = dict(ink='191F28', sub='4E5968', mute='8B95A1', line='E5E8EB', label='F6F7F9', orange='F26A21',
          navy='1B2230', blue='1747E5', descBg='FFF1E7', descInk='B9470C', white='FFFFFF', canvas='F2F4F6')
SECS = [('displayItems', '표시 항목'), ('filters', '조회 조건'), ('refresh', '갱신 방식'),
        ('interaction', '동작 · 상호작용'), ('exception', '예외 처리'), ('note', '비고')]

def rgb(h): return RGBColor.from_string(h)

def rect_(sl, x, y, w, h, fill=None, line=None, shape=MSO_SHAPE.RECTANGLE):
    s = sl.shapes.add_shape(shape, Emu(round(x*PX)), Emu(round(y*PX)), Emu(round(w*PX)), Emu(round(h*PX)))
    s.shadow.inherit = False
    if shape == MSO_SHAPE.ROUNDED_RECTANGLE: s.adjustments[0] = min(0.5, 12 / min(w, h))
    if fill: s.fill.solid(); s.fill.fore_color.rgb = rgb(fill)
    else: s.fill.background()
    if line: s.line.color.rgb = rgb(line); s.line.width = Pt(0.75)
    else: s.line.fill.background()
    return s

def text_(sl, x, y, w, h, runs, size=13, bold=False, color=None, align='c', valign='m', spacing=None):
    """runs: 문자열 또는 [(글자, 크기px, 굵게, 색)] 목록. 글자 안의 \\n 은 줄바꿈."""
    if runs == '' or runs is None: return None
    if isinstance(runs, str): runs = [(runs, size, bold, color or CL['ink'])]
    tb = sl.shapes.add_textbox(Emu(round(x*PX)), Emu(round(y*PX)), Emu(round(w*PX)), Emu(round(h*PX)))
    tf = tb.text_frame; tf.word_wrap = True
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    tf.vertical_anchor = {'t': MSO_ANCHOR.TOP, 'm': MSO_ANCHOR.MIDDLE}[valign]
    p = tf.paragraphs[0]
    p.alignment = {'l': PP_ALIGN.LEFT, 'r': PP_ALIGN.RIGHT, 'c': PP_ALIGN.CENTER}[align]
    if spacing: p.line_spacing = spacing
    paras = [[p, size]]
    for t, sz, b, c in runs:
        parts = str(t).split('\n')
        for i, part in enumerate(parts):
            if i > 0:
                p = tf.add_paragraph(); p.alignment = tf.paragraphs[0].alignment
                if spacing: p.line_spacing = spacing
                paras.append([p, sz])
            if part == '': paras[-1][1] = sz; continue
            r = p.add_run(); r.text = part
            r.font.name = FONT; r.font.size = Pt(sz*0.75); r.font.bold = bool(b); r.font.color.rgb = rgb(c)
    for q, sz in paras:                    # 빈 줄은 글자 크기를 지정해 자리(줄 높이)만 잡는다
        if not q.runs: q._p.get_or_add_endParaRPr().set('sz', str(int(sz*0.75*100)))
    return tb

def cell_(sl, x, y, w, h, s, fill=None, size=13, bold=False, color=None, align='c'):
    rect_(sl, x, y, w, h, fill or CL['white'], CL['line'])
    text_(sl, x + (10 if align == 'l' else 0), y, w - (20 if align == 'l' else 0), h, s, size, bold, color, align)

def lab_(sl, x, y, w, h, s, size=13):
    cell_(sl, x, y, w, h, s, CL['label'], size, True, CL['sub'])

def lines_(s, size, width):          # 장 나눔 계산용 글자 폭 추정: 한글·전각 1.0em, 영문·숫자 0.55em
    n = 0
    for p in str(s or '').split('\n'):
        w = sum(1 if ord(ch) > 255 else 0.55 for ch in p)
        n += max(1, math.ceil(w * size * 1.04 / width))
    return n

def secs_(it):
    out = []
    for k, title in SECS:
        v = str(it.get(k) or '').strip()
        if k == 'displayItems' and v: v = '\n'.join('• ' + l.strip() for l in v.split('\n') if l.strip())
        out.append((title, v))
    return out

def item_h_(it):
    h = 28 + 10 + 22 + 12
    h += lines_(it.get('description'), 12.5, 400) * 19.4
    for _, v in secs_(it): h += 17 + lines_(v, 12.5, 400) * 19.4 + 4
    return math.ceil(h)

def paginate_(data):
    out, n = [], 0
    for sc in data.get('screens', []):
        groups, used = [[]], 0
        for it in sc.get('items', []):
            h = item_h_(it)
            if groups[-1] and used + h > BODY_H: groups.append([]); used = 0
            groups[-1].append(it); used += h
        for i, g in enumerate(groups):
            n += 1; out.append(dict(sc=sc, items=g, part=i+1, parts=len(groups), no=n))
    return out

def draw_page_(sl, data, pg):
    sc = pg['sc']; RR = MSO_SHAPE.ROUNDED_RECTANGLE
    # ① 머리말
    rect_(sl, 40, 26, 1840, 136, CL['white'], CL['line'], RR)
    rect_(sl, 40, 26, 4, 136, CL['orange'])
    rect_(sl, 121, 77, 34, 34, CL['navy'], None, RR)
    text_(sl, 121, 77, 34, 34, 'IX', 15, True, CL['white'])
    text_(sl, 163, 77, 110, 34, 'INTERX', 20, True, None, 'l')
    mid = [('단 계', 'IX.4 시스템 분석 및 설계'), ('세부활동', '화면 설계 (요구사항 정의)'), ('문 서 명', (data.get('docName') or '') + ' 화면설계')]
    for i, (a, b) in enumerate(mid):
        y = 26 + i*136/3
        lab_(sl, 300, y, 130, 136/3, a); cell_(sl, 430, y, 1070, 136/3, b, None, 14, True, CL['blue'] if i == 2 else CL['ink'])
    rt = [('문서번호', data.get('docNo', '')), ('작성일자', data.get('createdAt', '')), ('버 전', data.get('version', '')), ('페 이 지', str(pg['no']))]
    for i, (a, b) in enumerate(rt):
        y = 26 + i*34; lab_(sl, 1500, y, 110, 34, a); cell_(sl, 1610, y, 270, 34, b, align='l')
    # ② 페이지 정보 표
    nm = sc['name'] + ('  (%d/%d)' % (pg['part'], pg['parts']) if pg['parts'] > 1 else '')
    info = [[('페이지 명', nm), ('작성자', data.get('author', '')), ('작성일', data.get('createdAt', ''))],
            [('목적', sc.get('purpose', '')), ('상위메뉴', sc.get('menuTop', '')), ('사용자', sc.get('users', ''))],
            [('내용', sc.get('notes', '')), ('하위메뉴', sc.get('menuSub', '')), ('Serial No', sc.get('serial', ''))]]
    cx, cw = [40, 170, 1140, 1250, 1510, 1620], [130, 970, 110, 260, 110, 260]
    for i, row in enumerate(info):
        y = 172 + i*32
        for j, (a, b) in enumerate(row):
            lab_(sl, cx[j*2], y, cw[j*2], 32, a); cell_(sl, cx[j*2+1], y, cw[j*2+1], 32, b)
    # ③ 본문 카드
    rect_(sl, 40, 278, 1840, 746, CL['white'], CL['line'], RR)
    lab_(sl, 40, 278, 130, 40, '화면 경로'); cell_(sl, 170, 278, 1230, 40, sc.get('path', ''))
    cell_(sl, 1400, 278, 480, 40, 'Description', CL['descBg'], 14, True, CL['descInk'])
    rect_(sl, 1400, 318, 0.75, 706, CL['line'])
    fr = rect_(sl, 54, 332, 1332, 678, CL['canvas'], CL['line'], RR); fr.name = 'DASHBOARD_FRAME'
    if 'draw_dashboard' in globals():
        globals()['draw_dashboard'](sl, dict(x=54, y=332, w=1332, h=678), sc, pg)
    top = 318
    for i, it in enumerate(pg['items']):
        h = item_h_(it)
        if i > 0: rect_(sl, 1400, top, 480, 0.75, CL['line'])
        rect_(sl, 1415, top + (h-26)/2, 26, 26, CL['navy'], None, MSO_SHAPE.OVAL)
        text_(sl, 1415, top + (h-26)/2, 26, 26, str(it.get('no', '')), 13, True, CL['white'])
        lab_(sl, 1456, top, 90, 28, '데이터 참조', 12); cell_(sl, 1546, top, 334, 28, it.get('dataRef', ''), None, 12, False, None, 'l')
        runs = [((it.get('name') or '') + '  ', 14, True, CL['ink']), ((it.get('type') or '') + '\n', 11, False, CL['mute']),
                ((it.get('description') or '') + '\n', 12.5, False, CL['sub'])]
        for title, v in secs_(it):
            runs += [(title + '\n', 11, True, CL['mute']), (v + '\n', 12.5, False, CL['sub'])]
        runs[-1] = (runs[-1][0].rstrip('\n'), *runs[-1][1:])
        text_(sl, 1468, top + 38, 400, h - 50, runs, align='l', valign='t', spacing=1.55)
        top += h
    # ④ 푸터
    rect_(sl, 40, 1036, 1840, 0.75, CL['line'])
    text_(sl, 40, 1036, 90, 44, 'INTERX', 15, True, None, 'l')
    text_(sl, 124, 1036, 160, 44, 'Standard Form', 12, False, CL['mute'], 'l')
    text_(sl, 860, 1036, 200, 44, str(pg['no']), 15, True, CL['sub'])
    text_(sl, 1280, 1036, 600, 44, 'IX-SF-04(R0)  Copyright © INTERX. All rights reserved.', 12, False, CL['mute'], 'r')

def build_deck(data, path='요구사항정의서.pptx'):
    prs = Presentation(); prs.slide_width = Emu(1920*PX); prs.slide_height = Emu(1080*PX)
    blank = prs.slide_layouts[6]
    for pg in paginate_(data):
        draw_page_(prs.slides.add_slide(blank), data, pg)
    prs.save(path); return path
# ===== /SlideTemplate =====
```

### 데이터 형식 (`build_deck(data)` 에 전달)

```python
data = dict(
  docName='서비스명',                 # 문서명 = "<서비스명> 화면설계"
  docNo='', createdAt='YYYY-MM-DD', version='v1.0',
  author='이름 (역할)',
  screens=[dict(
    name='화면 이름', purpose='', users='', notes='',
    menuTop='', menuSub='', path='', serial='SCR-001',
    items=[dict(
      no=1, type='컴포넌트 유형',
      name='기능명', description='기능 설명',
      dataRef='',                 # 데이터 참조: 어떤 데이터를 쓰는지 말로 (API·테이블명 아님)
      displayItems='줄바꿈으로 구분', filters='', refresh='', interaction='', exception='', note=''
    )]
  )]
)
build_deck(data, '요구사항정의서.pptx')   # 같은 폴더에 .pptx 생성
```

- `items` 는 **번호 순서**이며 번호는 대시보드의 번호 배지와 일치해야 합니다.
- 장 나눔은 코드(`paginate_`)가 합니다. AI 는 장을 나누지 않습니다.

---

## 4. 대시보드 영역 (AI 가 그리는 유일한 부분)

대시보드 틀은 코드가 `DASHBOARD_FRAME`(x54 y332 w1332 h678) 으로 그립니다. AI 는 **`draw_dashboard(sl, f, sc, pg)` 함수만** 작성합니다.

- `f` = 틀의 좌표(`x, y, w, h`, px 1920 기준). 그릴 때는 SlideTemplate 의 `rect_`, `text_`, `cell_` 을 **그대로 재사용**하고, **틀 밖으로 나가지 않습니다.**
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
- **데이터 참조 · 그 밖의 추가 항목이 비어 있으면**: 지어내지 않고 빈 문자열로 둡니다. (칸과 소제목은 그대로 둡니다)
- 목적 · 사용자 · 내용이 비어 있어도 같습니다.

---

## 6. 완료 전 점검

- [ ] SlideTemplate 코드를 한 글자도 바꾸지 않고 그대로 썼는가
- [ ] Apps Script / Slides API 가 아니라 **PPTX 를 만들었는가** (.pptx 파일 제공)
- [ ] 데이터가 입력값을 요약·변경 없이 담았고, 번호 순서인가
- [ ] 모든 장에 대시보드가 그려졌고 번호 배지가 Description 번호와 일치하는가
- [ ] 대시보드가 틀(x54 y332 w1332 h678) 밖으로 나가지 않았는가
- [ ] 값이 비어 있어도 소제목 6개와 데이터 참조 칸이 자리 잡혀 있는가 (코드가 처리)
- [ ] 마지막에 화면별 슬라이드 장 수와 **Google 슬라이드로 여는 방법**(드라이브 업로드 → 우클릭 → 연결 앱 → Google 슬라이드)을 안내했는가
