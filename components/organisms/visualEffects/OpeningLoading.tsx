import styles from './OpeningLoading.module.css';

export function OpeningLoading() {
  return (
    <div className="absolute inset-0 z-10 flex items-end justify-center bg-[#f7f3ed] p-8">
      <div
        role="progressbar"
        aria-label="오프닝을 불러오는 중"
        className="h-1 w-32 overflow-hidden rounded-full bg-[#ded8cf]"
      >
        <span
          aria-hidden="true"
          className={`block h-full w-2/5 rounded-full bg-[#65534a] ${styles.segment}`}
        />
      </div>
    </div>
  );
}
