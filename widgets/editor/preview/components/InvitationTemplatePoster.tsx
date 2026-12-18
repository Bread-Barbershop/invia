import Image, { type ImageProps } from 'next/image';

import type { InvitationTemplate } from '@/shared/data/invitationTemplates';

interface Props extends Pick<ImageProps, 'onLoad' | 'onError'> {
  template: InvitationTemplate;
  sizes?: string;
}

export default function InvitationTemplatePoster({
  template,
  sizes = '(max-width: 430px) 100vw, 430px',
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
      unoptimized
      onLoad={onLoad}
      onError={onError}
      className="block h-full w-full object-cover"
      draggable={false}
    />
  );
}
