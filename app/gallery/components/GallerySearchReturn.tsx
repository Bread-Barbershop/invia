'use client';

import { ArrowUp } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import styles from './GalleryMood.module.css';

export default function GallerySearchReturn() {
  const button = useRef<HTMLButtonElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const area = button.current?.closest<HTMLElement>('[data-gallery-scroll]');
    if (!area) return;
    let anchor = area.scrollTop;
    const scroll = () => {
      const top = Math.max(
        0,
        Math.min(area.scrollTop, area.scrollHeight - area.clientHeight)
      );
      if (top < 180 || top > anchor + 10) {
        setVisible(false);
        anchor = top;
      } else if (anchor - top >= 28) {
        setVisible(true);
        anchor = top;
      }
    };
    area.addEventListener('scroll', scroll, { passive: true });
    return () => area.removeEventListener('scroll', scroll);
  }, []);

  return (
    <button
      type="button"
      className={styles.back}
      data-visible={visible}
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      ref={button}
      onClick={event => {
        const area = event.currentTarget.closest<HTMLElement>(
          '[data-gallery-scroll]'
        );
        area?.scrollTo({ top: 0 });
        event.currentTarget.form?.focus({ preventScroll: true });
      }}
    >
      <ArrowUp size={15} aria-hidden="true" />
      다시 찾기
    </button>
  );
}
