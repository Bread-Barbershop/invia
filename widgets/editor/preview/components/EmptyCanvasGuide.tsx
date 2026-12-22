import Image from 'next/image';
import Link from 'next/link';

import { SHOWCASE_PHOTOS } from '@/shared/data/showcaseImages';
import { templateImageUrl } from '@/shared/utils/media/templateMedia';

import styles from '../../mobile/mobileEditor.module.css';

const images = [
  SHOWCASE_PHOTOS.gardenBouquet,
  templateImageUrl('19a599e05cf8d34ade5f4bb5.webp'),
  SHOWCASE_PHOTOS.gardenWalk,
];

export default function EmptyCanvasGuide({
  onChoosePoster,
  compact = false,
}: {
  compact?: boolean;
  onChoosePoster: () => void;
}) {
  return (
    <section className={styles.welcome} aria-labelledby="welcome-title">
      <div>
        <div className={styles.prints} aria-hidden="true">
          {images.map(name => (
            <Image
              key={name}
              alt=""
              width={120}
              height={156}
              unoptimized
              src={name}
            />
          ))}
        </div>
        <h2 id="welcome-title">표지부터 골라볼까요?</h2>
        <p>
          마음에 드는 디자인을 고르고
          <br />
          사진과 문구로 우리 이야기를 담아 보세요.
        </p>
        <button type="button" onClick={onChoosePoster}>
          {compact ? '표지 고르기' : '포스터 선택하기'}
        </button>
        <Link href="/gallery">갤러리에서 먼저 둘러보기</Link>
      </div>
    </section>
  );
}
