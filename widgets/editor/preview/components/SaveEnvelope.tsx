import styles from './SaveEnvelope.module.css';

export type SaveEnvelopeVariant = 'loading' | 'success' | 'fail';

/**
 * 저장 단계를 편지봉투로 보여 준다. 편집기에 들어올 때 보는
 * ScreenTransitionLoader의 봉투와 같은 선 그림이며, 상태 문구가 따로 있어 장식으로만 쓴다.
 */
export const SaveEnvelope = ({
  variant,
  hasPhotos = false,
}: {
  variant: SaveEnvelopeVariant;
  /** 사진을 올리는 동안에는 봉투에 넣는 카드에 사진 그림을 그린다. */
  hasPhotos?: boolean;
}) => (
  <svg
    // 완료 그림은 봉투가 닫혀 위쪽이 비므로 그만큼 잘라 가운데로 맞춘다.
    viewBox={variant === 'success' ? '0 28 96 72' : '0 0 96 96'}
    width="96"
    height={variant === 'success' ? 72 : 96}
    aria-hidden="true"
    focusable="false"
    data-save-envelope={variant}
    className={`${styles.envelope} ${styles[variant]}`}
  >
    <path className={styles.flapOpen} d="M8 42 48 14 88 42" />
    {variant !== 'success' && (
      <g className={styles.card}>
        <rect x="20" y="36" width="56" height="44" rx="3" />
        {hasPhotos ? (
          <>
            <circle cx="35" cy="46" r="3" />
            <path d="m27 62 12-11 8 7 8-9 14 13" />
          </>
        ) : (
          <path d="M34 48h28M40 55h16" />
        )}
      </g>
    )}
    <path d="M8 42v41a5 5 0 0 0 5 5h70a5 5 0 0 0 5-5V42L48 66Z" />
    {variant === 'success' && (
      <path className={styles.flapClosed} d="M8 42 48 68 88 42Z" />
    )}
    {variant !== 'loading' && (
      <g className={styles.badge}>
        <circle cx="83" cy="42" r="11" />
        <path
          d={
            variant === 'success'
              ? 'm78.5 42 3.2 3.2 5.8-6'
              : 'M83 37v5.5M83 47v.1'
          }
        />
      </g>
    )}
  </svg>
);
