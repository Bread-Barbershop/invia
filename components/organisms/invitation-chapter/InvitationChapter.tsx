import {
  inheritsSectionStyle,
  resolveSectionStyle,
  supportsSectionStyle,
} from '@/shared/data/sectionStyles';

import styles from './invitationChapter.module.css';
import {
  resolveSectionTitleColor,
  SectionTitleColorContext,
} from './SectionTitleColorContext';

import type { ReactNode } from 'react';

export function getCollectionStyle(props: unknown): unknown {
  return props && typeof props === 'object' && 'collectionStyle' in props
    ? props.collectionStyle
    : undefined;
}

export function getBlockSectionStyle(props: unknown) {
  return props && typeof props === 'object' && 'sectionStyle' in props
    ? resolveSectionStyle(props.sectionStyle)
    : undefined;
}

export function getBlockTitleColor(props: unknown) {
  return props && typeof props === 'object' && 'titleColor' in props
    ? resolveSectionTitleColor(props.titleColor)
    : undefined;
}

export default function InvitationChapter({
  titleColor,
  ...props
}: ChapterProps & { titleColor?: unknown }) {
  return (
    <SectionTitleColorContext.Provider
      value={resolveSectionTitleColor(titleColor)}
    >
      <ChapterSurface {...props} />
    </SectionTitleColorContext.Provider>
  );
}

type ChapterProps = {
  children: ReactNode;
  collectionStyle?: unknown;
  component: string;
  sectionStyle?: unknown;
  defaultStyle?: unknown;
};

function ChapterSurface({
  children,
  collectionStyle,
  component,
  sectionStyle,
  defaultStyle,
}: ChapterProps) {
  const inheritsStyle = inheritsSectionStyle(component);
  const style =
    resolveSectionStyle(sectionStyle) ??
    (inheritsStyle ? resolveSectionStyle(defaultStyle) : undefined);
  if (style) {
    if (style === 'plain' || !supportsSectionStyle(component))
      return <>{children}</>;
    return (
      <section className={styles.surface} data-section-style={style}>
        {children}
      </section>
    );
  }

  // Existing saved invitations retain their original collection styling.
  const supported =
    typeof collectionStyle === 'string' &&
    /^showcase-(?:[0-9]|1[0-9]|2[0-4])$/.test(collectionStyle);
  if (!supported || !inheritsStyle) return <>{children}</>;
  return (
    <section
      className={styles.chapter}
      data-design={collectionStyle}
      data-component={component}
    >
      {children}
    </section>
  );
}
