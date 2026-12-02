import {
  customShareTitle,
  titleFromSavedInvitation,
} from '@/shared/utils/invitationTitle';

const FOLDER_NAME_SUFFIX = / - \d{4}년 \d{2}월 \d{2}일 \d{2}시 \d{2}분$/;
const COPY_SUFFIX = /\s*\(복사본\)$/;

export async function resolveDashboardTitle(
  folderName: string,
  shareTitle: string | undefined,
  loadSavedData: () => Promise<unknown>
): Promise<string> {
  const trimmed = folderName.trim();
  let remaining = trimmed;
  let copyCount = 0;

  // 생성 시각과 '(복사본)'이 앞뒤 어느 순서로 붙어 있든 모두 벗겨 원래 폴더 기준명을 복원한다.
  while (true) {
    const withoutDate = remaining.replace(FOLDER_NAME_SUFFIX, '').trim();
    if (withoutDate !== remaining) {
      remaining = withoutDate;
      continue;
    }

    const copyMatch = remaining.match(COPY_SUFFIX);
    if (copyMatch) {
      copyCount += 1;
      remaining = remaining
        .slice(0, remaining.length - copyMatch[0].length)
        .trim();
      continue;
    }

    break;
  }

  const baseName = remaining;
  const copySuffix =
    copyCount > 0 ? Array.from({ length: copyCount }, () => '(복사본)').join(' ') : '';
  // Drive가 만든 "초대장" 폴더만 본문에서 제목을 찾는다. 사용자가 붙인 이름은 그대로 쓴다.
  const isGeneratedName = baseName === '초대장';

  if (baseName && !isGeneratedName) {
    return copySuffix ? `${baseName} ${copySuffix}` : baseName;
  }

  const title =
    customShareTitle(shareTitle) ||
    titleFromSavedInvitation(await loadSavedData());
  if (!title) {
    // 본문을 읽을 수 없는 복사본은 24시간제 폴더명 대신 "초대장 (복사본)"으로 보여 준다.
    if (copySuffix) return `${baseName} ${copySuffix}`.trim();
    return trimmed || '제목 없는 초대장';
  }

  return copySuffix ? `${title} ${copySuffix}` : title;
}
