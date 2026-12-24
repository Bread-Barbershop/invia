import {
  Bouquet,
  Constellation,
  FlowerSeal,
  OliveGarland,
} from '@/components/atoms/paper-ornament/PaperOrnament';

import styles from './MealMenuPreview.module.css';

import type { MealMenuStyle } from './mealMenuContent';

/** 그림 파일 대신 코드로 그리는 메뉴판 장식 */
export function MealMenuArt({ menuStyle }: { menuStyle: MealMenuStyle }) {
  switch (menuStyle) {
    case 'notebook':
      return <FlowerSeal className={styles.seal} />;
    case 'starlight':
      return (
        <>
          <Constellation kind="dipper" className={styles.stars} />
          <Constellation kind="cassiopeia" className={styles.stars} />
        </>
      );
    case 'olive':
      return (
        <>
          <OliveGarland className={styles.garland} />
          <OliveGarland className={styles.garland} />
        </>
      );
    case 'bouquet':
      return <Bouquet className={styles.flowers} />;
    default:
      return null;
  }
}
