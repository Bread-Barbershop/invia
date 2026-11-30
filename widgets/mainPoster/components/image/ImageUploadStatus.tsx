import { Loader2 } from 'lucide-react';

interface Props {
  preparing: boolean;
  error: string | null;
}

/**
 * 사진 준비(디코드·리사이즈·인코딩) 진행/실패를 패널 안에서 바로 알려준다.
 * 큰 사진을 골랐을 때 화면이 멈춘 것처럼 보이지 않도록, 실패했을 때는
 * 토스트가 사라진 뒤에도 남는 안내 문구를 함께 보여준다.
 */
export const ImageUploadStatus = ({ preparing, error }: Props) => {
  if (preparing) {
    return (
      <p
        role="status"
        aria-live="polite"
        className="flex items-center gap-1.5 text-xs text-text-tertiary"
      >
        <Loader2 aria-hidden="true" className="size-3.5 animate-spin" />
        사진을 준비하는 중이에요…
      </p>
    );
  }

  if (error) {
    return (
      <p role="alert" className="text-xs leading-5 text-[#D92D20]">
        {error}
      </p>
    );
  }

  return null;
};
