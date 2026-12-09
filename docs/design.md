# 설계: 규칙을 소유한 객체와 협력

## 결정 1 — 내부 정보와 변경 경로를 제한한다

`Project`는 빈 ID·제목, 중복 태그, 허용되지 않은 분류 등을 생성 시 거부합니다. 상세 링크는 `projects/{id}.html`, 코드 링크는 선택적인 HTTPS GitHub 저장소로 제한합니다. 경로 형태의 검증이며 파일·외부 저장소의 존재 확인과는 구분합니다.

`#record`와 내부 태그를 동결하고 입력·반환 배열을 복사합니다. `ProjectCatalog`도 원본 등록 순서를 보관하고 새 결과 배열만 정렬합니다. 외부에서 반환값을 수정해도 내부 자료가 변하지 않습니다. 카탈로그는 `add()`로 항목을 추가할 수 있으므로 전체 구조가 불변인 것은 아닙니다.

`ExplorerState.update(patch)`는 다음 조건 전체를 먼저 검사한 뒤 저장합니다. 검색어는 문자열 120자 이하, 분류·정렬은 허용 값, 태그는 현재 목록의 정확한 값만 받습니다. 알 수 없는 키도 거부합니다.

```js
state.update({ query: 'AWS 백엔드', category: 'rag', tag: 'FAISS' });
const before = state.snapshot();
try {
  state.update({ query: 'changed', sort: 'unknown' });
} catch (error) {
  // snapshot()은 before와 같은 값: query까지 일부 적용하지 않는다.
}
state.reset(); // query '', category/tag 'all', sort 'featured'
```

빈 검색은 검색 제한을 해제합니다. 검색어는 NFKC·소문자로 정규화하고 공백으로 나눈 모든 단어를 만족해야 합니다. `Python Pinecone`의 0개 결과는 정상적인 빈 목록입니다. 초기화하면 네 프로젝트의 등록 순서를 복원합니다. 새 항목이 있다면 그 항목도 등록 순서 끝에 포함합니다.

## 결정 2 — 상속 대신 역할을 조합한다

```mermaid
flowchart LR
    V[ProjectView 입력] --> C[ExplorerController]
    C -->|1 update| S[ExplorerState 검증]
    C -->|2 query| P[ProjectCatalog 질의]
    C -->|3 render| R[ProjectView 표시]
```

실제 호출은 Controller가 차례로 연결합니다. 거부된 요청은 이전 상태로 화면을 다시 표시하고 오류를 안내합니다. View는 필터 판단을 중복 구현하지 않습니다. 기존 HTML에서 시각 장식·보조 소개·배치 정보만 읽고 제목·역할·설명·태그·링크는 모델에서 재생성합니다. 템플릿이 없는 새 항목은 기본 카드로 표시하고 동적 문장은 텍스트로 삽입합니다.

서로 교체해야 할 하위 타입이 없어 상속은 사용하지 않았습니다. 객체를 조합하여 DOM 없는 모델 테스트와 View 대역을 쓰는 Controller 검증을 나눕니다. 이를 근거 없이 Strategy·Factory·DIP를 모두 구현한 것으로 부르지 않습니다.

## 변경 방법·대안·한계

새 항목은 [projects.js](../src/projects.js)에 자료를 추가하고 실제 상세 HTML을 준비합니다. 객체마다 프로젝트별 분기를 추가할 필요는 없습니다. 검사용 다섯 번째 항목은 테스트에만 둡니다.

정적 HTML은 JavaScript 미사용·초기화 실패 시의 fallback이며, 별도 [전체사이트 검색](../search.js)도 유지합니다. 프로젝트 추가 시 이 두 자료도 갱신해야 하므로 모델이 사이트 전체의 유일한 자료 원천은 아닙니다.

순수 함수와 불변 자료만으로도 같은 기능을 더 짧게 구현할 수 있습니다. 이번에는 정보·규칙의 소유자와 협력을 드러내기 위해 클래스를 선택했고 생성·연결 코드와 API 유지 비용을 부담합니다. 소규모 목록을 선형 검색하며 서버 검색·영속 저장은 없습니다. 제목 정렬은 영문 로캘 비교입니다.

정상 조합, 거부 후 전체 상태 보존, 초기화와 새 항목 확장의 입력·예상·실제 결과는 [tests/results.md](../tests/results.md)에 기록합니다. 기존 Policy Pass 커버리지 수치는 이번 탐색 코드의 검증 결과로 사용하지 않습니다.
