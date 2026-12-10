import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

import { BGM_LIST } from '@/components/organisms/bgm/data/bgmList';

import { SHOWCASE_INVITATIONS } from './showcaseInvitations';
import {
  buildShowcaseBgmData,
  getShowcaseBgmId,
  getShowcaseBgmItem,
  SHOWCASE_BGM,
} from './showcaseBgm';

const publicPath = (src: string) => join(process.cwd(), 'public', src);

describe('쇼케이스 템플릿 기본 배경음악', () => {
  it('모든 템플릿에 배경음악이 하나씩 배정되어 있고, 목록에 없는 곡·템플릿은 없다', () => {
    const templateIds = SHOWCASE_INVITATIONS.map(item => item.id);
    const mappedIds = Object.keys(SHOWCASE_BGM);

    expect(mappedIds.sort()).toEqual([...templateIds].sort());
    expect(new Set(mappedIds).size).toBe(mappedIds.length);

    const bgmIds = new Set(BGM_LIST.map(item => item.id));
    for (const templateId of templateIds) {
      const bgmId = getShowcaseBgmId(templateId);
      expect(bgmId).not.toBeNull();
      expect(bgmIds.has(bgmId!)).toBe(true);
    }
  });

  it('배경음악 목록의 모든 곡을 고르게 나눠 쓴다', () => {
    const usage = new Map<string, number>();
    for (const template of SHOWCASE_INVITATIONS) {
      const bgmId = getShowcaseBgmId(template.id)!;
      usage.set(bgmId, (usage.get(bgmId) ?? 0) + 1);
    }

    for (const bgm of BGM_LIST) {
      const count = usage.get(bgm.id) ?? 0;
      // 모든 곡이 여러 곳에서 쓰이고, 한 곡이 전체를 독점하지 않는다.
      expect({ id: bgm.id, count }).toMatchObject({
        id: bgm.id,
        count: expect.any(Number),
      });
      expect(count).toBeGreaterThanOrEqual(2);
      expect(count).toBeLessThanOrEqual(6);
    }
  });

  it('같은 카테고리 안에서도 서로 다른 곡을 쓴다', () => {
    const byType = new Map<string, Set<string>>();
    for (const template of SHOWCASE_INVITATIONS) {
      const bucket = byType.get(template.type) ?? new Set<string>();
      bucket.add(getShowcaseBgmId(template.id)!);
      byType.set(template.type, bucket);
    }

    for (const [type, bucket] of byType) {
      const templateCount = SHOWCASE_INVITATIONS.filter(
        item => item.type === type
      ).length;
      // 카테고리에 템플릿이 3개 이상이면 최소 3가지 곡을 섞어 단조롭지 않게 한다.
      expect({ type, distinct: bucket.size }).toMatchObject({ type });
      expect(bucket.size).toBeGreaterThanOrEqual(Math.min(templateCount, 3));
    }
  });

  it('배경음악 항목의 음원 파일이 저장소에 있고, 길이 표기가 맞다', () => {
    for (const bgm of BGM_LIST) {
      expect(bgm.src).toBe(`/audio/${bgm.title}.mp3`);
      expect(bgm.duration).toMatch(/^\d{2}:\d{2}$/);

      const filePath = publicPath(bgm.src);
      expect(existsSync(filePath)).toBe(true);
      if (existsSync(filePath)) {
        // 빈 파일이나 잘린 다운로드가 배포되지 않도록 최소 용량을 확인한다.
        expect(statSync(filePath).size).toBeGreaterThan(100_000);
      }
    }
  });

  it('템플릿으로 제작을 시작할 때 배정된 곡이 반복재생으로 미리 선택된다', () => {
    for (const template of SHOWCASE_INVITATIONS) {
      const item = getShowcaseBgmItem(template.id);
      expect(item).not.toBeNull();

      expect(buildShowcaseBgmData(template.id)).toEqual({
        selectedBgmId: item!.id,
        isLoop: true,
        volume: 0.2,
        userBgmTitle: null,
        userBgmDuration: null,
        userBgmFileId: null,
      });
    }
  });

  it('배정이 없는 템플릿은 배경음악 없이 시작한다', () => {
    expect(getShowcaseBgmId('showcase-unknown')).toBeNull();
    expect(getShowcaseBgmItem('showcase-unknown')).toBeNull();
    expect(buildShowcaseBgmData('showcase-unknown')).toMatchObject({
      selectedBgmId: null,
      isLoop: false,
    });
  });
});
