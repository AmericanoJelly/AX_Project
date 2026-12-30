# AX PROJECT

AX PROJECT 착수 현황 웹앱입니다. Google Apps Script 웹앱으로 동작하며, Google 스프레드시트의 회사별 시트를 읽어 검색 · 상세 화면(기본 정보, 담당자, KPI, 마일스톤, LOG)을 보여 줍니다. `main`에 푸시하면 GitHub Actions가 Apps Script로 자동 배포합니다.

## 프로젝트 구조

```
AX_Project/
├── Code.gs                        # 서버 코드 (웹앱 진입점 · 시트 파싱 · 검색 · 메뉴)
├── Index.html                     # 메인 화면 (왼쪽 네비게이션 + 검색 + 회사 상세 + 페이지 프레임)
├── ManufacturingProcess.html      # 제조 프로세스 · 솔루션 적용 가이드 (page=manufacturing-process)
├── InterxDs.html                  # INTERX 화면설계 요구사항정의서 (page=interx-ds)
├── AX_Project_team_howwork.html   # AX Project 교육 영상 (page=team-howwork)
├── AiDataset.html                 # AI 학습 데이터 셋 구축 가이드 (page=ai-dataset)
├── ManualGuide.html               # Manual & Guide 카드 갤러리 (page=manual-guide, '매뉴얼' 시트 연동)
├── .claspignore                   # clasp push 대상 (*.gs, *.html, appsscript.json 만)
└── .github/workflows/
    └── deploy-apps-script.yml     # main 푸시 시 clasp로 Apps Script 자동 배포
```

## 주요 파일

### `Code.gs`
- **설정**: `SPREADSHEET_ID`, 네비게이션 시트(`네비게이션`), 검색 제외 시트 등
- **웹앱 진입점**: `doGet(e)` — 기본은 `Index`를 보여 주고, `?page=키&full=1` 이면 해당 페이지만 전체 화면으로 표시
- **페이지 등록**: `PAGES` 객체에 `키 → HTML 파일 · 제목`을 추가하면 앱 안 페이지가 늘어납니다
- **시트 파싱**: 회사 시트의 `■ 기본 정보`, `■ 담당자`, `■ KPI`, `■ 마일스톤`, `■ LOG` 구역을 제목으로 찾아 읽습니다(행을 추가 · 삭제해도 됨)
- **검색 · 메뉴**: `searchCompanies`, `getProject`, `getMenu`

### Manual & Guide (`매뉴얼` 시트)
`title | url | cardType | cardColor | id | createdAt | updatedAt` 열을 헤더 이름으로 찾습니다. 제목과 링크(Google Drive 외 일반 웹 링크도 가능)만 필수이며 `cardType`(폴더 · 문서 · 데이터베이스 · 대시보드 · 네트워크 · 카메라 · AI 노드 · 3D 큐브 · 서버)과 `cardColor`(Blue · Navy · Cyan · Purple · Teal · Green · Slate)가 비어 있으면 제목 키워드로 자동 결정되고, 앱에서 저장할 때는 자동으로 정해진 값이 시트에 기록됩니다. 시트에서 직접 고치거나 행을 추가해도 다음 조회 때 반영됩니다. 메뉴에 넣으려면 `네비게이션` 시트 URL 칸에 `?page=manual-guide`를 적습니다.

### 제조 프로세스 가이드 · Best Innovation Case
공정 흐름은 수주 → 생산계획 → 자재 → 생산 → 품질검사 → 창고 → 출하이고, 설비는 자재 바로 아래에서 생산계획과 생산을 잇는 병렬 구조입니다(자재·설비 묶음의 가운데가 메인 줄과 같은 높이). 공정 설명은 `ManufacturingProcess.html` 안에 있고, 구축 사례는 시트에서 읽습니다.
- `Best Innovation Case` 시트: caseId · projectName · customer · solutionPoint · DT · Quality · Recipe · Inspection(TRUE/FALSE 또는 Y/N, 최소 1개) · asIs · toBe · data · solution · keyResults · referenceUrl · sortOrder · isPublished. `isPublished`가 Y/TRUE인 사례만 노출됩니다.
- 공정 연결: `Best Innovation Case` 시트의 `공정과정` 열에 연결할 공정을 쉼표로 나열합니다. 예) `설비, 생산, 품질검사`. 공정 이름은 수주 · 생산계획 · 자재 · 설비 · 생산 · 품질검사 · 창고 · 출하 (영문 ORDER · PLAN · MATERIAL · EQUIPMENT · PRODUCTION · QUALITY · WAREHOUSE · SHIPPING 도 인식). 선택적으로 `Case_Process_Map` 시트(`caseId | processId` 한 줄씩)가 있으면 합쳐서 씁니다.
- 서버 함수 `getInnovationCases()` 한 번으로 사례와 공정 연결을 내려보내고, 공정 · 솔루션 필터와 상세 팝업은 화면에서 처리합니다. 시트를 고치면 페이지를 새로고침할 때 반영됩니다.

### 화면 (HTML)
| 파일 | 접근 주소 | 설명 |
| --- | --- | --- |
| `Index.html` | `웹앱주소` | 메인 화면 |
| `ManufacturingProcess.html` | `?page=manufacturing-process` | 제조 프로세스 · 솔루션 가이드 |
| `InterxDs.html` | `?page=interx-ds` | 화면설계서 가이드 |
| `AX_Project_team_howwork.html` | `?page=team-howwork` | 교육 영상 |
| `AiDataset.html` | `?page=ai-dataset` | AI 학습 데이터 셋 구축 (데이터 맵핑 가이던스) |
| `Ontology.html` | `?page=ontology` | 온톨로지 · 지식그래프 샘플 |
| `ManualGuide.html` | `?page=manual-guide` | 매뉴얼 · 가이드 카드 (추가 · 수정 · 삭제, `매뉴얼` 시트에 저장) |

`&full=1`을 붙이면 네비게이션 없이 페이지만 전체 화면으로 열립니다.

## 배포

`main` 브랜치에 푸시하면 `.github/workflows/deploy-apps-script.yml`이 실행됩니다.

1. `clasp push --force`로 코드를 Apps Script에 올립니다.
2. `DEPLOYMENT_ID` 시크릿이 있으면 해당 웹앱 배포를 새 버전으로 갱신합니다. 없으면 코드만 올라가고 테스트 배포(`/dev`)에만 반영됩니다.

필요한 저장소 시크릿 (Settings → Secrets):

| 이름 | 설명 |
| --- | --- |
| `CLASPRC_JSON` | clasp 로그인 자격 증명(`~/.clasprc.json` 내용) |
| `SCRIPT_ID` | Apps Script 프로젝트 ID |
| `DEPLOYMENT_ID` | (선택) 갱신할 웹앱 배포 ID |

`appsscript.json`이 저장소에 없으면 워크플로가 현재 프로젝트의 매니페스트를 받아 사용합니다(웹앱 접근 권한 · 시간대 설정 유지).
