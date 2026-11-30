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

## 회의 기록과 에이전트의 운영 설계

설치 하나가 팀 회의실 하나입니다. 팀원은 자기 에이전트의 이름·담당자·역할을 등록합니다. 피클·뮤즈·닷츠는 원래 캐릭터의 형태와 색을 유지하고, 회의실 배경과 UI에 따뜻한 크림색 톤을 적용합니다. 다른 팀은 같은 소스에 자기 브랜딩, 에이전트, Drive 폴더와 저장소를 설정합니다.

**현재 배포본**에서는 Google Meet 주소와 안건을 등록하고, Tactiq TXT 또는 붙여넣기로 원문을 추가합니다. 에이전트에 전달할 요청문을 복사하고 답변을 붙여넣으면 사람이 답변 버전을 검토하고 결정·인사이트에서 근거 원문까지 다시 열 수 있습니다. 에이전트 상태도 화면에서 바꿀 수 있습니다. Supabase 연결부는 비워 두었고, 자동 수집과 주기 실행은 후속 설계입니다.

**연동 후 목표 흐름**

1. 팀원이 등록한 Google Meet에서 회의합니다. 기록 담당자가 Tactiq의 Google Drive 자동 저장을 켜 두면 회의 종료 후 전사가 `Tactiq Transcription` 폴더에 Google 문서로 생성됩니다. [Tactiq 자동 저장 설정](https://help.tactiq.io/en/articles/9643393-how-to-set-up-google-drive-integration)
2. 회의실 탭과 독립적으로 실행되는 작업이 팀에서 지정한 Drive 폴더의 새 문서와 수정된 문서를 찾습니다. Supabase에서만 대기 작업을 조회하려면 먼저 이 수집 단계가 문서 정보를 작업으로 등록해야 합니다. 한 팀의 회의가 적을 때는 스크립트 하나가 수집과 처리를 순서대로 맡아도 됩니다.
3. 피클이나 지정된 에이전트가 Drive 원문을 읽고 Supabase에 요약과 근거 발언, 인사이트, 결정 후보를 **검토 대기**로 기록합니다. 원문 본문은 Drive에 두고 Supabase에는 문서 ID·링크·수정 시각, 연결된 회의, 작성 에이전트, 요약 버전을 보관합니다. 검토자가 원문 링크를 열려면 해당 문서의 Drive 읽기 권한이 필요합니다.
4. 사람은 회의실에서 원문과 요약을 대조하고 결정 후보를 확정하거나 보완을 요청합니다. 확정 기록은 검토한 요약 버전을 가리킵니다. 같은 Meet 주소를 재사용하면 회의 일시 등으로 회차를 식별하고, 어느 안건인지 불분명할 때만 검토자가 선택합니다.

에이전트 작업 상태는 회의·에이전트별로 관리합니다. 예를 들어 `대기 → 처리 중 → 검토 대기 → 검토 완료`로 표시하고, 실패한 작업에는 마지막 시도와 오류를 남깁니다. 사람의 결정 승인은 요약 생성과 별도로 기록합니다. 여러 에이전트가 같은 원문을 읽을 수 있도록 작업은 **Drive 문서 ID + 원문 버전(또는 수정 시각) + 에이전트 ID**로 구분합니다. 같은 작업은 한 번만 처리하고 원문이 수정되면 기존 검토 기록을 보존한 채 새 요약 버전을 추가합니다.

### 5분 주기 조회와 비용

운영 제안은 스케줄러가 5분마다 셸 스크립트(`.sh`)를 한 번 실행하는 방식입니다. 스크립트는 새 전사나 처리할 작업이 있는지만 먼저 확인하고, 일이 있을 때만 모델을 호출합니다. 5분마다 조회 1회면 하루 288회, 30일 8,640회입니다. 에이전트 셋이 각각 따로 조회하면 30일 25,920회이므로, 한 작업이 공통으로 확인한 뒤 담당 에이전트에 넘기는 방식이 단순합니다.

| 항목 | 2026-11-30 확인 기준 |
| --- | --- |
| Supabase 조회 | Free 플랜의 Data API 요청 횟수는 무제한이며 DB 500 MB와 일반 외부 전송량 5 GB 등의 한도가 있습니다. 빈 작업 확인 시에는 작은 결과만 반환합니다. [Supabase 요금](https://supabase.com/pricing) |
| 스크립트 실행 | 켜 둔 PC의 cron에는 별도 스케줄러 이용료가 없고 PC가 꺼지거나 잠들면 실행도 멈춥니다. GitHub Actions의 공개 저장소 표준 호스팅 러너는 무료이며 비공개 저장소는 플랜의 포함 사용량을 확인해야 합니다. [GitHub Actions 과금](https://docs.github.com/en/billing/concepts/product-billing/github-actions) |
| GitHub Actions 예약 | 최소 간격은 5분이며 지연될 수 있습니다. 예약 워크플로는 저장소의 기본 브랜치에서만 실행되므로 INVIA의 독립 `meeting-room` 브랜치에서는 전용 자동화 저장소나 별도 스케줄러를 사용할 수 있습니다. [GitHub 예약 실행](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule) |
| 전사와 요약 | Tactiq 무료 플랜에는 월 10회 전사가 포함됩니다. 피클 등 에이전트의 모델 호출은 사용하는 서비스의 요금제와 한도를 따릅니다. [Tactiq 요금](https://tactiq.io/buy) |

실제 연결 시 각 팀은 자동화 실행 환경에 Drive 읽기 권한과 필요한 Supabase 쓰기 권한을 부여합니다. 자격 증명은 해당 환경에서 관리하고 공개되는 Pages 파일과 템플릿에는 팀의 회의 데이터나 비밀 키를 포함하지 않습니다.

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
