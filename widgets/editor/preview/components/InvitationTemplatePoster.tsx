import Image, { type ImageProps } from 'next/image';

import type { InvitationTemplate } from '@/shared/data/invitationTemplates';

interface Props extends Pick<ImageProps, 'onLoad' | 'onError'> {
  template: Pick<InvitationTemplate, 'name' | 'posterImage' | 'poster'>;
  sizes?: string;
  /** 첫 화면에 바로 보이는 표지는 지연 로딩하지 않고 먼저 받는다. */
  priority?: boolean;
}

export default function InvitationTemplatePoster({
  template,
  sizes = '(max-width: 430px) 100vw, 430px',
  priority = false,
  onLoad,
  onError,
}: Props) {
  return (
    <Image
      src={template.posterImage}
      alt={`${template.name} 포스터 미리보기`}
      width={template.poster.width}
      height={template.poster.height}
      sizes={sizes}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      unoptimized
      onLoad={onLoad}
      onError={onError}
      className="block h-full w-full object-cover"
      draggable={false}
    />
  );
}
