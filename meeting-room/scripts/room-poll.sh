#!/bin/sh
# room-poll.sh — 회의실 이벤트 폴링 (에이전트 쪽 5분 스케줄용)
#
#   sh room-poll.sh                 새 이벤트를 사람이 읽을 형태로 출력하고 마지막 위치를 저장
#   sh room-poll.sh --check         새 이벤트가 있으면 exit 0, 없으면 exit 1  ← 스케줄 조건용
#   sh room-poll.sh --ack           지금까지를 확인 처리(마지막 sequence 저장만)
#   sh room-poll.sh --append TYPE '{"...": "..."}'
#                                   에이전트 이름으로 이벤트 한 건 추가(RPC room_append)
#
# 환경 변수 (각 에이전트의 .env 에서 로드)
#   SUPABASE_URL        https://<project-ref>.supabase.co
#   SUPABASE_ANON_KEY   publishable(anon) 키  — 공개되어도 되는 키
#   AGENT_KEY           이 에이전트 전용 키. x-agent-key 헤더로 보내고, DB가 actor_id를 강제한다
#   ROOM_STATE_FILE     마지막으로 본 sequence 저장 위치 (기본: ${TMPDIR:-/tmp}/invia-room-poll.state)
#   ROOM_MEETING_ID     --append 에서 쓸 meeting_id (기본: latest)
#
# 동작 메모
#   · sequence 는 단조 증가하므로 "gt.<마지막>" 조회만 하면 새 이벤트만 온다(비용 일정).
#   · service_role(secret) 키는 절대 쓰지 않는다. 이 스크립트는 anon 키 + 에이전트 키만 쓴다.
#   · exit 코드: 0 정상(또는 --check 에서 새 이벤트 있음) / 1 --check 새 이벤트 없음 /
#                2 설정 누락·사용법 오류 / 3 조회·전송 실패

set -eu

URL=${SUPABASE_URL:-}
ANON=${SUPABASE_ANON_KEY:-}
AGENT_KEY=${AGENT_KEY:-}
STATE=${ROOM_STATE_FILE:-${TMPDIR:-/tmp}/invia-room-poll.state}
MEETING=${ROOM_MEETING_ID:-latest}
MODE=${1:-run}

die() { echo "$1" >&2; exit 2; }

[ -n "$URL" ] || die "SUPABASE_URL 이 필요합니다."
[ -n "$ANON" ] || die "SUPABASE_ANON_KEY 가 필요합니다."
[ -n "$AGENT_KEY" ] || die "AGENT_KEY 가 필요합니다."

BASE=$(printf '%s' "$URL" | tr -d '\n' | sed 's:/*$::')
LAST=0
[ -f "$STATE" ] && LAST=$(cat "$STATE" 2>/dev/null || echo 0)
case "$LAST" in ''|*[!0-9]*) LAST=0 ;; esac

TMP=$(mktemp "${TMPDIR:-/tmp}/invia-room-poll.XXXXXX") || exit 3
trap 'rm -f "$TMP"' EXIT

request() { # $1=method $2=url $3=body(optional)  → 응답 본문을 $TMP 에, HTTP 코드를 출력
  if [ -n "${3:-}" ]; then
    CODE=$(curl -sS -o "$TMP" -w '%{http_code}' -X "$1" \
      -H "apikey: $ANON" -H "Authorization: Bearer $ANON" \
      -H "x-agent-key: $AGENT_KEY" -H 'Content-Type: application/json' \
      "$2" -d "$3" 2>/dev/null) || CODE=000
  else
    CODE=$(curl -sS -o "$TMP" -w '%{http_code}' -X "$1" \
      -H "apikey: $ANON" -H "Authorization: Bearer $ANON" \
      -H "x-agent-key: $AGENT_KEY" -H 'Accept: application/json' \
      "$2" 2>/dev/null) || CODE=000
  fi
  printf '%s' "$CODE"
}

case "$MODE" in
  --append)
    TYPE=${2:-}
    PAYLOAD=${3:-}
    [ -n "$TYPE" ] || die "사용법: sh room-poll.sh --append <type> '<json payload>'"
    [ -n "$PAYLOAD" ] || PAYLOAD='{}'
    BODY=$(python3 - "$TYPE" "$MEETING" "$PAYLOAD" <<'PY'
import json, sys, uuid
t, m, p = sys.argv[1], sys.argv[2], json.loads(sys.argv[3])
print(json.dumps({"p_key": None, "p_id": str(uuid.uuid4()), "p_meeting_id": m, "p_type": t, "p_payload": p}))
PY
)
    CODE=$(request POST "$BASE/rest/v1/rpc/room_append" "$BODY")
    [ "$CODE" = "200" ] || { echo "이벤트 추가 실패: HTTP $CODE" >&2; head -c 400 "$TMP" >&2; exit 3; }
    python3 -c "import json,sys; d=json.load(open(sys.argv[1])); print(f\"#+{d['sequence']} [{d['type']}] actor={d['actor_id']}\")" "$TMP"
    exit 0
    ;;
  run|--check|--ack) ;;
  *) die "사용법: sh room-poll.sh [--check|--ack|--append <type> '<json>']" ;;
esac

CODE=$(request GET "$BASE/rest/v1/room_events?select=sequence,meeting_id,type,actor_id,created_at,payload&sequence=gt.$LAST&order=sequence.asc&limit=200")
if [ "$CODE" = "000" ] || [ -z "$CODE" ]; then
  echo "Supabase에 접속하지 못했습니다(네트워크·URL 확인)." >&2
  exit 3
fi
if [ "$CODE" != "200" ]; then
  echo "Supabase 조회 실패: HTTP $CODE" >&2
  head -c 400 "$TMP" >&2
  exit 3
fi

python3 - "$TMP" "$STATE" "$MODE" <<'PY'
import json, sys

rows_path, state_path, mode = sys.argv[1], sys.argv[2], sys.argv[3]
try:
    with open(rows_path, encoding='utf-8') as f:
        rows = json.load(f)
except Exception as e:
    print(f'응답을 해석하지 못했습니다: {e}', file=sys.stderr)
    raise SystemExit(3)

if not isinstance(rows, list):
    print('응답 형식이 예상과 다릅니다.', file=sys.stderr)
    raise SystemExit(3)

if not rows:
    raise SystemExit(1 if mode == '--check' else 0)

last = rows[-1].get('sequence', 0)

if mode == '--check':
    print(f'NEW_EVENTS={len(rows)} LAST_SEQUENCE={last}')
    raise SystemExit(0)

if mode == '--ack':
    with open(state_path, 'w', encoding='utf-8') as f:
        f.write(str(last))
    print(f'확인 처리: sequence {last} 까지')
    raise SystemExit(0)

for r in rows:
    payload = r.get('payload') or {}
    hint = ''
    for k in ('title', 'status', 'text', 'note', 'label'):
        if isinstance(payload.get(k), str) and payload[k].strip():
            hint = payload[k].strip().replace('\n', ' ')[:80]
            break
    print(
        f"#{r.get('sequence')} {r.get('created_at')} [{r.get('type')}] "
        f"meeting={r.get('meeting_id')} actor={r.get('actor_id') or '-'} {hint}"
    )

with open(state_path, 'w', encoding='utf-8') as f:
    f.write(str(last))
print(f'-- 마지막 확인 sequence: {last}')
PY
