import { PenLine } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

import { getInvitationTemplates } from '@/shared/data/invitationTemplates/catalog';
import { SHOWCASE_PHOTOS } from '@/shared/data/showcaseImages';
import { templateImageUrl } from '@/shared/utils/media/templateMedia';

import styles from '../../mobile/mobileEditor.module.css';

import start from './EmptyCanvasGuide.module.css';

const images = [
  SHOWCASE_PHOTOS.gardenBouquet,
  templateImageUrl('19a599e05cf8d34ade5f4bb5.webp'),
  SHOWCASE_PHOTOS.gardenWalk,
];

export default function EmptyCanvasGuide({
  onChoosePoster,
  onCreatePoster,
  invitationType,
}: {
  onChoosePoster: () => void;
  onCreatePoster?: () => void;
  invitationType?: string;
}) {
  const inline = Boolean(invitationType);
  const posters = invitationType
    ? getInvitationTemplates(invitationType).slice(0, 2)
    : [];
  const photos =
    posters.length === 2
      ? posters.map(p => p.posterImage)
      : inline
        ? images.slice(0, 2)
        : images;
  const mobile = Boolean(onCreatePoster);
  return (
    <section
      className={inline ? start.inline : styles.welcome}
      data-cover-welcome={mobile && !inline ? '' : undefined}
      aria-labelledby="welcome-title"
    >
      <div className={mobile && !inline ? start.entry : undefined}>
        <div className={inline ? start.pair : styles.prints} aria-hidden="true">
          {photos.map(name => (
            <Image
              key={name}
              alt=""
              width={120}
              height={inline ? 260 : 156}
              unoptimized
              src={name}
            />
          ))}
        </div>
        <h2 id="welcome-title">
          {inline
            ? '표지를 더해 볼까요?'
            : mobile
              ? '첫 장을 만들어 볼까요?'
              : '표지부터 골라볼까요?'}
        </h2>
        <p>
          {inline ? (
            '작성한 내용은 그대로 두고 표지만 바꿀 수 있어요.'
          ) : mobile ? (
            <>
              사진 한 장과 짧은 문장으로
              <br />
              우리만의 초대장을 시작해 보세요.
            </>
          ) : (
            <>
              마음에 드는 디자인을 고르고
              <br />
              사진과 문구로 우리 이야기를 담아 보세요.
            </>
          )}
        </p>
        {onCreatePoster ? (
          <div className={start.actions}>
            <button type="button" onClick={onChoosePoster}>
              표지 고르기
            </button>
            <button type="button" onClick={onCreatePoster}>
              <PenLine size={16} aria-hidden="true" />
              직접 만들기
            </button>
          </div>
        ) : (
          <button type="button" onClick={onChoosePoster}>
            포스터 선택하기
          </button>
        )}
        {!inline && <Link href="/gallery">갤러리에서 먼저 둘러보기</Link>}
      </div>
    </section>
  );
}
