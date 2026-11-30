# 팀 회의실

브라우저에서 회의와 에이전트 검토 흐름을 살펴보는 독립형 데모입니다. **현재 모든 기록은 열린 페이지의 메모리에만 존재하며 새로고침하거나 페이지를 닫으면 사라집니다.** 기기에 저장하거나 다른 팀원과 공유하지 않습니다. 데이터베이스 연결과 인증도 구현되어 있지 않습니다.

## 새 팀에서 설치

1. 회의실 화면의 템플릿 다운로드 링크에서 `meeting-room-template.zip`을 받아 압축을 풉니다. `meeting-room/`과 숨김 폴더 `.github/workflows/`가 함께 있습니다. 숨김 파일 표시를 켜고 **두 폴더 모두** 새 GitHub 저장소의 루트에 올립니다. 기존 프로젝트에 추가할 때도 같은 경로를 유지합니다. GitHub 웹 업로드에서 숨김 폴더가 빠진다면 Git으로 추가하거나 `.github/workflows/meeting-room-pages.yml`을 직접 만듭니다.
2. `meeting-room/site/room-config.js`에서 팀 이름과 예시 에이전트의 이름, 담당자, 역할을 바꿉니다. 화면과 파일은 공개되므로 비밀번호나 개인 정보를 넣지 마세요.
3. GitHub 저장소 Settings → Pages → Build and deployment에서 Source를 **GitHub Actions**로 설정합니다. 기본 설정은 저장소의 기본 브랜치를 배포합니다. 다른 소스 브랜치를 사용하려면 Settings → Secrets and variables → Actions → Variables의 `MEETING_ROOM_PAGES_BRANCH`에 정확한 브랜치 이름을 지정하고 그 브랜치에 워크플로와 회의실 파일을 둡니다. 선택된 소스 브랜치의 회의실 파일 또는 워크플로 변경을 push하면 사이트가 Pages 루트에 배포됩니다. 같은 저장소의 다른 Pages 워크플로는 결과를 서로 덮어쓸 수 있습니다.

수동 실행(`workflow_dispatch`)은 GitHub에서 워크플로 파일이 **기본 브랜치에도 존재할 때만** 사용할 수 있습니다. Actions → Meeting Room Pages → Run workflow에서 배포 소스 브랜치를 선택하세요. 선택한 브랜치가 위 변수 또는 기본 브랜치와 다르면 배포 작업은 건너뜁니다. 워크플로가 별도 소스 브랜치에만 있다면 해당 브랜치에 변경을 push해 배포합니다.

## 사용하기

회의실에서 Google Meet 주소와 안건을 등록하고, 회의 후 원문을 가져옵니다. 요약을 작성한 뒤 사람이 검토하고 결정과 인사이트를 기록할 수 있습니다. 설정 화면에서 이름, 담당자, 역할과 캐릭터를 입력해 에이전트를 추가합니다. 에이전트 상태는 담당자가 직접 바꿉니다. 이 모든 변경은 페이지를 새로 열면 초기화됩니다.

[Tactiq 공식 확장 프로그램](https://tactiq.io/)을 사용한다면 회의가 끝난 후 전사 내용을 TXT로 직접 다운로드하고 회의실의 가져오기 기능으로 선택하거나 내용을 붙여넣습니다. [Tactiq의 TXT 다운로드 안내](https://help.tactiq.io/en/articles/9784666-how-to-download-your-tactiq-meeting-transcript)를 참고하세요. 확장 프로그램과 전사 가능 여부는 브라우저 및 회의 서비스 지원 범위를 확인하세요. Tactiq에서 자동 전송되지는 않습니다.

## 나중에 저장소 연결하기

`site/store.js`의 `createStore()`는 메모리 전용 구현입니다. 같은 파일의 `createSupabaseStore()`는 향후 구현을 위한 빈 인터페이스로, 현재 호출하면 미구현 오류를 냅니다. 설정 화면의 연결 안내도 상태 설명이며 정보를 저장하거나 서버에 접속하지 않습니다. 실제 저장, 인증, 접근 제어 및 팀 공유는 추후 직접 구현해야 합니다.

저장소 인터페이스의 비동기 `init`, `listEvents`, `appendEvent` 계약은 `store.js`의 주석을 참고하세요. 이벤트 형태는 `{ id, meetingId, type, payload, createdAt, actorId, sequence }`입니다. 같은 이벤트 ID로 재시도하면 중복 생성하지 않아야 합니다. 기존 화면이 기대하는 이벤트와 순서를 유지하면서 데이터베이스 어댑터를 구현하고, 인증과 권한 정책을 별도로 설계해야 합니다. 현재 데모에는 이전할 영구 데이터가 없습니다.

화면에서 사용하는 이벤트와 주요 `payload` 필드는 다음과 같습니다. `sourceId`는 원문 payload의 `id`, `summaryId`는 요약 payload의 `id`를 참조합니다.

| type | payload |
| --- | --- |
| `meeting.created` | `title`, `url` |
| `agent.added` | `id`, `name`, `owner`, `role`, `avatar` |
| `agent.status` | `agentId`, `status` |
| `source.added` | `id`, `text`, `label` |
| `summary.added` | `id`, `sourceId`, `agentId`, `text` |
| `review.added` | `summaryId`, `status`, `note` |
| `outcome.added` | `summaryId`, `kind`, `text` |

## 파일 구성

- `site/`: 정적 화면, 예시 설정, 메모리 저장소 및 연결 인터페이스
- `site/transcript.js`: 수동 전사 입력 처리
- `site/connection-settings.js`: 연결 상태 안내
- `package.mjs`: Pages 게시물과 독립 템플릿의 명시적 파일 목록
- `../.github/workflows/meeting-room-pages.yml`: 선택한 소스 브랜치의 Pages 배포
