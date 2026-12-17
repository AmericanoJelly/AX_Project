# AX PROJECT

AX PROJECT 착수 현황 웹앱입니다. Google Apps Script 웹앱으로 동작하며, Google 스프레드시트의 회사별 시트를 읽어 검색 · 상세 화면(기본 정보, 담당자, KPI, 마일스톤, LOG)을 보여 줍니다. `main`에 푸시하면 GitHub Actions가 Apps Script로 자동 배포합니다.

## 프로젝트 구조

```
AX_Project/
├── Code.gs                        # 서버 코드 (웹앱 진입점 · 시트 파싱 · 검색 · 메뉴 · 적용 사례)
├── Index.html                     # 메인 화면 (왼쪽 네비게이션 + 검색 + 회사 상세 + 페이지 프레임)
├── ManufacturingProcess.html      # 제조 프로세스 · 솔루션 적용 가이드 (page=manufacturing-process)
├── InterxDs.html                  # INTERX 화면설계서 가이드 제작 (page=interx-ds)
├── AX_Project_team_howwork.html   # AX Project 교육 영상 (page=team-howwork)
├── Architecture.html              # 아키텍처 문서
├── .claspignore                   # clasp push 대상 (*.gs, *.html, appsscript.json 만)
└── .github/workflows/
    └── deploy-apps-script.yml     # main 푸시 시 clasp로 Apps Script 자동 배포
```

## 주요 파일

### `Code.gs`
- **설정**: `SPREADSHEET_ID`, 네비게이션 시트(`네비게이션`), 적용 사례 시트(`공정별적용사례`), 검색 제외 시트 등
- **웹앱 진입점**: `doGet(e)` — 기본은 `Index`를 보여 주고, `?page=키&full=1` 이면 해당 페이지만 전체 화면으로 표시
- **페이지 등록**: `PAGES` 객체에 `키 → HTML 파일 · 제목`을 추가하면 앱 안 페이지가 늘어납니다
- **시트 파싱**: 회사 시트의 `■ 기본 정보`, `■ 담당자`, `■ KPI`, `■ 마일스톤`, `■ LOG` 구역을 제목으로 찾아 읽습니다(행을 추가 · 삭제해도 됨)
- **검색 · 메뉴**: `searchCompanies`, `getProject`, `getMenu`
- **적용 사례**: `getCaseStudies` — 상태가 `완료`이고 `웹 게시`가 `Y`인 행만 제조 프로세스 가이드에 전달

### 화면 (HTML)
| 파일 | 접근 주소 | 설명 |
| --- | --- | --- |
| `Index.html` | `웹앱주소` | 메인 화면 |
| `ManufacturingProcess.html` | `?page=manufacturing-process` | 공정별 솔루션 적용 가이드 (시트 데이터 연동) |
| `InterxDs.html` | `?page=interx-ds` | 화면설계서 가이드 |
| `AX_Project_team_howwork.html` | `?page=team-howwork` | 교육 영상 |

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
