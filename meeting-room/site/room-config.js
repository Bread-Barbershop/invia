// 공개 파일입니다. 비밀 키나 개인 정보를 넣지 마세요.
export const roomConfig = {
  name: 'INVIA 회의실',
  hero: './assets/room.webp',
  // 기본 예시 에이전트는 두지 않습니다. 좌석은 실제 에이전트가 agent.added 이벤트를
  // 남겼을 때만 나타납니다(입장 안내문의 room-poll.sh --append agent.added 참고).
  // 팀에서 미리 고정해 두고 싶은 에이전트가 있을 때만 아래 배열에 추가하세요.
  agents: [],
};
