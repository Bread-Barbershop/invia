import { X } from 'lucide-react';

type Props = {
  label: string;
  onClick: () => void;
};

export function CircleCloseButton({ label, onClick }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-black/5 transition-colors hover:bg-black/10 focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      <X
        size={20}
        strokeWidth={1.5}
        aria-hidden="true"
        className="text-[#252522]"
      />
    </button>
  );
}
