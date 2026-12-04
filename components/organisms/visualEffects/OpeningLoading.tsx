export function OpeningLoading() {
  return (
    <div className="absolute inset-0 z-10 flex items-end justify-center bg-[#f7f3ed] p-8">
      <progress
        aria-label="오프닝을 불러오는 중"
        className="h-1 w-32 accent-[#65534a]"
      />
    </div>
  );
}
