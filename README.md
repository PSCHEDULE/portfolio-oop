# 권성재 포트폴리오

별도 빌드 없이 GitHub Pages에서 제공하는 HTML·CSS·JavaScript 포트폴리오입니다. 최근 소스 업데이트는 2026. 11. 25.입니다.

320·390·768·1440px 화면과 주요 인터랙션을 로컬 브라우저에서 점검했습니다. 아래 내용은 구현된 구조와 유지보수 방법입니다.

## 화면 구성

상단 고정 내비게이션에서 프로젝트, 관심 분야, 학력·기술, 연락처로 이동합니다. 첫 화면은 소개와 RAG 처리 흐름을 보여주는 설명용 인터랙션으로 구성하고, 대표 프로젝트 갤러리에서 네 프로젝트의 역할과 구현 내용을 비교할 수 있게 했습니다. 갤러리의 그림은 CSS·SVG 개념도이며 실제 제품 화면이나 실행 결과로 표시하지 않습니다.

`문서 준비 → 검색 → 응답` 버튼은 단계별 설명과 도식 상태를 바꿉니다. 실제 검색·모델 호출을 수행하는 챗봇이나 라이브 데모는 아닙니다. 프로젝트 필터는 전체 4개, RAG·검색 3개, AI 매칭 1개를 현재 화면에서 구분합니다.

네 프로젝트의 상세 페이지는 문제와 역할, 설계와 구현, 구현 결과와 검증, 코드와 데모 순서입니다. 넓은 화면에서는 상세 목차를 본문 옆에 두며 현재 항목을 `aria-current="location"`으로 표시합니다. 좁은 화면에서는 목차를 본문 앞에 배치합니다.

## 파일 구성

- `index.html`: 소개, RAG 설명 도식, 대표 프로젝트 갤러리·필터, 코드 요약, 관심 분야, 학력·기술, 연락처
- `projects/multilingual-rag.html`: FAQ 청킹, LangGraph 함수 워크플로, 검증 기록
- `projects/policy-pass.html`: 객체 주입·위임, UML 클래스 관계, 서비스 단위 테스트 근거
- `projects/dot-ai.html`: 함수 기반 RAG 모듈, 입력 프로토콜, 색인 결과 데이터
- `projects/hufs-lost-found.html`: AI 매칭의 목적, 기여 범위, 개념 흐름
- `styles.css`: 상단 내비게이션, 갤러리·상세 페이지, 반응형·라이트/다크·인쇄 스타일
- `theme.js`: 시스템 색상 설정과 사용자의 테마 선택 저장
- `search.js`: 정적 콘텐츠 검색, 상세 목차의 현재 위치 표시
- `interactions.js`: 모바일 메뉴, RAG 단계 설명, 프로젝트 필터, 이메일 주소 복사, 읽기 진행 표시와 짧은 등장 효과
- `assets/kwon-sungjae-resume.pdf`: 확인된 사실로 작성한 이력서
- `assets/policy-pass-classes.svg`, `policy-pass-classes-mobile.svg`: 데스크톱·모바일 UML 도식
- `assets/policy-pass-classes.mmd`: 같은 관계를 표현한 Mermaid 원본
- `assets/policy-pass-coverage.json`: 서비스 파일에 한정한 기존 테스트 실행 근거
- `assets/fonts/portfolio-sans.woff2`: 자체 호스팅하는 가변 서브셋 폰트
- `assets/fonts/OFL.txt`, `assets/fonts/NOTICE.txt`: 원본 폰트 라이선스와 출처·변형 안내
- `.nojekyll`: 정적 파일 그대로 게시

## 동작과 접근성

다크 모드의 첫 값은 시스템 설정을 따릅니다. 변경한 값은 `localStorage`의 `portfolio-color-theme`에 저장됩니다. 이 항목을 지우면 시스템 설정을 다시 따릅니다.

검색 버튼 또는 Ctrl/Cmd+K로 검색 대화상자를 엽니다. 검색 범위는 프로젝트 4개와 주요 섹션 4개입니다. native `dialog`가 키보드 초점을 내부에 유지하며, Esc 또는 닫기 버튼으로 닫으면 이전 요소로 돌아갑니다. 검색 색인은 `search.js`의 `entries`에서 수정합니다. 쿼리를 외부 API나 검색 서비스에 전송하지 않습니다.

모바일 메뉴는 열림 상태를 `aria-expanded`로 전달합니다. 열면 첫 링크로 초점을 옮기며, Escape로 닫으면 메뉴 버튼으로 초점을 돌립니다. 링크를 선택하거나 데스크톱 폭으로 전환하면 메뉴를 닫습니다. 검색 대화상자가 열린 동안에는 메뉴의 Escape 처리가 개입하지 않습니다.

`interactions.js`는 기본 콘텐츠 위에 선택적인 동작을 더합니다. JavaScript가 없어도 본문, 프로젝트 전체, 내비게이션 링크, 다운로드와 교과목·코드 설명 펼치기를 읽고 사용할 수 있습니다. 필터·단계 전환·주소 복사처럼 스크립트가 필요한 조작 요소만 초기화 후 표시합니다. 모션 API가 없거나 실행되지 않아도 본문을 숨기지 않습니다.

`prefers-reduced-motion`에 맞춰 움직임을 줄이고 실행 중인 등장 효과를 중단합니다. 읽기 진행 막대와 등장 효과는 콘텐츠 이해에 필수인 정보를 담지 않습니다. 이메일 복사는 사용자가 버튼을 눌렀을 때 Clipboard API로 실행하며, 사용할 수 없으면 화면의 주소를 직접 선택하도록 안내합니다.

외부 링크는 같은 탭에서 열립니다. 외부 라이브러리·분석 스크립트·추적 쿠키는 사용하지 않습니다. 폰트도 이 사이트의 로컬 자산으로 제공하며 외부 폰트 CDN을 호출하지 않습니다.

## Portfolio Sans 폰트

`Portfolio Sans`는 [Pretendard v1.3.9](https://github.com/orioncactus/pretendard/tree/v1.3.9)의 가변 WOFF2를 사이트 콘텐츠에 맞게 서브셋한 파생 폰트입니다. 원본의 Reserved Font Name을 사용하지 않도록 내부 패밀리·PostScript 이름을 변경했습니다. 저작권·디자이너·라이선스 메타데이터를 보존하고 SIL Open Font License 1.1을 적용합니다. 배포할 때 `OFL.txt`와 `NOTICE.txt`를 폰트와 함께 유지합니다.

CSS는 `font-family: 'Portfolio Sans'`, 가변 굵기 `45 930`, `font-display: swap`을 사용합니다. 포함되지 않은 문자에는 시스템 글꼴이 사용됩니다. 이 파일은 현재 콘텐츠와 Latin·숫자·기본 기호를 위한 서브셋이므로 모든 한국어 입력이나 새 문구를 포괄하는 범용 글꼴이 아닙니다.

문구를 바꾼 뒤에는 작업 공간의 `work/build_portfolio_font.py`를 번들 Python으로 실행해 다시 생성합니다. 이 스크립트와 원본 폰트는 유지보수용 작업 파일이며 사이트 배포 파일에 포함되지 않습니다.

```text
<bundled-python> -X utf8 work/build_portfolio_font.py
```

스크립트는 `outputs/site`의 UTF-8 HTML·JavaScript와 관련 텍스트 자산을 읽고, `work/modern-fonts`에 보존된 공식 원본과 LICENSE를 대조한 뒤 세 폰트 배포 파일을 생성합니다. 격리된 fontTools·Brotli 의존성은 `work/modern-fonts/python`에 있으며 버전은 같은 폴더의 `requirements.txt`에 고정했습니다. 최종 마크업을 저장한 다음 재생성하고, 브라우저에서 새 문구와 가변 굵기를 확인합니다.

## 콘텐츠와 검증 근거 관리

본인 기여와 팀 저장소의 현재 설계를 구분합니다. LangGraph 함수는 함수 흐름으로, Policy Pass 객체 관계는 구체 타입 객체 주입과 위임으로 설명합니다. 설명용 상속·위임 비교 코드는 실제 리팩터링 이력과 구분합니다. 확인되지 않은 개발 기간·성과·클래스 관계·라이브 데모 주소를 만들지 않습니다.

고정된 원본 코드 버전:

- Multilingual RAG: `3f54ebbf5694efef6228e76a77cba090ff49b5dd`
- Policy Pass: `d736b1225d1a4b6f23f0e329eb29b460a8fb4ff6`
- Dot AI: `817ebcdad42a53d4cd8599b8cb715421fc88e705`

Policy Pass의 2026. 11. 25. 기존 측정 기록은 서비스 테스트 7개 통과입니다. 라인 45/46(97.83%)·분기 11/12(91.67%)는 `src/services/rag_service.py` 한 파일만 측정한 값입니다. 이번 시각 디자인 개편에서 새로 실행한 결과로 표현하지 않으며, 전체 저장소·실제 모델 API·FAISS·AWS·종단 간 검증으로 확대하지 않습니다. 근거를 바꾸려면 테스트 코드, 측정 대상, 원본 커밋, 실행 날짜와 공개 JSON을 함께 확인합니다.

이력서·소속·연락처·날짜를 변경할 때는 모든 HTML과 PDF를 함께 확인합니다. 날짜는 `2026. 11. 25.`, 월까지만 확인된 학력 기간은 `2022. 03. ~ 2027. 02.` 형식을 사용합니다. 프로젝트 개발일과 사이트 수정일을 구분합니다.

## 로컬 확인과 게시

이 폴더를 정적 서버의 루트로 사용합니다. 다섯 HTML 페이지에서 내부 링크, PDF·SVG·Mermaid·JSON 다운로드, 폰트 로딩과 fallback, 모바일 메뉴, 프로젝트 필터, RAG 설명 버튼, 검색 키보드 동작, 상세 목차, 라이트·다크 모드와 모션 감소 설정을 점검합니다. JavaScript를 사용할 수 없는 경우에도 기본 콘텐츠가 표시되는지 확인합니다. 현재 새 디자인은 로컬 반응형·기능 검증을 마친 소스입니다.

검증을 마친 파일을 `PSCHEDULE.github.io` 저장소의 `main` 브랜치 루트에 폴더 구조를 유지해 게시합니다. GitHub Pages 설정은 **Deploy from a branch → main → /(root)**입니다. `.nojekyll`을 유지하므로 Jekyll이나 별도 빌드 워크플로는 필요하지 않습니다. 게시 후에는 실제 배포 실행 성공과 공개 URL의 최신 내용·자산을 별도로 확인합니다.

앞선 정보구조 검토에서는 [academicpages](https://academicpages.github.io/)와 [al-folio](https://alshedivat.github.io/al-folio/)를 참고했습니다. 현재 화면은 상단 내비게이션과 프로젝트 갤러리를 중심으로 새로 구성했으며, 해당 템플릿 전체를 이전한 것으로 표현하지 않습니다.
