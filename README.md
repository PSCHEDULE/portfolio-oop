# 포트폴리오 프로젝트 탐색 — 객체지향 개선

1차 포트폴리오의 프로젝트 탐색을 **데이터·조건·화면 객체의 협력**으로 개선하는 2차 과제입니다. JavaScript가 실제 카드 생성과 검색·분류·태그·정렬에 사용됩니다.

공개 저장소와 GitHub Pages 게시 완료. Node 자동 검사 17개, 공개 페이지에서 브라우저 협력 검사 10개가 통과했습니다.

- 제출 저장소 (Public): [PSCHEDULE/portfolio-oop](https://github.com/PSCHEDULE/portfolio-oop)
- 실행 페이지: [프로젝트 탐색](https://pschedule.github.io/portfolio-oop/#projects)
- 변경 전: [`assignment-1-baseline`](https://github.com/PSCHEDULE/portfolio-oop/tree/assignment-1-baseline), 커밋 `ac36230e0660d3cf93bb471549b1f0e12b71f172`
- 실제 확인 결과: [tests/results.md](tests/results.md) · [브라우저에서 검증 실행](https://pschedule.github.io/portfolio-oop/tests/browser.html)
- 전후 비교: [기준 태그 → 현재 main](https://github.com/PSCHEDULE/portfolio-oop/compare/assignment-1-baseline...main)

## 실행과 개선 범위

Node.js 22 이상에서 저장소 루트에 다음 명령을 실행합니다. 외부 의존성이 없어 `npm install`은 필요하지 않습니다.

```sh
npm test
npm start
```

`npm start`가 표시하는 HTTP 주소로 접속합니다(종료 Ctrl+C). ES 모듈을 사용하므로 HTML을 `file://`로 직접 열지 않습니다. `npm test`는 Node 내장 테스트 실행기입니다. 브라우저 확인 결과는 위 결과 문서로 구분합니다.

[이전 interactions.js](https://github.com/PSCHEDULE/portfolio-oop/blob/assignment-1-baseline/interactions.js)는 HTML 카드의 `data-category`로 숨김 여부를 바꿨습니다. 이제 검증한 모델 목록에서 카드를 다시 만듭니다. 기존 전체/RAG·검색/AI 매칭 분류를 유지하고 검색·태그·제목 정렬·전체 초기화를 추가했습니다.

| 객체 | 맡은 정보와 행동 |
| --- | --- |
| `Project` | 생성 검증, 변경할 수 없는 프로젝트 정보·방어 복사 |
| `ProjectCatalog` | 중복 없는 목록·기본 순서, 검색·필터·정렬 |
| `ExplorerState` | 조건 검증 후 일괄 적용, 실패 시 상태 보존, 초기화 |
| `ProjectView` | 모델로 카드·개수·빈 결과·입력 상태 표시 |
| `ExplorerController` | 이벤트를 상태 변경 → 목록 질의 → 화면 갱신으로 연결 |

앞의 세 객체는 [domain.js](src/domain.js), 화면·연결은 [view.js](src/view.js)·[controller.js](src/controller.js)입니다. [projects.js](src/projects.js)는 실제 자료, [main.js](src/main.js)는 생성·연결 진입점입니다.

검색은 정규화·소문자 변환 후 **모든 단어 + 분류 + 태그를 AND**로 적용합니다. 태그는 정확한 값을 사용합니다. 정렬은 결과 복사본에 적용하고 초기화는 조건과 등록 순서를 복원합니다. 정상 조합, 잘못된 요청 거부, 빈 결과, 복원·확장을 [결과 기록](tests/results.md)의 입력·예상·실제 결과로 확인합니다.

[설계 결정·거부/복원 사례·대안과 한계](docs/design.md) · [참고자료별 채택·미채택](docs/references.md)

제출 양식의 **Github repository 주소 (public)** 칸에는 `https://github.com/PSCHEDULE/portfolio-oop`를 입력합니다. Google Form은 사용자가 직접 제출합니다.
