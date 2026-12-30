# AGENTS.md

이 문서는 `studywithme-frontend` 저장소의 실제 코드베이스를 기준으로 기술 스택, 폴더 구조, 개발 규칙, 명령어 및 수정 시 주의사항을 정리한 가이드입니다.

---

## 1. 기술 스택

실제 애플리케이션은 저장소 루트 하위 `my-app/` 디렉토리에 위치합니다 (`my-app/package.json` 기준).

- **Framework & Language**
  - React `^19.2.4` / React DOM `^19.2.4`
  - TypeScript `~6.0.2`
  - Vite `^8.0.4` (`@vitejs/plugin-react` `^6.0.1`)
- **Routing**
  - `react-router-dom` `^7.14.0` (`BrowserRouter`, `Routes`, `Route`, `Navigate`, `useNavigate`)
- **실시간 통신 (WebSocket / STOMP)**
  - `@stomp/stompjs` `^7.3.0`
  - `sockjs-client` `^1.6.1` (`@types/sockjs-client` `^1.5.4`)
- **마크다운 렌더링 & 코드 하이라이팅**
  - `marked` `^18.0.5` (`@types/marked` `^5.0.2`)
  - `highlight.js` `^11.11.1` (`highlight.js/styles/github-dark.css`)
- **Lint & Type Check**
  - ESLint `^9.39.4` (Flat Config: `my-app/eslint.config.js`)
  - `typescript-eslint` `^8.58.0`
  - `eslint-plugin-react-hooks` `^7.0.1`
  - `eslint-plugin-react-refresh` `^0.5.2`

---

## 2. 폴더 구조 규칙

```text
studywithme-frontend/
├── AGENTS.md
├── prd.md
└── my-app/                       # 실제 Vite + React 프로젝트 루트
    ├── index.html                # 앱 엔트리 HTML (SockJS용 window.global 폴리필 포함)
    ├── package.json
    ├── vite.config.ts
    ├── eslint.config.js
    ├── tsconfig.json / tsconfig.app.json / tsconfig.node.json
    ├── public/                   # 정적 파일 (favicon.svg, icons.svg)
    └── src/
        ├── main.tsx              # ReactDOM 엔트리포인트 (BrowserRouter 래핑)
        ├── App.tsx               # 최상위 라우팅 정의 (/, /login, /home)
        ├── api/                  # 도메인별 REST API 클라이언트 및 요청/응답 타입
        │   ├── client.ts         # 공통 fetch 래퍼 (BASE_URL, credentials: "include")
        │   ├── authAPI.ts        # 인증 API
        │   ├── studyAPI.ts       # 스터디 API
        │   ├── assignmentAPI.ts  # 과제/제출/채점/AI 과제 API
        │   └── chatAPI.ts        # 채팅 히스토리 API
        ├── component/            # UI 컴포넌트, 대시보드 섹션, 모달, 채팅 패널 (단수형 폴더명 주의)
        │   ├── Sidebar.tsx
        │   ├── Header.tsx
        │   ├── HeroSection.tsx
        │   ├── AssignmentSection.tsx
        │   ├── NoticeSection.tsx
        │   ├── ScheduleSection.tsx
        │   ├── ChatPanel.tsx
        │   ├── Toast.tsx
        │   ├── ConfirmModal.tsx
        │   ├── CreateStudyModal.tsx
        │   ├── JoinStudyModal.tsx
        │   ├── ManageMembersModal.tsx
        │   ├── ManualAssignmentModal.tsx
        │   ├── AIAssignmentModal.tsx
        │   ├── SubmitAssignmentModal.tsx
        │   ├── SubmissionListModal.tsx
        │   ├── AllAssignmentsModal.tsx
        │   ├── ActivitySection.tsx  # 현재 미사용
        │   └── TodoSection.tsx      # 현재 미사용
        ├── pages/                # 라우트 단위 페이지 및 페이지 전용 CSS
        │   ├── Login.tsx
        │   ├── Login.css
        │   ├── Home.tsx
        │   └── Home.css
        ├── types/                # 프론트엔드 뷰 모델 타입
        │   ├── study.ts
        │   ├── assignment.ts
        │   ├── submission.ts
        │   └── todo.ts
        ├── assets/               # 정적 이미지 (hero.png, react.svg, vite.svg)
        ├── index.css             # Vite 기본 템플릿 잔여 파일 (현재 미사용)
        └── App.css               # Vite 기본 템플릿 잔여 파일 (현재 미사용)
```

- **주의**: 컴포넌트 디렉토리 이름은 복수형(`components`)이 아니라 단수형(`component`)입니다.

---

## 3. 상태 관리 및 데이터 흐름

- **전역 상태 라이브러리 미사용**: Redux, Zustand, TanStack Query 등은 사용하지 않으며 React 기본 훅(`useState`, `useEffect`, `useRef`)으로 상태를 관리합니다.
- **페이지 중심 상태 집중 (`Home.tsx`)**:
  - 스터디 목록(`studies`), 선택된 스터디(`selectedStudy`), 과제 목록(`assignments`), 제출물(`submissions`), 스터디장 과제 데이터(`leaderData`), 9개 모달 열림 상태, 채팅 패널 열림 상태, 토스트 메시지 상태가 모두 `my-app/src/pages/Home.tsx`에 위치합니다.
  - 하위 컴포넌트에는 Props와 이벤트 콜백으로 전달합니다.
  - API 응답 타입(`StudyListItem`, `MyAssignmentItem`, `AssignmentSubmissionItem`)을 `convertStudy`, `convertAssignment`, `convertSubmission` 헬퍼 함수로 뷰 모델(`Study`, `Assignment`, `Submission`)로 변환해 사용합니다.
- **인증 및 사용자 세션**:
  - 로그인 성공 시 `Login.tsx`에서 `sessionStorage.setItem("user", JSON.stringify(data.user))`로 사용자 정보를 저장합니다.
  - 실제 API 요청 인증은 `my-app/src/api/client.ts`의 `credentials: "include"`를 통한 세션 쿠키 방식으로 처리됩니다.
  - 스터디장 여부는 `sessionStorage`의 `user.name`과 스터디의 `creatorName` 문자열 일치 여부로 클라이언트에서 판별합니다.
- **비동기 참조 관리**:
  - `ChatPanel.tsx`: STOMP `Client` 인스턴스 및 스크롤 앵커를 `useRef`로 관리합니다.
  - `SubmitAssignmentModal.tsx`: 모달 드래그/리사이즈 위치와 크기 정보를 `useRef`로 관리합니다.

---

## 4. 스타일링 방식

- **별도 CSS 프레임워크 미사용**: Tailwind CSS나 CSS-in-JS 라이브러리를 사용하지 않습니다.
- **페이지 단위 일반 CSS 파일**:
  - `my-app/src/pages/Login.css`: 로그인 페이지 전용 스타일.
  - `my-app/src/pages/Home.css` (약 2,024줄): 홈 대시보드 레이아웃, 사이드바, 헤더, 히어로, 카드, 모든 모달, 마크다운 에디터, 토스트 등 앱 대부분의 전역 클래스를 포함합니다.
- **인라인 스타일 혼용**:
  - 일부 레이아웃/버튼 스타일은 JSX 내 `style={{ ... }}` 객체로 직접 지정되어 있습니다 (`Home.tsx`, `HeroSection.tsx`, `AIAssignmentModal.tsx`, `ManualAssignmentModal.tsx`, `SubmitAssignmentModal.tsx`).
  - `ChatPanel.tsx`는 컴포넌트 반환부 내부에 `<style>{`...`}</style>` 태그로 채팅 패널 전용 CSS를 인라인 정의합니다.
- **외부 스타일시트**:
  - 마크다운 코드 블록 하이라이팅을 위해 `highlight.js/styles/github-dark.css`를 마크다운 모달 컴포넌트 3곳에서 import합니다.

---

## 5. 네이밍 컨벤션 및 코드 규칙

- **파일명**:
  - 페이지 및 컴포넌트: `PascalCase.tsx` (`Home.tsx`, `AIAssignmentModal.tsx`, `ChatPanel.tsx`)
  - 페이지 CSS: 대응 페이지명과 동일 (`Home.css`, `Login.css`)
  - API 모듈: `camelCase` + `API.ts` (`authAPI.ts`, `studyAPI.ts`, `assignmentAPI.ts`, `chatAPI.ts`), 공통 클라이언트는 `client.ts`
  - 타입 파일: `camelCase.ts` (`study.ts`, `assignment.ts`, `submission.ts`, `todo.ts`)
- **컴포넌트 및 타입 정의**:
  - `App.tsx`, `Login.tsx`는 `function` 선언문, `Home.tsx` 및 `src/component/*`는 `const ComponentName: React.FC<ComponentNameProps> = ...` 화살표 함수와 `export default`를 사용합니다.
  - 타입 정의는 `interface` 대신 `type` 별칭(`export type ... = { ... }`)으로 통일되어 있습니다.
  - Props 타입명은 `<ComponentName>Props` 패턴을 따릅니다.
- **함수/변수 네이밍**:
  - 내부 이벤트 핸들러: `handle*` (`handleCreateStudy`, `handleSubmit`)
  - Props 콜백: `on*` (`onClose`, `onOpenCreateModal`, `onGrade`)
  - API 함수: `get*`, `create*`, `join*`, `remove*`, `delete*`, `submit*`, `grade*`, `generate*`, `confirm*`, `check*`
  - 페이지 내 데이터 조회 함수: `fetch*` (`fetchMyStudyList`, `fetchMyAssignments`)
  - CSS 클래스명: `kebab-case` (`modal-overlay`, `assignment-item`, `sidebar-user-card`)
- **TypeScript 엄격 옵션 (`my-app/tsconfig.app.json`)**:
  - `verbatimModuleSyntax: true` → 타입만 가져올 때 반드시 `import type` 사용
  - `noUnusedLocals: true`, `noUnusedParameters: true` → 미사용 변수/파라미터 금지
  - `erasableSyntaxOnly: true` → 런타임 코드를 생성하는 TS 문법(enum 등) 금지

---

## 6. 실행 / 빌드 / 린트 명령어

모든 npm 스크립트는 `my-app/` 디렉토리에서 실행합니다 (`npm --prefix my-app ...` 형태로 루트에서 실행 가능).

```bash
# 1. 의존성 설치
cd my-app && npm install

# 2. 개발 서버 실행 (Vite, 기본 포트 5173)
cd my-app && npm run dev

# 3. 타입 체크 및 프로덕션 빌드 (tsc -b && vite build)
cd my-app && npm run build

# 4. ESLint 실행
cd my-app && npm run lint

# 5. 빌드 결과물 로컬 프리뷰
cd my-app && npm run preview
```

---

## 7. 수정 시 주의해야 할 파일

1. **`my-app/src/api/client.ts`**
   - 백엔드 API 기본 주소 `BASE_URL`이 `"http://localhost:9090"`으로 하드코딩되어 있습니다.
   - 모든 REST API 요청이 `credentials: "include"`, `401/403` 에러 처리, `204 No Content` 처리를 이 파일에 의존합니다.
2. **`my-app/src/component/ChatPanel.tsx`**
   - `client.ts`의 `BASE_URL`을 참조하지 않고 `new SockJS("http://localhost:9090/ws-stomp")` 주소가 별도로 하드코딩되어 있습니다. 백엔드 주소 변경 시 `client.ts`와 함께 수정해야 합니다.
   - STOMP 구독(`/topic/study/${selectedStudy.id}`), 발행(`/app/chat/${selectedStudy.id}`) 경로와 인라인 `<style>` 블록이 포함되어 있습니다.
3. **`my-app/index.html`**
   - `sockjs-client`의 브라우저 호환성을 위한 `window.global = window;` 폴리필 스크립트가 포함되어 있습니다. 이 스크립트를 삭제하면 실시간 채팅 연결 시 런타임 오류가 발생할 수 있습니다.
4. **`my-app/src/pages/Home.tsx`**
   - 대시보드 전체 상태, API 연동, 스터디장 권한 체크(`checkStudyLeader`), 스터디원 제출률 계산(`getMembersWithProgress`), 9개 모달 제어가 집중된 핵심 파일입니다.
   - `todos`, `notices`, `schedules` 배열은 현재 백엔드 연동 없이 하드코딩된 정적 데이터입니다.
5. **`my-app/src/pages/Home.css`**
   - 2,000줄이 넘는 전역 스타일시트로 `Home.tsx`와 모든 하위 섹션/모달이 클래스를 공유합니다. 공통 클래스(`.study-modal`, `.modal-overlay`, `.content-card`, `.status-badge` 등) 수정 시 다른 모달/섹션에 미치는 영향을 확인해야 합니다.
6. **`my-app/src/component/AIAssignmentModal.tsx`, `ManualAssignmentModal.tsx`, `SubmitAssignmentModal.tsx`**
   - 마크다운 파싱(`marked`), 코드 하이라이팅(`hljs`), 서식 툴바 로직이 세 파일에 중복 구현되어 있습니다.
   - 툴바 삽입 기능이 `document.getElementById(...)`로 특정 textarea ID(`ai-assignment-textarea`, `manual-assignment-textarea`, `assignment-textarea`)에 직접 의존하므로 ID 변경 시 주의가 필요합니다.
   - 미리보기 렌더링에 `dangerouslySetInnerHTML`을 사용합니다.
7. **`my-app/tsconfig.app.json`**
   - `verbatimModuleSyntax`, `noUnusedLocals`, `noUnusedParameters`, `erasableSyntaxOnly`가 켜져 있어 `npm run build`(`tsc -b`) 단계에서 컴파일 에러가 발생할 수 있습니다.
8. **미사용 파일 및 함수 참고**
   - `my-app/src/index.css`, `my-app/src/App.css`, `my-app/src/component/ActivitySection.tsx`, `my-app/src/component/TodoSection.tsx`는 현재 앱에서 import되지 않습니다.
   - `my-app/src/api/assignmentAPI.ts`의 `getAssignmentSubmissions` 함수는 정의되어 있으나 현재 호출되지 않습니다(대신 `getLeaderAssignments()` 응답의 `submissions`를 사용).

---

## 8. UI / 디자인 작업 규칙

- **앞으로 모든 UI 작업은 `docs/design-system.md`를 따른다.**
  - 컬러 토큰, 타이포그래피 위계(`Pretendard`), 카드 라운딩(`rounded-xl` / `12px`), 그림자 및 패딩 규칙을 임의로 변경하지 않고 `docs/design-system.md` 기준으로 일관되게 적용합니다.

---

## 9. Git 커밋 메시지 규칙

### 기본 규칙
- **한글 작성 원칙**: 커밋 제목과 본문은 **한글**로 작성합니다 (단, 커밋 타입 및 영어로 표기해야 하는 기술 키워드·파일명·고유명사는 영어 허용).
- **빈 행으로 구분**: 제목과 본문은 빈 행을 두어 나눕니다.
- **글자 수 제한**: 제목은 영문 기준 **50글자 이내**로 작성합니다.
- **첫 글자 대문자**: 제목의 첫 문자는 대문자로 시작합니다.
- **마침표 금지**: 제목의 끝에는 마침표(`.`)를 넣지 않습니다.
- **명령조 사용**: 과거형(`-ed`) 대신 **명령문**을 사용합니다 (예: `Fixed` → `Fix`).
- **커밋 타입 접두사**: 제목 맨 앞에 커밋의 성격을 나타내는 타입 키워드를 붙입니다.

### 커밋 타입 (Type)
- `feat`: 새로운 기능 추가
- `fix`: 버그 수정
- `docs`: 문서 수정 (README 등)
- `style`: 코드 포맷팅, 세미콜론 누락 등 (코드 로직 변경 없음)
- `refactor`: 코드 리팩토링 (기능 변경 없이 구조만 개선)
- `test`: 테스트 코드 추가/수정
- `chore`: 빌드 업무 수정, 패키지 매니저 설정 등
