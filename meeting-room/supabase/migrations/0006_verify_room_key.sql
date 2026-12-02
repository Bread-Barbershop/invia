-- 0006_verify_room_key.sql
-- 브라우저에서 입력한 회의실 입장키가 활성 room_keys 인지 부작용 없이 확인한다.
--
-- 전제: 0001 ~ 0005 를 먼저 실행한 상태.
--  · agent_keys(에이전트 키)와 회수·비활성 키는 false 를 반환한다.
--  · 일반 참여자 키(is_admin=false)와 회의실 관리키(is_admin=true) 중 active 인 키만 true 를 반환한다.
--  · 평문이나 키 목록을 돌려주지 않는 읽기 전용 boolean 함수다.

create or replace function public.room_verify_key(p_key text)
returns boolean
language sql
stable
security definer
set search_path = public, extensions
as $f$
  select exists (
    select 1
      from public.room_keys
     where active is true
       and key_hash = public.kh(p_key)
  )
$f$;

revoke all on function public.room_verify_key(text) from public;
grant execute on function public.room_verify_key(text) to anon, authenticated;
