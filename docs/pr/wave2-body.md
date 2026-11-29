## 인쇄·PDF 저장: 초대장을 종이로 그대로 옮길 수 있게 (야간 Wave 2)

기존에는 초대장을 인쇄(Ctrl+P)하면 ① 사이트 UI와 음악 컨트롤이 같이 인쇄되고 ② 스크롤 등장 애니메이션 때문에 **화면에 보이지 않던 블록 8개가 빈 채로** 인쇄되며 ③ 접힌 인터뷰 본문은 아예 빠졌고 ④ 호스트가 인쇄를 시작할 진입점이 없었습니다. 하객 화면과 같은 초대장을 A4 인쇄용으로 다시 그리는 `/print` 화면과 `@media print` 레이아웃을 추가했습니다.

### Before / After

| 항목 | Before | After |
|---|---|---|
| 인쇄 진입점 | 없음 (호스트가 브라우저 인쇄 단축키를 알아야 함) | 링크·QR 공유 모달 → **`인쇄·PDF로 저장`** (새 탭 `/print`) |
| 인쇄 결과 화면 | 화면 UI 그대로: 음악 버튼·INVIA 푸터·본문 버튼·파티클 | 인쇄 바 숨김, 초대장 본문만 A4 세로 430px 컬럼으로 |
| 스크롤 등장 블록 | `opacity: 0`인 블록 **8/9개가 빈 페이지로 인쇄** | 인쇄 시 모두 `opacity: 1`로 고정 |
| 접힌 내용 | "인터뷰 더 읽어보기" 본문 누락 | 인쇄 전 `aria-expanded="false"` 블록을 자동으로 펼침 |
| 페이지 분할 | 블록·사진이 페이지 경계에서 잘림 | 블록 단위 `break-inside: avoid`, 사진·표 잘림 방지, 제목 뒤 분할 방지 |
| 배경/사진 색상 | 브라우저 기본 설정에 따라 배경색이 빠짐 | `print-color-adjust: exact`로 배경·사진 색 유지 |
| 인쇄 타이밍 | 폰트·이미지 로딩 전에 인쇄 창이 떠 빈 칸 | 웹폰트·이미지 준비(최대 4초) 후 인쇄 창 |

### 변경 내용
- **새 라우트** `app/guest/[id]/print/page.tsx`, `app/i/[code]/print/page.tsx`: 하객 화면과 동일한 초대장 렌더러를 그대로 사용하고 인쇄 바만 얹음(noindex). 짧은 링크 `/i/<code>`와 데이터 ID 링크 `/guest/<id>` 모두 지원하며 `?to=<그룹>` 파라미터를 유지합니다.
- **`app/guest/[id]/print/invitationPrint.css`**: `@page A4 portrait`, 화면 전용 UI 숨김, 스크롤 애니메이션 고정, 페이지 분할 규칙, 색상 보존.
- **`prepareInvitationPrint.ts`**: 접힌 블록 펼치기(최대 20개, 한 버튼 1회) → 웹폰트·이미지 대기(타임아웃 4초) → 한 프레임 대기 후 인쇄.
- **`components/molecules/link-share/buildPrintUrl.ts`**: 공유 링크 → 인쇄 링크 변환(`/guest/x`, `/i/code`, `?to=` 지원, 그 외 경로는 링크 미노출).
- **`LinkShareModal`**: `인쇄·PDF로 저장` 진입점(A4 종이 초대장·현장 안내용) 추가.

### 검증
- Jest: `buildPrintUrl` 5, `PrintInvitationAction` 2, `PrintInvitationActions` 3, `prepareInvitationPrint` 5 (총 15, 모두 통과) · 기존 `LinkShareModal` 테스트 9 통과
- ESLint: 변경 파일 error 0
- CI `Frontend Gate` · Vercel 프리뷰 실동작/인쇄 PDF: 아래 검증 결과에 추가
- 오픈 PR 17건과 파일 충돌 0건(`git merge-tree`)

### 범위 밖(의도적으로 하지 않은 것)
- 저장 데이터·하객 화면 로직은 건드리지 않았습니다(같은 렌더러를 재사용). 계좌·RSVP 등 서버 쓰기 없음.
- 인쇄 전용 편집(재단선·도련, 앞/뒤 2면 모아찍기)은 후속 작업으로 남겼습니다(IDEA-13 확장).

<!-- REPORT-LINKS -->

🤖 Generated with 야간 Wave 2 작업
