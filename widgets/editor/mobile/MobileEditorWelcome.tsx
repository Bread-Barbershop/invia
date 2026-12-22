import Image from 'next/image';
import Link from 'next/link';

import styles from './mobileEditor.module.css';

const images = ['garden-bouquet', 'garden-table', 'garden-walk'];

export default function MobileEditorWelcome({
  onChoose,
}: {
  onChoose: () => void;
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
              src={'/images/showcase/' + name + '.webp'}
            />
          ))}
        </div>
        <h2 id="welcome-title">표지부터 골라볼까요?</h2>
        <p>
          마음에 드는 디자인을 고르고
          <br />
          사진과 문구로 우리 이야기를 담아 보세요.
        </p>
        <button type="button" onClick={onChoose}>
          표지 고르기
        </button>
        <Link href="/gallery">갤러리에서 먼저 둘러보기</Link>
      </div>
    </section>
  );
}
