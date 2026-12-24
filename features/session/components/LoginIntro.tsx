import Image from 'next/image';

import InviaSimpleLogo3d from '@/shared/assets/logo/invia-simple-logo-3d.png';

interface LoginIntroProps {
  /** 화면에서는 h1, 창 안에서는 h2로 쓴다. */
  as?: 'h1' | 'h2';
  titleId?: string;
}

// 로그인 화면과 로그인 창이 같은 로고·제목·안내를 보여 준다.
function LoginIntro({ as: Heading = 'h2', titleId }: LoginIntroProps) {
  return (
    <>
      <Image
        src={InviaSimpleLogo3d}
        alt=""
        width={88}
        height={88}
        className="block h-[88px] w-[88px] shrink-0"
        priority
      />

      <div className="flex flex-col items-center gap-2 text-center">
        <Heading
          id={titleId}
          className="text-[20px] font-semibold leading-[1.4] text-[#171717]"
        >
          Invia 로그인
        </Heading>
        <p className="text-[14px] leading-[1.5] text-black/60">
          Google 계정으로 로그인하고
          <br />
          초대장을 만들어 보세요.
        </p>
      </div>
    </>
  );
}

export default LoginIntro;
