function GalleryTitleBox({
  heading,
  description,
}: {
  heading: string;
  description: string;
}) {
  return (
    <section className="relative z-30 w-fit rounded-4xl border border-white/30 bg-white/15 p-8 text-left shadow-[inset_4px_4px_18px_rgb(0_0_0_/_8%),inset_-4px_-4px_18px_rgb(255_255_255_/_75%)] backdrop-blur-md max-xl:sr-only">
      <p lang="en" className="hidden text-2xl font-medium xl:block">
        Invitation Designs
      </p>
      <h1 className="text-[64px] leading-none font-black">{heading}</h1>
      <p className="mt-4 hidden text-2xl font-medium xl:block">{description}</p>
    </section>
  );
}

export default GalleryTitleBox;
