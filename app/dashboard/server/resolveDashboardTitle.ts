import {
  customShareTitle,
  titleFromSavedInvitation,
} from '@/shared/utils/invitationTitle';

const FOLDER_NAME_SUFFIX = / - \d{4}년 \d{2}월 \d{2}일 \d{2}시 \d{2}분$/;
const COPY_SUFFIX = /(?:\s*\(복사본\))+$/;

export async function resolveDashboardTitle(
  folderName: string,
  shareTitle: string | undefined,
  loadSavedData: () => Promise<unknown>
): Promise<string> {
  const trimmed = folderName.trim();
  const copySuffix = trimmed.match(COPY_SUFFIX)?.[0].trim() ?? '';
  const nameWithoutCopy = copySuffix
    ? trimmed.slice(0, trimmed.length - copySuffix.length).trim()
    : trimmed;
  const baseName = nameWithoutCopy.replace(FOLDER_NAME_SUFFIX, '').trim();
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
