# PRD (기능 명세서)

본 문서는 `studywithme-frontend`의 현재 구현된 실제 코드를 기반으로 작성된 기능 명세서입니다.

- **서비스 명칭**: 로그인 화면 표기 `SwitMe` / 사이드바 워크스페이스 표기 `StudyWithMe`
- **핵심 가치**: 스터디 그룹 생성·참여, 수동 및 AI 기반 과제 출제, 마크다운 과제 제출·채점, 스터디별 실시간 채팅을 단일 대시보드에서 제공합니다.

---

## 1. 라우팅 및 구현된 페이지 목록

`my-app/src/App.tsx` 기준 현재 구현된 라우트는 아래와 같습니다. (별도의 인증 가드 및 404 폴백 라우트는 미구현)

| 경로 | 컴포넌트 | 설명 |
| --- | --- | --- |
| `/` | `<Navigate to="/login" />` | 로그인 페이지로 리다이렉트 |
| `/login` | `my-app/src/pages/Login.tsx` | 2단계 이름 확인 기반 로그인 및 회원가입 페이지 |
| `/home` | `my-app/src/pages/Home.tsx` | 스터디 대시보드 메인 페이지 (과제·멤버·채팅 등 전체 기능 포함) |

---

## 2. 페이지별 핵심 기능

### 2.1 로그인 / 회원가입 페이지 (`/login`, `Login.tsx`)

- **Step 1: 이름(아이디) 확인**
  - 사용자 이름을 입력하고 `Continue`를 클릭하면 `GET /api/auth/check-name`을 호출합니다.
  - 응답의 `data`가 `false`이면 신규 회원(`Sign up` 모드), `true`이면 기존 회원(`Login` 모드)으로 전환하여 Step 2로 이동합니다.
  - 서버 응답 `message`를 안내 문구로 표시합니다.
- **Step 2: 비밀번호 입력 및 인증**
  - 상단에 입력한 이름 배지와 `이름 수정` 버튼(Step 1 복귀 및 입력값 초기화)을 제공합니다.
  - **기존 회원**: 비밀번호 입력 후 `Login` 클릭.
  - **신규 회원**: 새 비밀번호 및 비밀번호 확인 입력(일치 여부 검증) 후 `Sign up` 클릭.
  - 각 비밀번호 입력칸에 `보기` / `숨기기` 토글 버튼을 제공합니다.
  - `POST /api/auth/continue` 성공 시 `sessionStorage`의 `"user"` 키에 사용자 정보(`AuthUser`)를 저장하고 `/home`으로 이동합니다.

### 2.2 메인 대시보드 페이지 (`/home`, `Home.tsx`)

페이지 진입 시 `useEffect`로 내 스터디 목록(`getMyStudyList`), 내 과제 목록(`getMyAssignments`), 스터디장 과제 데이터(`getLeaderAssignments`)를 동시에 조회합니다.

#### (1) 사이드바 (`Sidebar.tsx`)
- **접기/펼치기 토글**: `◀` / `▶` 버튼으로 사이드바 너비 전환 (`open` / `closed`).
- **사용자 프로필 카드**: `sessionStorage`에서 읽은 로그인 사용자 이름 및 이니셜 아바타 표시.
- **내 스터디 목록**: 참여 중인 스터디 목록, 각 스터디명 및 역할(`스터디장` / `스터디원`) 표시. 클릭 시 활성 스터디 변경.
- **스터디 액션**:
  - `스터디 생성` → `CreateStudyModal` 오픈
  - `스터디 참여` → `JoinStudyModal` 오픈
- **하단 메뉴**:
  - `로그아웃`: `ConfirmModal` 확인 후 `sessionStorage.removeItem("user")` 실행 및 `/`로 이동.
  - `설정`: 버튼 UI만 존재 (현재 클릭 핸들러 미구현).

#### (2) 상단 헤더 (`Header.tsx`)
- 현재 선택된 스터디의 경로(`내 스터디 / {스터디명}`) 및 제목 표시.
- **스터디장 전용 액션**: `selectedStudy.role === "스터디장"`일 때만 `수동 과제 출제`, `AI 과제 출제` 버튼 표시.

#### (3) 히어로 섹션 (`HeroSection.tsx`)
- **역할 배지 및 스터디 설명**: 현재 스터디의 역할 모드(`스터디장 모드` / `스터디원 모드`) 및 스터디 설명 표시.
- **스터디 삭제 (스터디장 전용)**: `❌ 스터디 삭제` 버튼 클릭 시 `ConfirmModal` 확인 후 `DELETE /api/studies/{studyId}` 호출 및 목록 갱신.
- **요약 카드 3종**:
  - **참여 인원**: 현재 참여자 수 표시. 스터디장에게는 `⚙️ 관리` 버튼(`ManageMembersModal`) 노출.
  - **진행중 과제**: 선택된 스터디에 속한 과제 개수 표시.
  - **초대코드**: 초대코드 표시 및 클릭 시 `navigator.clipboard.writeText`로 클립보드 복사 후 토스트 알림 표시.
- **TO DO LIST 카드**: 현재 `Home.tsx`에 하드코딩된 4개 정적 항목을 읽기 전용(`readOnly`) 체크박스로 표시 (API 미연동).

#### (4) 과제 섹션 (`AssignmentSection.tsx`)
- **스터디원 프로필 및 과제 참석률**:
  - 스터디장은 `스터디장` 라벨로 표시.
  - 스터디원은 제출률(%) 표시: 스터디장 화면에서는 `getLeaderAssignments` 데이터를 기반으로 모든 스터디원의 제출률을 계산하며, 스터디원 화면에서는 본인 제출률만 계산하고 다른 스터디원은 `-`로 표시.
- **과제 목록 및 정렬**:
  - 선택된 스터디의 과제만 필터링하여 표시.
  - 정렬 기준: 미마감 과제 우선, 동일 상태 내 마감일(`due`) 내림차순.
  - 상태 배지: `제출완료` / `미제출` / `마감` (스터디장에게는 `미제출` 배지 비표시).
- **역할별 액션**:
  - 스터디장: `제출 확인` → `SubmissionListModal` 오픈.
  - 스터디원: 미제출 시 `제출`, 제출 완료 시 `결과 확인`, 마감 시 `마감`(버튼 비활성화) → `SubmitAssignmentModal` 오픈.
- **전체보기**: `전체보기` 버튼 클릭 시 `AllAssignmentsModal` 오픈.

#### (5) 공지사항 및 다가오는 일정 (`NoticeSection.tsx`, `ScheduleSection.tsx`)
- 현재 `Home.tsx`에 하드코딩된 정적 목록(`notices` 3건, `schedules` 3건)을 렌더링 (API 미연동).

#### (6) 모달 기능 목록
- **스터디 생성 (`CreateStudyModal.tsx`)**: 스터디 제목·설명 입력 후 `POST /api/studies/create` 호출. 성공 시 초대코드를 토스트로 안내하고 스터디 목록 갱신.
- **스터디 참여 (`JoinStudyModal.tsx`)**: 초대코드 입력 후 `POST /api/studies/join` 호출. 성공 시 스터디 목록과 과제 목록 갱신.
- **스터디원 관리 (`ManageMembersModal.tsx`)**: 스터디장 전용. 참여자 목록과 역할 표시, 스터디장 본인을 제외한 스터디원에 `제외` 버튼 제공 (`ConfirmModal` 확인 후 `DELETE /api/studies/{studyId}/members/{memberId}`).
- **수동 과제 출제 (`ManualAssignmentModal.tsx`)**:
  - 제목, 마감일(`datetime-local` → `YYYY-MM-DD HH:mm:00` 변환), 과제 내용 입력.
  - 마크다운 에디터 제공: 서식 툴바(H1, H2, Bold, Italic, Inline Code, Code Block, Link), 실시간 미리보기 토글(`marked` + `highlight.js`), 전체화면 토글.
  - `POST /api/assignments/{studyId}` 호출.
- **AI 과제 출제 (`AIAssignmentModal.tsx`)**:
  - 주제, 난이도(`하`/`중`/`상`), 추가 요청사항 입력 후 `POST /api/assignments/generate-ai` 호출 (생성 중 쉬머 로딩 UI 표시).
  - 생성된 과제 제목/내용을 마크다운 에디터(툴바 + 실시간 미리보기 + 전체화면)로 수정 가능.
  - AI 생성 `모범 답안` 접기/보기 토글 제공.
  - 마감일 설정 후 `이 문제로 과제 출제하기` 클릭 시 `POST /api/assignments/{studyId}/confirm-ai` 호출.
- **과제 제출 / 결과 확인 (`SubmitAssignmentModal.tsx`)**:
  - 모달 헤더 드래그 이동, 4개 꼭짓점 리사이즈(미제출 상태), 전체화면 토글 지원.
  - **미제출 상태**: 마크다운 에디터(서식 툴바 + 실시간 미리보기)로 답안 작성 후 `POST /api/assignments/{studyId}/submit/{assignmentId}` 호출.
  - **제출완료 상태**: 마크다운으로 렌더링된 제출 내용, 채점 점수(`{score}점 / 100점` 또는 미채점 안내), 스터디장 피드백 표시.
- **과제 제출 확인 및 채점 (`SubmissionListModal.tsx`)**:
  - 스터디장 전용. `getLeaderAssignments()`를 재조회하여 해당 과제의 제출물 목록과 AI 모범 답안 표시.
  - AI 모범 답안이 존재하는 경우 `AI 모범 답안 확인하기` 토글 버튼 제공.
  - 제출물별 `채점하기` / `수정` 버튼으로 점수(0~100) 및 피드백 입력 후 `POST /api/assignments/submissions/{submissionId}/grade` 호출.
- **과제 전체보기 (`AllAssignmentsModal.tsx`)**: 선택된 스터디의 전체 과제를 테이블(상태, 과제명/설명, 마감일, 작업 버튼)로 조회하고, 각 행에서 제출/결과 확인/제출 확인 모달로 바로 전환.
- **공통 확인 모달 및 토스트 (`ConfirmModal.tsx`, `Toast.tsx`)**: 위험/확인 동작(로그아웃, 스터디 삭제, 스터디원 제외) 확인 모달 및 3초 후 자동 종료되는 토스트 알림.

#### (7) 실시간 채팅 (`ChatPanel.tsx`)
- 선택된 스터디가 있을 때 우측 하단 플로팅 버튼(`💬`) 노출, 클릭 시 우측 슬라이드 패널 오픈.
- 패널 마운트 및 스터디 전환 시:
  1. `GET /api/chat/{studyId}/history`로 이전 대화 내역 조회.
  2. `SockJS("http://localhost:9090/ws-stomp")` + STOMP 클라이언트 활성화 (`reconnectDelay: 5000`, heartbeat 4000ms).
  3. `/topic/study/{studyId}` 구독 및 메시지 ID 중복 필터링.
- 메시지 전송: 입력창 Enter(한글 IME `isComposing` 처리 포함) 또는 전송 버튼으로 `/app/chat/{studyId}`에 `{ sender, message }` 발행.
- 연결 상태 표시(`실시간 연결됨` / `연결 시도 중...`), 내 메시지/타인 메시지 구분 UI, 자동 하단 스크롤 지원.

---

## 3. 사용자 흐름 (User Flow)

### 3.1 로그인 / 회원가입 흐름
```text
/ 접속 → /login 리다이렉트
  → 이름 입력 & Continue (GET /api/auth/check-name)
  → [신규 회원] 비밀번호 + 비밀번호 확인 입력 → Sign up (POST /api/auth/continue)
  → [기존 회원] 비밀번호 입력 → Login (POST /api/auth/continue)
  → sessionStorage("user") 저장 & 세션 쿠키 발급 → /home 이동
```

### 3.2 스터디 운영 흐름
```text
[스터디장] 사이드바 "스터디 생성" → 제목/설명 입력 → 생성 완료 & 초대코드 발급
  → 히어로 카드 초대코드 클릭(클립보드 복사) → 스터디원에게 공유
[스터디원] 사이드바 "스터디 참여" → 초대코드 입력 → 스터디 합류 & 목록 갱신
[스터디장] 참여 인원 카드 "관리" → 스터디원 제외 가능 / 히어로 "스터디 삭제" → 스터디 삭제 가능
```

### 3.3 과제 출제 · 제출 · 채점 흐름
```text
[스터디장]
  ├─ 헤더 "수동 과제 출제" → 제목/마감일/마크다운 내용 작성 → 등록
  └─ 헤더 "AI 과제 출제" → 주제/난이도/추가요청 입력 → AI 생성 → 제목/내용 편집 & 모범답안 확인 → 마감일 설정 후 최종 출제
      ↓
[스터디원] 과제 섹션(또는 전체보기)에서 "제출" 클릭 → 마크다운 에디터로 답안 작성 → 제출 완료
      ↓
[스터디장] 과제 섹션(또는 전체보기)에서 "제출 확인" 클릭 → 제출물 및 AI 모범답안 확인 → 점수(0~100) 및 피드백 저장
      ↓
[스터디원] "결과 확인" 클릭 → 제출 내용, 채점 점수, 스터디장 피드백 확인
```

### 3.4 실시간 채팅 흐름
```text
스터디 선택 → 우측 하단 💬 버튼 클릭 → ChatPanel 오픈
  → 이전 채팅 내역 로드(REST) + STOMP 연결 및 /topic/study/{studyId} 구독
  → 메시지 입력 및 전송(/app/chat/{studyId}) → 실시간 수신 및 표시
  → 다른 스터디 선택 또는 패널 닫기 시 기존 STOMP 연결 해제(deactivate)
```

---

## 4. 연동 API 및 데이터 구조

### 4.1 REST API 목록

공통 베이스 URL: `http://localhost:9090` (`my-app/src/api/client.ts`), 모든 요청에 `Content-Type: application/json`, `credentials: "include"` 적용.

| 도메인 | Method | Endpoint | 요청 파라미터 / Body | 응답 타입 | 사용처 |
| --- | --- | --- | --- | --- | --- |
| 인증 | `GET` | `/api/auth/check-name?name={name}` | Query: `name` | `CheckNameResponse` (`{ data: boolean, success, userName, message }`) | `Login.tsx` |
| 인증 | `POST` | `/api/auth/continue` | `{ name, password }` | `AuthContinueResponse` (`{ message, user, isNewMember }`) | `Login.tsx` |
| 스터디 | `GET` | `/api/studies/mystudylist` | - | `StudyListItem[]` | `Home.tsx` |
| 스터디 | `POST` | `/api/studies/create` | `{ title, description }` | `CreateStudyResponse` (`{ id, title, inviteCode, message }`) | `Home.tsx` / `CreateStudyModal.tsx` |
| 스터디 | `POST` | `/api/studies/join` | `{ inviteCode }` | `JoinStudyResponse` (`{ message, studyTitle }`) | `Home.tsx` / `JoinStudyModal.tsx` |
| 스터디 | `DELETE` | `/api/studies/{studyId}/members/{memberId}` | Path: `studyId`, `memberId` | `RemoveMemberResponse` (`{ message }`) | `Home.tsx` / `ManageMembersModal.tsx` |
| 스터디 | `DELETE` | `/api/studies/{studyId}` | Path: `studyId` | `void` (`204`) | `Home.tsx` |
| 과제 | `GET` | `/api/assignments/my-assignments` | - | `MyAssignmentItem[]` | `Home.tsx` |
| 과제 | `GET` | `/api/assignments/leader` | - | `LeaderAssignmentItem[]` | `Home.tsx` |
| 과제 | `POST` | `/api/assignments/{studyId}` | `{ title, content, dueDate }` | `CreateAssignmentResponse` (`{ message, assignmentId, dueDate }`) | `Home.tsx` / `ManualAssignmentModal.tsx` |
| 과제 | `POST` | `/api/assignments/generate-ai` | `{ topic, difficulty, additionalRequest }` | `GenerateAIAssignmentResponse` (`{ title, content, modelAnswer }`) | `AIAssignmentModal.tsx` |
| 과제 | `POST` | `/api/assignments/{studyId}/confirm-ai` | `{ title, content, modelAnswer, dueDate }` | `CreateAssignmentResponse` | `AIAssignmentModal.tsx` |
| 과제 | `POST` | `/api/assignments/{studyId}/submit/{assignmentId}` | `{ content }` | `SubmitAssignmentResponse` (`{ submissionId, message }`) | `Home.tsx` / `SubmitAssignmentModal.tsx` |
| 과제 | `POST` | `/api/assignments/submissions/{submissionId}/grade` | `{ score, feedback }` | `GradeSubmissionResponse` (`{ message }`) | `Home.tsx` / `SubmissionListModal.tsx` |
| 과제 | `GET` | `/api/assignments/{studyId}/submissions/{assignmentId}` | Path: `studyId`, `assignmentId` | `AssignmentSubmissionItem[]` | `assignmentAPI.ts`에 정의됨 (현재 미호출) |
| 채팅 | `GET` | `/api/chat/{studyId}/history` | Path: `studyId` | `ChatMessageItem[]` | `ChatPanel.tsx` |

### 4.2 실시간 통신 (WebSocket / STOMP)

- **연결 엔드포인트**: `http://localhost:9090/ws-stomp` (SockJS)
- **구독 경로 (Subscribe)**: `/topic/study/{studyId}`
  - 수신 메시지(`ChatMessageItem`): `{ id: number, studyId: number, sender: string, message: string, timestamp: string }`
- **발행 경로 (Publish)**: `/app/chat/{studyId}`
  - 송신 페이로드: `{ sender: string, message: string }`

### 4.3 주요 프론트엔드 데이터 구조

- **클라이언트 세션 (`sessionStorage["user"]`)**:
  ```ts
  type AuthUser = {
      id: number;
      name: string;
      createdAt: string;
  };
  ```
- **스터디 (`my-app/src/types/study.ts`)**:
  ```ts
  type StudyParticipant = { id: number; name: string };
  type Study = {
      id: number;
      name: string;
      role: string; // "스터디장" | "스터디원"
      description?: string;
      inviteCode?: string;
      creatorName?: string;
      participants?: StudyParticipant[];
  };
  ```
- **과제 (`my-app/src/types/assignment.ts`)**:
  ```ts
  type Assignment = {
      id: number;
      studyId: number;
      title: string;
      content: string;
      due: string;
      status: "제출완료" | "미제출" | "마감";
      submittedContent?: string;
      submittedAt?: string;
      score?: number | null;
      feedback?: string | null;
      gradedAt?: string | null;
      modelAnswer?: string | null;
  };
  ```
- **제출물 (`my-app/src/types/submission.ts`)**:
  ```ts
  type Submission = {
      submissionId: number;
      memberId: number;
      memberName: string;
      content: string;
      submittedAt: string;
      score?: number | null;
      feedback?: string | null;
  };
  ```
- **할 일 (`my-app/src/types/todo.ts`)**:
  ```ts
  type Todo = { id: number; text: string; checked: boolean };
  ```

---

## 5. 현재 미연동 / 미사용 항목 현황

- **정적(하드코딩) 데이터**: `Home.tsx`의 `todos` (HeroSection TO DO LIST), `notices` (공지사항), `schedules` (다가오는 일정).
- **미구현 UI 액션**: `Sidebar.tsx` 하단의 `설정` 버튼.
- **미사용 컴포넌트/파일**: `ActivitySection.tsx`, `TodoSection.tsx`, `index.css`, `App.css`, `assignmentAPI.ts`의 `getAssignmentSubmissions`.
