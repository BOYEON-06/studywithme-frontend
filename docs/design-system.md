# StudyWithMe (SwitMe) Design System

본 문서는 `studywithme-frontend`의 프론트엔드 전체 UI/UX 리뉴얼을 위한 디자인 시스템 기준 문서입니다.  
**Notion**과 **Linear** 스타일의 **미니멀한 모노톤 + 정제된 포인트 컬러**를 기반으로 하며, 불필요한 장식을 배제하고 정보의 위계와 가독성에 집중합니다.

---

## 1. 디자인 컨셉 & 원칙

- **컨셉**: Notion / Linear 스타일의 미니멀한 모노톤 워크스페이스 (필요 시 다크/모노톤 대비 요소 활용)
- **명확한 시각적 위계**: 굵기, 크기, 명도 대비만으로 계층을 구분하고 과도한 그라데이션이나 원색 남용을 지양합니다.
- **절제된 포인트**: 메인 포인트 컬러(`#2563EB`)는 핵심 CTA 버튼, 활성 상태, 포커스 링 등 시선을 유도해야 하는 요소에만 제한적으로 사용합니다.
- **여백과 호흡**: 넉넉한 패딩과 일관된 간격(4px/8px 배수)으로 답답하지 않은 레이아웃을 유지합니다.
- **CSS 적용 기준**: 현재 프로젝트는 별도 CSS 프레임워크 없이 일반 CSS(`Home.css`, `Login.css`)를 사용하므로, 아래 토큰을 CSS Custom Properties(`:root`)로 정의해 일관되게 적용합니다.

---

## 2. 컬러 팔레트 (Color Tokens)

### 2.1 핵심 컬러 (Core Palette)

| 용도 | 토큰명 | HEX | 설명 |
| --- | --- | --- | --- |
| 페이지 배경 | `--bg-canvas` | `#F9FAFB` | 전체 앱 및 대시보드 기본 배경 |
| 카드 / 서피스 | `--bg-surface` | `#FFFFFF` | 카드, 모달, 사이드바 등 콘텐츠 컨테이너 배경 |
| 서브 서피스 | `--bg-subtle` | `#F3F4F6` | 입력창 배경, 호버 상태, 보조 영역 |
| 메인 포인트 | `--color-primary` | `#2563EB` | 주요 액션 버튼, 활성 탭/배지, 링크, 포커스 |
| 메인 포인트 호버 | `--color-primary-hover` | `#1D4ED8` | Primary 버튼 호버 상태 |
| 메인 포인트 연한 배경 | `--color-primary-soft` | `#EFF6FF` | 선택된 항목 배경, 정보 배지 배경 |
| 기본 텍스트 | `--text-primary` | `#111827` | 제목, 본문 핵심 텍스트 |

### 2.2 모노톤 보조 텍스트 & 보더 (Neutral Scale)

| 용도 | 토큰명 | HEX | 설명 |
| --- | --- | --- | --- |
| 보조 텍스트 | `--text-secondary` | `#4B5563` | 설명 문구, 메타 정보, 부제목 |
| 캡션 / 비활성 텍스트 | `--text-muted` | `#6B7280` | 날짜, 라벨, placeholder, 보조 캡션 |
| 기본 보더 | `--border-default` | `#E5E7EB` | 카드, 입력창, 구분선 |
| 은은한 보더 | `--border-subtle` | `#F3F4F6` | 리스트 항목 간 내부 구분선 |
| 다크 모노톤 서피스 | `--bg-dark-surface` | `#111827` | 다크 대비 영역(코드 블록, 강조 배지, 다크 툴팁 등) |

### 2.3 시맨틱 컬러 (Semantic Status)

상태 배지, 알림, 유효성 검사 등 의미 전달에만 사용합니다.

| 상태 | 텍스트 (`--color-*`) | 배경 (`--bg-*`) | 사용 예 |
| --- | --- | --- | --- |
| 성공 (Success) | `#15803D` | `#F0FDF4` | `제출완료`, 실시간 연결됨 |
| 경고 (Warning) | `#B45309` | `#FFFBEB` | `미제출`, 마감 임박 |
| 위험 / 오류 (Danger) | `#B91C1C` | `#FEF2F2` | `마감`, 삭제/제외 액션, 오류 알림 |

---

## 3. 타이포그래피 (Typography)

### 3.1 폰트 패밀리

- **기본 폰트**: `"Pretendard", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`
- **코드 / 모노스페이스**: `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`

### 3.2 위계 (Type Scale)

| 레벨 | 용도 | 크기 (`font-size`) | 굵기 (`font-weight`) | 행간 (`line-height`) | 자간 (`letter-spacing`) |
| --- | --- | --- | --- | --- | --- |
| **Display / Page Title** | 페이지 상단 제목, 로그인 타이틀 | `28px` (`1.75rem`) ~ `32px` (`2rem`) | `700` (Bold) | `1.25` | `-0.025em` |
| **Section Heading (H2)** | 모달 제목, 주요 섹션 타이틀 | `20px` (`1.25rem`) | `600` (SemiBold) | `1.35` | `-0.02em` |
| **Card Title (H3)** | 카드 헤더, 리스트 그룹 제목 | `16px` (`1rem`) | `600` (SemiBold) | `1.4` | `-0.015em` |
| **Body (Default)** | 본문, 과제 설명, 입력값, 버튼 | `14px` (`0.875rem`) | `400` / `500` | `1.6` | `-0.01em` |
| **Body Small** | 리스트 보조 설명, 테이블 셀 | `13px` (`0.8125rem`) | `400` / `500` | `1.5` | `-0.005em` |
| **Caption / Label** | 날짜, 상태 배지, 폼 라벨, 메타 정보 | `12px` (`0.75rem`) | `500` / `600` | `1.4` | `0em` |

---

## 4. 공통 레이아웃 & 스타일 규칙

### 4.1 라운딩 (Border Radius)

- **카드 / 모달 (`rounded-xl` 기준)**: `12px` (`border-radius: 12px`)
- **입력창 / 버튼 / 내부 박스 (`rounded-lg`)**: `8px` (`border-radius: 8px`)
- **배지 / 칩 / 태그 (`rounded-full` 또는 `rounded-md`)**: `9999px` (Pill) 또는 `6px`

### 4.2 그림자 (Elevation / Shadows)

과한 그림자 대신 얇은 보더(`1px solid #E5E7EB`)와 결합된 부드러운 그림자를 사용합니다.

- **카드 기본 (`--shadow-card`)**: `0 1px 2px rgba(17, 24, 39, 0.04), 0 4px 12px rgba(17, 24, 39, 0.03)`
- **카드 호버 (`--shadow-card-hover`)**: `0 4px 16px rgba(17, 24, 39, 0.06)`
- **모달 / 플로팅 패널 (`--shadow-modal`)**: `0 12px 32px rgba(17, 24, 39, 0.10), 0 2px 6px rgba(17, 24, 39, 0.04)`

### 4.3 패딩 & 간격 (Spacing)

4px / 8px 그리드 시스템을 따릅니다.

- **카드 내부 패딩**: `24px` (컴팩트 카드 최소 `20px`)
- **모달 내부 패딩**: `28px` (헤더/본문/액션 간격 `20px`)
- **페이지 외곽 여백**: `32px` (모바일/좁은 화면 `20px`)
- **카드 간 그리드 간격 (`gap`)**: `20px` ~ `24px`
- **폼 요소 간격**: `16px`

---

## 5. 주요 컴포넌트 표준 규격

### 5.1 카드 (`.content-card`, `.study-modal`)
- 배경 `#FFFFFF`, 보더 `1px solid #E5E7EB`, 라운드 `12px` (`rounded-xl`), 패딩 `24px`, 부드러운 그림자(`--shadow-card`).
- 헤더 영역(`card-title-row`)은 `margin-bottom: 16px`로 본문과 명확히 분리합니다.

### 5.2 버튼 (Buttons)
- **Primary Button**: 배경 `#2563EB`, 텍스트 `#FFFFFF`, 높이 `40px`, 좌우 패딩 `16px`, 라운드 `8px`, `font-weight: 600`.
- **Secondary / Ghost Button**: 배경 `#FFFFFF` 또는 `#F3F4F6`, 보더 `1px solid #E5E7EB`, 텍스트 `#111827`.
- **Danger Button**: 배경 `#FEF2F2`, 보더 `1px solid #FECACA`, 텍스트 `#B91C1C` (또는 강조 삭제 시 배경 `#DC2626`, 텍스트 `#FFFFFF`).

### 5.3 입력 필드 (Inputs & Textareas)
- 배경 `#FFFFFF`, 보더 `1px solid #E5E7EB`, 라운드 `8px`, 패딩 `10px 14px`, 텍스트 `#111827`, placeholder `#6B7280`.
- 포커스 시 보더 `#2563EB` 및 `box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12)` 적용.

### 5.4 상태 배지 (Status Badges)
- 높이 `24px`, 좌우 패딩 `10px`, 라운드 `9999px`, `font-size: 12px`, `font-weight: 600`.
- 시맨틱 컬러 조합(성공/경고/위험)을 사용합니다.
