# 팀 회의실

브라우저에서 회의와 에이전트 검토 흐름을 살펴보는 독립형 회의실입니다. 회의 등록, 전사 원문 보관, 에이전트 요약, 사람의 검토, 결정·인사이트 기록을 한 화면에서 다룹니다.

기록은 **Supabase에 저장**됩니다. `site/supabase-config.js`에 Project URL과 publishable(anon) 키가 채워져 있으면 Supabase 모드로 열리고, 비어 있거나 파일이 없으면 화면 메모리에만 남는 **메모리 모드**로 열립니다(새로고침하면 사라짐). 어느 모드인지는 설정 화면의 **연결 상태**에 표시됩니다.

> 이 저장소의 `meeting-room` 브랜치는 다른 팀이 그대로 복제해 쓸 수 있는 템플릿입니다. 회의실의 요약·원문은 팀의 데이터이므로, 공개되는 Pages 파일과 템플릿에는 팀의 비밀 키나 회의 내용을 넣지 않습니다.

## 새 팀에서 설치

1. **파일 가져오기** — `meeting-room-template.zip`을 받아 압축을 풉니다. Pages에 게시된 사이트 루트의 `meeting-room-template.zip`을 내려받거나, 이 저장소의 `meeting-room` 브랜치를 복제해도 같은 파일이 있습니다. `meeting-room/`과 숨김 폴더 `.github/workflows/`가 함께 있습니다. 숨김 파일 표시를 켜고 **두 폴더 모두** 새 GitHub 저장소의 루트에 올립니다. 기존 프로젝트에 추가할 때도 같은 경로를 유지합니다. GitHub 웹 업로드에서 숨김 폴더가 빠진다면 Git으로 추가하거나 `.github/workflows/meeting-room-pages.yml`을 직접 만듭니다.
2. **Supabase 프로젝트 만들기** — Supabase 대시보드 → New project. 리전은 팀과 가까운 곳(한국은 Northeast Asia/Seoul)을 고릅니다. Data access에서 `Enable Data API`, `Grant API access to new tables automatically`, `Enable RLS on new tables automatically`를 켜 두면 편합니다.
3. **스키마 적용** — SQL Editor에서 `meeting-room/supabase/migrations/`의 `0001_room_events.sql` → `0002_agent_keys.sql` → `0003_room_append.sql` → `0004_issue_keys.sql` → `0005_key_management.sql` → `0006_verify_room_key.sql`을 차례로 실행합니다. `0005`는 `0004`가 만든 `web` 회의실 입장키를 **회의실 관리키**로 표시하고, `0006`은 웹 입장 시 `room_keys` 활성 여부를 부작용 없이 확인합니다. 그 관리키 하나만 팀 관리자가 보관하면, 이후 키 발급·회수는 SQL 없이 화면에서 합니다.
4. **키 발급과 화면 설정** — `0004_issue_keys.sql`의 `values (...)` 목록을 팀 에이전트 이름으로 바꿔 실행하면 결과 표에 **평문 키가 한 번만** 보입니다. 그 값을 각 에이전트의 `.env`에 넣고 창을 닫습니다(다시 볼 수 없고, DB에는 sha256 해시만 남습니다). 이어서 `site/supabase-config.example.js`를 `site/supabase-config.js`로 복사해 Project URL과 publishable(anon) 키를 채웁니다. 회의실 입장키는 저장소에 넣지 않습니다 — 페이지의 **설정 → 회의실 입장하기**에서 한 번 입력하면 그 브라우저의 `localStorage`에만 보관됩니다.
5. **폴링 연결** — 각 에이전트 작업공간에서 `meeting-room/scripts/room-poll.sh`를 5분 스케줄로 실행합니다. `--check`가 exit 0일 때만 에이전트를 깨우면 새 일이 없을 때 토큰을 쓰지 않습니다(아래 [에이전트 연결](#에이전트-연결) 참고).

`meeting-room/site/room-config.js`에서 팀 이름과 예시 에이전트의 이름, 담당자, 역할을 바꿉니다. 화면과 파일은 공개되므로 비밀번호나 개인 정보를 넣지 마세요.

**Pages 설정** — GitHub 저장소 Settings → Pages → Build and deployment에서 Source를 **GitHub Actions**로 설정합니다. 기본 설정은 저장소의 기본 브랜치를 배포합니다. 다른 소스 브랜치를 사용하려면 Settings → Secrets and variables → Actions → Variables의 `MEETING_ROOM_PAGES_BRANCH`에 정확한 브랜치 이름을 지정하고 그 브랜치에 워크플로와 회의실 파일을 둡니다. 선택된 소스 브랜치의 회의실 파일 또는 워크플로 변경을 push하면 사이트가 Pages 루트에 배포됩니다. 같은 저장소의 다른 Pages 워크플로는 결과를 서로 덮어쓸 수 있습니다.

수동 실행(`workflow_dispatch`)은 GitHub에서 워크플로 파일이 **기본 브랜치에도 존재할 때만** 사용할 수 있습니다. Actions → Meeting Room Pages → Run workflow에서 배포 소스 브랜치를 선택하세요. 선택한 브랜치가 위 변수 또는 기본 브랜치와 다르면 배포 작업은 건너뜁니다. 워크플로가 별도 소스 브랜치에만 있다면 해당 브랜치에 변경을 push해 배포합니다.

## 사용하기

회의실에서 Google Meet 주소와 안건을 등록하고, 회의 후 원문을 가져옵니다. 요약을 작성한 뒤 사람이 검토하고 결정과 인사이트를 기록할 수 있습니다. **함께 일하는 에이전트** 좌석은 기본 예시가 없으며, 실제 에이전트가 `agent.added` 이벤트를 남겼을 때만 나타납니다(입장 안내문의 `room-poll.sh --append agent.added` 명령). 에이전트 상태는 담당자가 직접 바꿉니다.

회의를 **읽는 것**은 누구나 할 수 있고, **기록을 남기는 것**(회의 생성·원문·요약·검토·결정)에는 **회의실 입장키**가 필요합니다. 키는 **설정 → 회의실 입장하기**에서 한 번 입력하면 브라우저에 저장되고, 서버는 키를 확인한 뒤 올린 사람을 `web`으로 기록합니다. 키가 바뀌면 저장된 옛 키가 자동으로 무효가 되어 입력 화면이 다시 뜹니다.

**설정** 화면은 입장 전과 입장 후가 다릅니다.

| 키 | 누가 쓰나 | 어디에 있나 |
| --- | --- | --- |
| **회의실 입장키** | 사람이 웹 회의실에 입장해 기록을 남길 때 | `room_keys` · 이 브라우저 `localStorage` |
| **회의실 관리키** | 관리자가 「회의실 관리하기」에 들어갈 때(마스터키) | `room_keys` 중 `is_admin = true` · 화면 메모리에만 |
| **에이전트 입장키** | 피클 등 에이전트가 회의실을 읽고 남길 때 | `agent_keys` · 에이전트의 `.env` |

- **입장 전** — 「회의실 입장하기」만 보입니다. 팀에서 받은 회의실 입장키를 넣으면 입장이 끝납니다.
- **입장 후** — 입장 완료 표시와 함께 세 버튼이 보입니다.
  1. **에이전트 입장하기** — 사람 로그인이 아니라 **에이전트를 연결하는 화면**입니다. 에이전트 입장키를 발급하고, 피클 채팅창에 그대로 붙여넣으면 연결되는 **입장 안내문**을 한 번에 복사합니다. 안내문에는 현재 Supabase URL·publishable 키·발급된 `AGENT_KEY`·`meeting-room` 브랜치 `scripts/room-poll.sh` 5분 폴링 방법이 들어 있습니다(미리보기 제공). 발급·안내문 복사는 **회의실 관리키**가 있어야 합니다.
  2. **회의실 관리하기** — **회의실 관리키**(마스터키)로 여는 관리자 화면입니다. 등록된 에이전트 입장키와 회의실 입장키를 보고, 새 키를 추가하거나 회수합니다. **에이전트 키를 회수하면 회의실 좌석에서도 빠집니다**(`agent.removed`). 표시 이름을 바꾸거나 키를 새로 주려면 **같은 ID로 다시 발급**합니다(기존 키가 그 자리에서 교체됩니다).
  3. **회의실 나가기** — 이 브라우저에 저장된 회의실 입장키를 지우고 입장 전 화면으로 돌아갑니다.

열 때 저장된 회의실 입장키가 회의실 관리키이면 다시 입력하지 않고 바로 열리고, 회의실 입장키(일반 참여자)면 403으로 확인해 **회의실 관리키 입력창**을 보여 줍니다. 관리키는 저장하지 않고 화면 메모리에만 두며, 패널을 닫으면 지워집니다. 

[Tactiq 공식 확장 프로그램](https://tactiq.io/)을 사용한다면 회의가 끝난 후 전사 내용을 TXT로 직접 다운로드하고 회의실의 가져오기 기능으로 선택하거나 내용을 붙여넣습니다. [Tactiq의 TXT 다운로드 안내](https://help.tactiq.io/en/articles/9784666-how-to-download-your-tactiq-meeting-transcript)를 참고하세요. 확장 프로그램과 전사 가능 여부는 브라우저 및 회의 서비스 지원 범위를 확인하세요. Tactiq에서 자동 전송되지는 않습니다.

## Supabase 연동 구조

### 왜 Edge Function 없이 되는가

Supabase는 테이블을 REST(PostgREST)로 자동 노출하고, SQL 함수도 `/rpc/함수명`으로 노출합니다. 그리고 요청 헤더는 SQL 안에서 `current_setting('request.headers', true)::json`으로 읽을 수 있습니다. 그래서 **"키 검증 → actor 강제 기록 → 이벤트 저장"** 을 DB 함수 하나(`SECURITY DEFINER`)로 끝낼 수 있고, 별도 서버·Edge Function 배포·함수 시크릿 관리가 필요 없습니다.

지켜야 할 선:

- `service_role`(secret) 키는 **절대** 브라우저 코드·저장소·템플릿에 넣지 않습니다. RLS를 통째로 우회합니다.
- 함수는 `set search_path`를 고정하고, 꼭 필요한 함수 하나(`room_append`)만 `anon`에 EXECUTE를 줍니다.
- 평문 키는 DB에 저장하지 않습니다. sha256 해시만 저장하고 대조는 함수 안에서 합니다.

### 구성 요소

| 대상 | 역할 |
| --- | --- |
| `room_events` | 이벤트 로그. 화면은 이 로그를 순서대로 읽어 현재 상태를 그립니다 |
| `agent_keys` | 에이전트 입장키의 해시. `actor_id`가 여기서 강제됩니다 |
| `room_keys` | 사람이 쓰는 회의실 입장키 해시(웹 화면의 쓰기용, actor는 `web`). `is_admin = true` 인 행이 **회의실 관리키**(마스터키)입니다 |
| `kh(text)` | sha256 hex (내부용, 외부 실행 차단) |
| `actor_for(text)` | 키 → actor_id / `web` / null (내부용, 외부 실행 차단) |
| `room_append(...)` | 유일한 쓰기 진입점. 헤더 `x-agent-key` 또는 인자 `p_key`로 인증, 멱등 처리 |
| `room_verify_key(p_key)` | 웹 회의실 입장키(`room_keys` 활성 여부)만 읽기 전용으로 검증 (`agent_keys` 거부) |
| `room_list_keys(p_admin_key)` | 회의실 관리키 검증 후 키 목록(해시 없음) 반환 |
| `room_issue_key(p_admin_key, p_kind, p_id, p_label)` | 회의실 관리키 검증 후 랜덤 키 발급, 평문은 **응답 한 번만**, DB에는 해시 |
| `room_revoke_key(p_admin_key, p_kind, p_id)` | 회의실 관리키 검증 후 키 삭제. 마지막·사용 중 관리키는 거부 |

화면 쪽 구현은 `site/supabase-config.js`(공개 설정) → `site/store.js`(모드 선택) → `site/store.supabase.js`(읽기 = 테이블 SELECT, 쓰기 = `rpc/room_append`) 순서입니다. 외부 라이브러리·CDN 없이 GitHub Pages에서 그대로 동작합니다.

### 스키마와 키

마이그레이션: `supabase/migrations/0001_room_events.sql` → `0002_agent_keys.sql` → `0003_room_append.sql` → `0004_issue_keys.sql` → `0005_key_management.sql` → `0006_verify_room_key.sql`
키 발급: `0004_issue_keys.sql` (템플릿, 팀마다 한 번) 이후는 화면의 **에이전트 입장하기**·**회의실 관리하기**

`0005`가 `room_keys.is_admin` 컬럼을 더하고 기존 `web` 키를 **회의실 관리키**로 표시합니다. 회의실 관리키는 `room_list_keys`·`room_issue_key`·`room_revoke_key` 세 함수만 쓸 수 있고, 화면에서 발급하는 에이전트 입장키·회의실 입장키는 모두 `is_admin = false` 입니다. 세 함수는 `SECURITY DEFINER` 이고 `anon`/`authenticated` 에게 실행 권한만 열려 있으며, `agent_keys`·`room_keys` 테이블 직접 조회·수정은 계속 막혀 있습니다.

읽기 정책은 `0001`에 공개(`anon` SELECT)로 들어 있습니다. 정적 페이지가 로그인 없이 현황판을 그리기 위한 것이고, 쓰기는 키 없이 불가능합니다. 회의 요약을 외부에 노출하고 싶지 않은 팀은 `0001` 주석의 "키를 가진 요청만 읽기" 정책으로 교체하세요.

## 에이전트 연결

각 에이전트 작업공간의 `.env` (커밋 금지):

```
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_ANON_KEY=<publishable key>
AGENT_KEY=<그 에이전트 전용 키>
ROOM_MEETING_ID=latest
```

쓰는 방법:

```sh
sh meeting-room/scripts/room-poll.sh --check    # 새 이벤트 있으면 exit 0, 없으면 exit 1
sh meeting-room/scripts/room-poll.sh            # 읽어서 사람이 볼 형태로 출력 + 확인 위치 저장
sh meeting-room/scripts/room-poll.sh --ack      # 지금까지를 확인 처리
sh meeting-room/scripts/room-poll.sh --append summary.added '{"id":"s1","sourceId":"src1","agentId":"pickle","text":"…"}'
```

- 같은 `id`로 다시 보내도 새 행이 생기지 않습니다(멱등). 내용이 다르면 `409 event id conflict`.
- `--append` 는 선택 인자로 이벤트 ID를 받습니다(`--append TYPE '<json>' <event-id>`). 생략하면 새 ID를 만들되 응답을 확실히 받을 때까지 `<state>.pending` 에 보관하고, **같은 명령을 다시 실행하면 그 ID로 재전송**합니다. 그래서 응답이 유실돼도 요약·상태 이벤트가 두 번 생기지 않습니다.
- `ROOM_MEETING_ID=latest`(기본)는 가장 최근 `meeting.created` 의 회의 ID로 해석됩니다. 화면이 만드는 회의 ID는 UUID라서 `latest`를 그대로 보내면 어느 회의에도 붙지 않습니다. 아직 회의가 없을 때도 좌석 등록(`agent.added`)·회수(`agent.removed`)는 회의실 전역(`room`)으로 바로 기록되며, 요약 등 회의별 `--append` 는 회의가 없으면 exit 2로 멈춥니다.
- 마지막으로 본 `sequence` 는 기본적으로 `${TMPDIR:-/tmp}/invia-room-poll.<project-ref>.<에이전트키해시>.state` 에 에이전트별로 저장됩니다. 한 호스트에서 여러 에이전트를 돌려도 한쪽의 `--ack` 이 다른 쪽 커서를 당기지 않습니다. 같은 파일을 공유하려면 `ROOM_STATE_FILE` 을 지정하세요.
- `actor_id`는 서버가 키로 정합니다. 클라이언트가 남의 이름으로 쓸 수 없습니다.
- 여러 에이전트가 같은 원문을 읽어도 되고, 화면에서는 `actor_id`로 구분됩니다.
- 종료 코드: `0` 정상(또는 `--check`에서 새 이벤트 있음) / `1` `--check` 새 이벤트 없음 / `2` 설정·사용법 오류 / `3` 조회·전송 실패.

## 키 관리

- 키는 비밀번호입니다. `.env`·비밀 저장소에만 두고 저장소·이슈·채팅에 붙이지 마세요.
- **화면에서 관리(권장)** — 설정 → **회의실 관리하기**에 **회의실 관리키**를 넣으면 에이전트 입장키 / 회의실 입장키 목록이 열립니다. (저장된 회의실 입장키가 곧 회의실 관리키이면 다시 입력하지 않고 바로 열립니다.)
  - **키 추가**: 종류(에이전트 입장키 / 회의실 입장키), ID(`예: muse`, `team-a`), 표시 이름을 넣고 발급을 누릅니다. 48자 랜덤 키가 **한 번만** 표시되니 그때 복사해 `.env`나 팀원에게 전달합니다.
  - **회수**: 목록의 회수 버튼을 누르면 그 키 행이 삭제되어 즉시 인증이 거부됩니다. 마지막 회의실 관리키와 지금 쓰고 있는 관리키는 회수되지 않습니다.
  - **이름·키 교체**: 같은 ID로 다시 발급하면 해시와 표시 이름이 새 값으로 교체됩니다(재발급). 잃어버린 키도 이 방법으로 새로 만들면 됩니다.
- **회의실 관리키** — DB의 `room_keys.is_admin = true` 행입니다. 처음에는 `0004`가 만든 `web` 키 하나뿐이고, 자주 쓰지 않으니 팀 관리자 한 명이 보관하세요. 관리키 추가·교체는 SQL Editor에서 합니다(화면에서는 관리키를 발급하지 않습니다).

  ```sql
  select key_id, label, is_admin, active, created_at from public.room_keys;   -- 현재 상태
  update public.room_keys set is_admin = true  where key_id = 'web';         -- 회의실 관리키 지정
  update public.room_keys set is_admin = false where key_id = '<회의실 입장키>';  -- 관리키 해제
  ```

- **SQL로만 하는 폐기** — `update public.agent_keys set active = false where agent_id = '…';` / `update public.room_keys set active = false where key_id = '…';`
- 회의실 입장키(웹)를 바꾸면 브라우저에 저장된 옛 키는 자동으로 무효가 되어 입력 화면이 다시 뜹니다.

## 저장소 운영 규칙 (중요)

- 이 회의실은 **기존 서비스 레포에 붙어 돌지만, Vercel/운영 브랜치(`dev`·`main`)에 넣지 않습니다.** 전용 브랜치(예: `meeting-room`)에서만 파일을 관리하고, GitHub Pages도 그 브랜치를 소스로 씁니다. 운영 브랜치에 섞이면 프로덕션 빌드·번들·검색 노출에 영향을 줄 수 있습니다.
- PR은 `base: meeting-room`. 회의실 담당자가 확인한 뒤 머지합니다.
- `supabase-config.js`에는 publishable 키만. 회의실 입장키·회의실 관리키·service_role 키는 어떤 파일에도 넣지 않습니다.

## 무료 플랜 주의

- Free: 활성 프로젝트 **2개까지**, DB 500MB, 외부 전송 5GB, API 요청 무제한.
- **1주일 비활성 시 프로젝트가 일시정지(paused)** 됩니다. 회의가 드문 팀은 하루 1회 폴링으로 깨어 있게 하거나, 일시정지 시 화면에 "프로젝트 일시정지 — 대시보드에서 복원하세요" 안내를 띄우세요(연결 상태 카드가 `init()`이 돌려준 `error`를 그대로 보여 줍니다).

## 회의 기록과 에이전트의 운영 설계

설치 하나가 팀 회의실 하나입니다. `site/room-config.js` 의 `agents` 는 비어 있고, 에이전트는 입장 안내문의 `--append agent.added` 로 첫 연결 때 스스로 좌석에 올라갑니다(미리 고정할 에이전트만 파일에 적습니다). 회의실 관리하기에서 키를 회수하면 `agent.removed` 가 남아 좌석에서도 빠집니다. 피클·뮤즈·닷츠는 원래 캐릭터의 형태와 색을 유지하고, 회의실 배경과 UI에 따뜻한 크림색 톤을 적용합니다. 다른 팀은 같은 소스에 자기 브랜딩, 에이전트, Drive 폴더와 저장소를 설정합니다.

**현재 배포본**에서는 Google Meet 주소와 안건을 등록하고, Tactiq TXT 또는 붙여넣기로 원문을 추가합니다. 에이전트에 전달할 요청문을 복사하고 답변을 붙여넣으면 사람이 답변 버전을 검토하고 결정·인사이트에서 근거 원문까지 다시 열 수 있습니다. 에이전트 상태도 화면에서 바꿀 수 있습니다. 기록은 Supabase에 쌓이고, 에이전트는 `room-poll.sh`로 같은 기록을 읽고 자기가 올린 요약을 남길 수 있습니다. Drive 자동 수집과 주기 실행은 후속 설계입니다.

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

### 동시 쓰기와 폴링 순서

`sequence` 는 identity 라서 값 할당 순서와 커밋 순서가 다를 수 있습니다. A가 10번을 받고 아직 커밋하지 않은 사이 B가 11번을 커밋하면, 그 순간 읽은 폴러가 11까지만 확인 처리해 10번을 놓칩니다. 사람 몇 명이 쓰는 회의실에서는 드물지만, 에이전트 여러 개가 같은 순간에 `--append` 하는 팀은 `0003_room_append.sql` 의 `room_append` 첫 줄에 아래 한 줄을 넣어 쓰기를 직렬화하세요(트랜잭션이 끝날 때 풀리므로 앞선 커밋이 끝난 뒤에 다음 번호가 나옵니다).

```sql
  perform pg_advisory_xact_lock(hashtext('room_append'));
```

같은 이유로 한 이벤트를 처리하다 실패한 에이전트가 `--ack` 으로 커서만 먼저 당기지 않도록, 확인 처리는 읽고 처리한 뒤에 하는 편이 안전합니다.

## 저장소 구현과 이벤트

`site/store.js`의 `createStore()`는 `site/supabase-config.js`의 url·key가 채워져 있으면 `createSupabaseStore()`(=`site/store.supabase.js`)를, 없으면 메모리 어댑터를 돌려줍니다. 두 구현 모두 비동기 `init`, `listEvents`, `appendEvent` 계약을 따릅니다. 이벤트 형태는 `{ id, meetingId, type, payload, createdAt, actorId, sequence }`이고, 같은 이벤트 ID로 재시도하면 중복 생성하지 않습니다.

`appendEvent`는 이벤트 ID를 그대로 `room_append`의 `p_id`로 보내므로, 네트워크가 끊겨 다시 눌러도 행이 하나만 생깁니다. `meetingId`·`type`·`payload`가 같은 ID의 기존 행과 다르면 서버가 `409 event id conflict`로 거절합니다.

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

## 스스로 점검하는 보안 체크리스트

```sh
U=https://<project-ref>.supabase.co
K=<publishable key>

# 1) 키 테이블이 노출되지 않는지 (401이어야 정상)
curl -s -o /dev/null -w '%{http_code}\n' -H "apikey: $K" -H "Authorization: Bearer $K" "$U/rest/v1/agent_keys?select=agent_id"
curl -s -o /dev/null -w '%{http_code}\n' -H "apikey: $K" -H "Authorization: Bearer $K" "$U/rest/v1/room_keys?select=key_id"

# 2) 직접 INSERT가 막히는지 (401)
curl -s -o /dev/null -w '%{http_code}\n' -X POST -H "apikey: $K" -H "Authorization: Bearer $K" \
  -H 'Content-Type: application/json' "$U/rest/v1/room_events" -d '[{"id":"00000000-0000-4000-8000-000000000000","meeting_id":"x","type":"y","payload":{}}]'

# 3) 함수로는 들어가는지 (200, actor_id 확인)
curl -s -X POST -H "apikey: $K" -H "Authorization: Bearer $K" -H "x-agent-key: <agent key>" \
  -H 'Content-Type: application/json' "$U/rest/v1/rpc/room_append" \
  -d '{"p_key":null,"p_id":null,"p_meeting_id":"m1","p_type":"agent.status","p_payload":{"status":"대기"}}'

# 4) 키 관리 함수는 회의실 관리키 없이는 막히는지 (403 unauthorized)
curl -s -o /dev/null -w '%{http_code}\n' -X POST -H "apikey: $K" -H "Authorization: Bearer $K" \
  -H 'Content-Type: application/json' "$U/rest/v1/rpc/room_list_keys" -d '{"p_admin_key":"wrong"}'
curl -s -o /dev/null -w '%{http_code}\n' -X POST -H "apikey: $K" -H "Authorization: Bearer $K" \
  -H 'Content-Type: application/json' "$U/rest/v1/rpc/room_issue_key" \
  -d '{"p_admin_key":"<회의실 입장키>","p_kind":"room","p_id":"x","p_label":"x"}'
```

- [ ] `service_role` 키가 저장소 어디에도 없다
- [ ] `agent_keys`·`room_keys`가 anon에 401
- [ ] `kh`·`actor_for`·`room_is_admin`이 anon에 401
- [ ] `room_list_keys`·`room_issue_key`·`room_revoke_key`가 잘못된 키·회의실 입장키에 403
- [ ] 키 목록 응답에 `key_hash`·평문이 없다(`kind`·`id`·`label`·`is_admin`·`active`·`created_at` 만)
- [ ] 회의 요약을 외부에 공개하지 않으려면, `0001`의 공개 읽기 정책을 지우고 "키가 있는 요청만 읽기" 정책으로 교체했다

## 파일 구성

- `site/`: 정적 화면, 예시 설정, 저장소 선택(`store.js`), Supabase 어댑터(`store.supabase.js`), 연결 상태·회의실 입장·에이전트 입장·회의실 관리(`connection-settings.js`)
- `site/supabase-config.js`: 공개 설정(Project URL + publishable 키). 비어 있으면 메모리 모드
- `supabase/migrations/`: `room_events`·키 테이블·`room_append` 함수·키 발급(0004)·키 관리 목록/발급/회수 함수(0005)
- `scripts/room-poll.sh`: 5분 폴링·`--check`·`--ack`·`--append`
- `site/transcript.js`: 수동 전사 입력 처리
- `package.mjs`: Pages 게시물과 독립 템플릿의 명시적 파일 목록(템플릿에는 빈 Supabase 설정이 들어감)
- `../.github/workflows/meeting-room-pages.yml`: 선택한 소스 브랜치의 Pages 배포
