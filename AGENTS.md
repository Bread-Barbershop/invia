# Frontend — AI Agent 가이드 (SSOT)

이 문서는 `frontend` 프로젝트에서 작업하는 모든 AI 코딩 에이전트(Claude Code / Codex / Gemini CLI / Antigravity)의 루트 지침입니다.

---

## 🚀 CI 검증 및 작업 루프 원칙 (핵심)

1. **무거운 CI 검증은 GitHub Actions에 위임**
   - 로컬에서 전체 빌드·전체 테스트·전체 린트 등 무거운 검증 명령을 매번 임의로 실행하지 않습니다.
   - 로컬에서는 수정한 파일에 대한 최소한의 검증만 수행하고, 검증 게이트(Gate)는 **GitHub Actions CI(`Frontend Gate`)**에 전적으로 맡깁니다.

2. **CI 관측 기반의 점진적 수정 루프 (Observe & Iterate)**
   - 코드를 푸시하거나 PR을 생성한 후, **AI 에이전트는 터미널 CLI(`gh pr checks`, `gh run view`, `gh run watch`)로 CI 진행 상황과 실패 로그를 직접 관측**합니다.
   - CI에서 에러가 발생하면 로그를 분석하여 원인을 진단하고, 필요한 수정을 거쳐 재푸시한 뒤 최종 결과를 다시 관측하는 루프를 반복합니다.

3. **브랜치 및 머지 정책**
   - 개발 흐름: `작업 브랜치(feat/*, fix/*, chore/*)` → `dev` → `main(배포)`.
   - `main` 브랜치로는 직접 PR을 올릴 수 없으며, 오직 `dev` 브랜치를 통해서만 머지됩니다 (CI 단에서 자동 차단).
   - 머지는 GitHub Merge Queue를 통해 순차적·안정적으로 자동 병합됩니다.

---

## 🛠️ 테스트 및 코드 컨벤션

- 테스트 가이드 상세: `.agents/rules/test-code-guide.md`
- Next.js 타입 검사는 별도 `tsc --noEmit` 대신 `npm run build` 단계에서 Next.js 내부 컴파일러가 전체 타입 게이트 역할을 수행합니다.
- Node/Jest 환경에서 Tiptap HTML 변환 시 `tiptapJsonToHtmlUniversal` 유틸리티를 사용합니다.

## 템플릿 미디어 관리

- 공개 템플릿에 추가하거나 교체하는 표지, 본문 사진, 일러스트, 배경음악 등 모든 미디어는 `teambred.official@gmail.com` 계정으로 [팀 Google Drive](https://drive.google.com/drive/folders/1sDysC5qitHrpbARhPuoiGHoZqiQfhsij)에 업로드합니다. 원본과 변환본은 Git에 커밋하지 않고 코드와 템플릿 JSON에는 Drive 링크나 파일 ID만 남깁니다.
- 공개용으로 제작한 파일만 링크 보기 권한으로 공유합니다. 고객이 올린 개인 파일은 기존 초대장별 권한과 저장 경로를 유지합니다.
- [미디어 등록 방법](./docs/showcase-photos.md)에 따라 로그인 없이 원본과 링크를 확인하고 표지 렌더링, 본문 표시, 음원 재생과 구간 요청을 검증합니다. 이미 저장된 초대장과 호환되도록 기존 곡 ID는 유지합니다.
