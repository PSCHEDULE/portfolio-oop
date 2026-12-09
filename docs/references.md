# 참고자료와 적용 판단

조사일은 2026-12-09입니다. 첨부 「2차과제_벤치마킹자료_20261209.pdf」 두 쪽의 공개 저장소를 README·원본 코드와 대조했습니다. PDF의 예시와 평가 문구는 새로운 과제 필수 조건으로 취급하지 않았습니다. 모든 예제 앱을 실행하거나 접근성을 감사한 조사는 아니며, 이번 구현의 동작 근거는 [자체 확인 결과](../tests/results.md)로 구분합니다.

## 벤치마킹 저장소 6개

| 원본 | 확인한 구조와 채택한 관점 | 이번에 채택하지 않은 부분 |
| --- | --- | --- |
| [moomoein/matrix-inspired-portfolio](https://github.com/moomoein/matrix-inspired-portfolio) · [index.html](https://github.com/moomoein/matrix-inspired-portfolio/blob/main/index.html) | `PortfolioApp`이 경로·페이지·DOM을 보유하고 동작한다. 상태와 동작을 함께 가진 객체가 실제 프로젝트 표시에 쓰이는 관점 참고. | 큰 앱 클래스·SPA 라우터·Matrix 효과·우클릭 메뉴·로딩 연출. 문의 성공이 무작위로 결정되는 예제를 실제 전송 구현으로 소개하지 않음. |
| [benbowes/Accessible-Accordian-Class-Pure-JS-CSS](https://github.com/benbowes/Accessible-Accordian-Class-Pure-JS-CSS) · [myAPP.js](https://github.com/benbowes/Accessible-Accordian-Class-Pure-JS-CSS/blob/master/myAPP.js) | ES5 생성자/prototype의 `Accordion`과 `AccordionPanel`이 전체 규칙과 패널 상태를 나눈다. 개별 객체와 관리 객체의 협력 참고. | 아코디언 기능·과거 ARIA 역할·지연 초점 이동 복사. README의 키보드 미구현을 확인했으며 이름만 보고 접근성 검증 완료로 판단하지 않음. 단일 열림과 독립 패널 규칙은 서로 다른 선택임. |
| [navdeepsekhon/portfolio-generator](https://github.com/navdeepsekhon/portfolio-generator) · [README](https://github.com/navdeepsekhon/portfolio-generator/blob/master/README.md) | `resume.json`, `displayOrder`, `projectSections`로 자료와 표시를 나눈다. 자료에서 목록을 생성하는 관점 참고. | 전체 이력서 프레임워크로 이전. JSON 객체를 쓰는 것 자체를 캡슐화·불변 규칙의 증거로 삼지 않음. |
| [ehilynxin/PortfolioGenerator](https://github.com/ehilynxin/PortfolioGenerator) (PDF의 `efekos/PortfolioGenerator`에서 이동) · [Project.java](https://github.com/ehilynxin/PortfolioGenerator/blob/master/src/main/java/dev/efekos/pg/data/schema/Project.java) · [ProjectPageGenerator.java](https://github.com/ehilynxin/PortfolioGenerator/blob/master/src/main/java/dev/efekos/pg/output/ProjectPageGenerator.java) | 자료 해석·검사와 출력 책임의 분리 참고. 원본은 `Project`와 `DataTypeChecker`, 생성 객체를 사용함. | Java CLI로 이전. PDF가 제안한 클래스 목록을 원본의 정확한 구현 목록처럼 쓰지 않음. proof-of-concept를 완성도 검증의 근거로 사용하지 않음. |
| [SilentProgrammer-max/Auto-Portfolio-Generator](https://github.com/SilentProgrammer-max/Auto-Portfolio-Generator) · [generator.py](https://github.com/SilentProgrammer-max/Auto-Portfolio-Generator/blob/main/generator.py) | JSON 읽기·문자열 작성·템플릿 치환 흐름에서 자료와 출력 양식 분리를 참고. | 원본 파일에는 모델·검증 클래스가 없으므로 완성된 OOP 사례로 설명하지 않음. README 경로와 실제 `tamplates` 표기의 차이가 있으며 실행 검증은 하지 않음. |
| [mukobi/Portfolio-Generator](https://github.com/mukobi/Portfolio-Generator) · [compile.py](https://github.com/mukobi/Portfolio-Generator/blob/master/compile.py) · [renderer.py](https://github.com/mukobi/Portfolio-Generator/blob/master/python_lib/renderer.py) | YAML 자료·Jinja2 출력과 모듈 분리로 변경 위치를 줄이는 관점 참고. | Python/Jinja2/PostCSS 생성 체계·여러 결과 저장소 관리. 함수 중심 구현을 임의의 클래스 구조로 바꾸어 소개하지 않음. |

외부 저장소의 코드를 통째로 가져오거나 예제 인물·성과·연락처를 복제하지 않았습니다. 위 자료는 책임을 나누는 방식을 검토하는 데 사용했으며 실제 클래스 API와 규칙은 이 포트폴리오의 탐색 범위에 맞게 구현합니다.

## 공식 기술 자료

- [MDN — JavaScript private elements](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_elements): `#` 필드로 외부 직접 접근을 제한하는 근거입니다. 참조 자료의 변경까지 자동 차단되는 것은 아니므로 동결·방어 복사를 함께 적용합니다.
- [MDN — Array.prototype.sort](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort): `sort()`가 배열을 직접 바꾼다는 점을 확인했습니다. 원본 등록 순서를 유지하기 위해 결과 배열을 분리하여 정렬합니다.
- [W3C APG — Accordion pattern](https://www.w3.org/WAI/ARIA/apg/patterns/accordion/): 예전 아코디언 예제의 키보드 누락·ARIA 역할을 현재 권장 방식으로 복사하지 않는 근거입니다. 이번 프로젝트 탐색을 아코디언으로 만들라는 요구로 해석하지 않습니다.
- [Node.js — Test runner](https://nodejs.org/api/test.html): `node:test`·`node --test`를 통한 검증 실행 방법을 참고합니다. 실제 Node 버전과 실행 결과는 [테스트 기록](../tests/results.md)을 기준으로 합니다.

## 기반 코드·자산과 AI 활용

1차 포트폴리오의 본인 코드·프로젝트 내용·시각 자산을 이 저장소의 [`assignment-1-baseline`](https://github.com/PSCHEDULE/portfolio-oop/tree/assignment-1-baseline) 태그로 보존했습니다. 기준 커밋은 `ac36230e0660d3cf93bb471549b1f0e12b71f172`입니다. 이전 Private 저장소에 접근해야만 변경 전 내용을 확인할 수 있는 구조를 피했습니다. 공개 저장소 생성 전에는 이 링크가 아직 열리지 않을 수 있습니다.

기존 Portfolio Sans 서브셋의 원본은 [Pretendard v1.3.9](https://github.com/orioncactus/pretendard/tree/v1.3.9)이며 [OFL](../assets/fonts/OFL.txt)과 [출처·변형 안내](../assets/fonts/NOTICE.txt)를 유지합니다. 사이트에 남은 과거 Policy Pass 테스트 수치는 별도 프로젝트의 기록으로, 이번 탐색 코드의 테스트 결과에 합산하지 않습니다.

AI를 자료 대조·설계 정리·구현·테스트 지원에 활용합니다. 과제 설명에서는 자신의 코드로 정상 요청, 거부 후 상태 보존, 초기화 복원, 새 항목 확장 사례를 재현하고 객체별 책임을 설명할 수 있어야 합니다. Google Form 제출은 사용자가 직접 수행하며 자동 제출 기능은 구현하지 않습니다.
