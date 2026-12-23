import { buildShowcaseInvitation } from '@/shared/data/buildShowcaseInvitation';
import { INVITATION_TEMPLATES } from '@/shared/data/invitationTemplates/catalog';
import { buildShowcaseBgmData } from '@/shared/data/showcaseBgm';
import type { ShowcaseInvitation } from '@/shared/data/showcaseInvitations';

/**
 * 쇼케이스 화면에 필요한 값만 서버에서 고른다.
 * 클라이언트 컴포넌트가 목록에서 직접 찾으면 템플릿 전체 데이터(약 110KB)가 번들에 실린다.
 */
export function buildShowcaseDocumentProps(source: ShowcaseInvitation) {
  const { name, posterImage, poster, colors } = INVITATION_TEMPLATES.find(
    item => item.id === source.id
  )!;

  return {
    ...buildShowcaseInvitation(source),
    design: { id: source.id, name: source.name, palette: source.palette },
    template: { name, posterImage, poster, colors },
    bgm: buildShowcaseBgmData(source.id),
  };
}

export type ShowcaseDocumentProps = ReturnType<
  typeof buildShowcaseDocumentProps
>;
