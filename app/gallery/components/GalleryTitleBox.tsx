function GalleryTitleBox() {
  return (
    <section className="relative z-30 w-fit rounded-4xl border border-white/30 bg-white/15 p-8 text-left shadow-[inset_4px_4px_18px_rgb(0_0_0_/_8%),inset_-4px_-4px_18px_rgb(255_255_255_/_75%)] backdrop-blur-md max-xl:sr-only">
      <p lang="en" className="hidden text-2xl font-medium xl:block">
        Invitation Designs
      </p>
      <h1 className="text-[64px] leading-none font-black">
        초대장 갤러리
      </h1>
      <p className="mt-4 hidden text-2xl font-medium xl:block">
        다양한 디자인을 둘러보고 원하는 초대장으로 시작할 수 있어요.
      </p>
    </section>
  );
}

export default GalleryTitleBox;
