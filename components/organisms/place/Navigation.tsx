/* eslint-disable @next/next/no-img-element -- Tiny bundled app icons render faster without Next image optimization. */
import { AnimatePresence, motion, useIsPresent } from 'framer-motion';

import {
  openGoogleMap,
  openKakaoMap,
  openNaverMap,
  openTMap,
} from '@/app/api/place/navigation';
import { Button } from '@/components/atoms/button';
import { usePrefersReducedMotion } from '@/components/organisms/gallery/hooks/usePrefersReducedMotion';
import { useConfirm } from '@/shared/hooks/useConfirm';
import { cn } from '@/shared/utils/cn';
import { REVEAL_DURATION_SECONDS } from '@/shared/utils/motionSettings';

import {
  NAVIGATION_APPS,
  type NavigationApp,
  type NavigationAppId,
} from './navigationApps';

const NAVIGATION_BUTTON_CLASS =
  'h-auto min-h-[38px] w-full min-w-0 gap-1 px-1 py-2 shadow-btn-drop-black @max-[19rem]:flex-col @max-[19rem]:gap-0.5';
const NAVIGATION_ICON_CLASS =
  'block size-3.5 shrink-0 self-center object-contain align-middle';
const NAVIGATION_LABEL_CLASS =
  'text-center text-sm leading-tight break-keep text-text-tertiary';

interface Props {
  lat: number;
  lng: number;
  name: string;
  apps?: readonly NavigationApp[];
}

function AppButton({
  app,
  stacked,
  onClick,
}: {
  app: NavigationApp;
  stacked: boolean;
  onClick: () => void;
}) {
  const present = useIsPresent();
  return (
    <Button
      variant="bordered"
      size="sm"
      disabled={!present}
      aria-hidden={!present}
      className={cn(NAVIGATION_BUTTON_CLASS, stacked && 'flex-col gap-0.5')}
      onClick={onClick}
    >
      <img
        src={app.icon.src}
        alt=""
        width={14}
        height={14}
        decoding="async"
        className={NAVIGATION_ICON_CLASS}
      />
      <span className={NAVIGATION_LABEL_CLASS}>{app.label}</span>
    </Button>
  );
}

export function Navigation({ lat, lng, name, apps = NAVIGATION_APPS }: Props) {
  const { confirm } = useConfirm();
  const reduceMotion = usePrefersReducedMotion();
  const threeApps = apps.length === 3;

  const openNavigation = (type: NavigationAppId) => {
    switch (type) {
      case 'naver':
        openNaverMap(lat, lng, name);
        break;
      case 'kakao':
        openKakaoMap(lat, lng, name);
        break;
      case 'tmap':
        openTMap(lat, lng, name);
        break;
      case 'google':
        openGoogleMap(lat, lng);
        break;
    }
  };

  const handleNavigation = async (type: NavigationAppId) => {
    const pathname = window.location.pathname;
    const shouldConfirm = pathname.startsWith('/editor');

    if (!shouldConfirm) {
      openNavigation(type);
      return;
    }

    const isConfirm = await confirm({
      message: '편집 내역이 저장되지 않았습니다.\n길안내를 시작하시겠습니까?',
      variant: 'white',
      xPosition: 'center',
      yPosition: 'center',
    });

    if (isConfirm) {
      openNavigation(type);
    }
  };

  return (
    <div className="@container w-full min-w-0 space-y-1">
      <p className="font-bold text-center text-text-tertiary [[data-invitation-dark]_&]:text-white/85">길 안내</p>
      {/* 큰 글씨로 세 앱이 한 줄에 안 들어가면 마지막 버튼을 다음 줄에 배치한다. */}
      <div
        className={cn(
          'relative grid w-full gap-2',
          apps.length === 1 ? 'grid-cols-1' : 'grid-cols-2',
          threeApps && '@min-[17em]:grid-cols-3'
        )}
      >
        <AnimatePresence initial={false} mode="popLayout">
          {apps.map((app, index) => (
            <motion.div
              key={app.id}
              layout={reduceMotion ? false : 'position'}
              initial={reduceMotion ? false : { opacity: 0, scale: 0.9, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, scale: 0.9, y: 4 }}
              transition={{
                duration: reduceMotion ? 0 : REVEAL_DURATION_SECONDS,
                ease: 'easeOut',
              }}
              className={cn(
                'flex min-w-0',
                threeApps && index === 2 && 'col-span-2 @min-[17em]:col-span-1'
              )}
            >
              <AppButton
                app={app}
                stacked={threeApps}
                onClick={() => handleNavigation(app.id)}
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
