import { act, fireEvent, render, screen } from '@testing-library/react';
import { useSearchParams, type ReadonlyURLSearchParams } from 'next/navigation';

import { getInvitationTemplates } from '@/shared/data/invitationTemplates/catalog';
import { filterInvitationTemplates } from '@/shared/data/invitationTemplates/search';

import { GALLERY_CATEGORIES } from './galleryCategories';
import { moodSamples } from './GalleryMood';
import GallerySearchBar from './GallerySearchBar';

const mockReplace = jest.fn();

jest.mock('next/navigation', () => ({
  usePathname: () => '/gallery',
  useRouter: () => ({ replace: mockReplace }),
  useSearchParams: jest.fn(),
}));

function renderSearchBar(query = '') {
  jest
    .mocked(useSearchParams)
    .mockReturnValue(
      new URLSearchParams(query) as unknown as ReadonlyURLSearchParams
    );
  render(<GallerySearchBar />);
}

function lastReplaceHref() {
  const calls = mockReplace.mock.calls;
  const [href] = calls[calls.length - 1] ?? [];
  return new URL(String(href), 'https://invia.test');
}

describe('갤러리 검색 입력', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    mockReplace.mockClear();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('입력한 검색어를 잠시 뒤 주소에 반영한다', () => {
    renderSearchBar();

    fireEvent.change(screen.getByLabelText('템플릿 검색'), {
      target: { value: '꽃' },
    });
    expect(mockReplace).not.toHaveBeenCalled();

    act(() => {
      jest.advanceTimersByTime(300);
    });

    expect(lastReplaceHref().searchParams.get('q')).toBe('꽃');
    expect(mockReplace).toHaveBeenCalledWith('/gallery?q=%EA%BD%83', {
      scroll: false,
    });
  });

  it('보고 있던 분류와 source는 그대로 두고 검색어만 주소에 더한다', () => {
    renderSearchBar('category=birthday&source=shared');

    fireEvent.change(screen.getByLabelText('템플릿 검색'), {
      target: { value: '꽃' },
    });
    act(() => {
      jest.advanceTimersByTime(300);
    });

    const url = lastReplaceHref();
    expect(url.searchParams.get('category')).toBe('birthday');
    expect(url.searchParams.get('source')).toBe('shared');
    expect(url.searchParams.get('q')).toBe('꽃');
  });

  it('검색어 지우기 버튼을 누르면 주소에서 검색어를 빼고 바로 이동한다', () => {
    renderSearchBar('category=birthday&q=%EA%BD%83');

    fireEvent.click(screen.getByRole('button', { name: '검색어 지우기' }));

    expect(lastReplaceHref().searchParams.has('q')).toBe(false);
    expect(lastReplaceHref().searchParams.get('category')).toBe('birthday');
  });

  it('검색어 입력 후 엔터를 누르면 기다리지 않고 바로 반영한다', () => {
    renderSearchBar();

    fireEvent.change(screen.getByLabelText('템플릿 검색'), {
      target: { value: '모던' },
    });
    fireEvent.submit(screen.getByRole('search'));

    expect(lastReplaceHref().searchParams.get('q')).toBe('모던');
  });

  it('주소가 늦게 따라와도 이어서 입력한 검색어를 되돌리지 않는다', () => {
    jest.mocked(useSearchParams).mockReturnValue(new URLSearchParams());
    const { rerender } = render(<GallerySearchBar />);
    const input = screen.getByLabelText('템플릿 검색');

    fireEvent.change(input, { target: { value: '브라' } });
    act(() => {
      jest.advanceTimersByTime(300);
    });

    fireEvent.change(input, { target: { value: '브라이덜' } });
    jest.mocked(useSearchParams).mockReturnValue(new URLSearchParams('q=브라'));
    rerender(<GallerySearchBar />);

    expect(screen.getByLabelText('템플릿 검색')).toHaveValue('브라이덜');
  });
  it('한글 조합이 끝날 때까지 부분 검색어를 보내지 않는다', () => {
    renderSearchBar();
    const input = screen.getByLabelText('템플릿 검색');
    fireEvent.compositionStart(input);
    fireEvent.change(input, { target: { value: '로매' } });
    act(() => {
      jest.advanceTimersByTime(510);
    });
    expect(mockReplace).not.toHaveBeenCalled();
    fireEvent.change(input, { target: { value: '로맨틱' } });
    fireEvent.compositionEnd(input);
    act(() => {
      jest.advanceTimersByTime(310);
    });
    expect(lastReplaceHref().searchParams.get('q')).toBe('로맨틱');
  });

  it('검색어 삭제 직후 분류를 옮겨도 이전 검색어가 남지 않는다', () => {
    jest
      .mocked(useSearchParams)
      .mockReturnValue(new URLSearchParams('q=로맨틱'));
    const { rerender } = render(<GallerySearchBar />);
    fireEvent.click(screen.getByRole('button', { name: '검색어 지우기' }));
    jest
      .mocked(useSearchParams)
      .mockReturnValue(new URLSearchParams('q=로맨틱&category=birthday'));
    rerender(<GallerySearchBar />);
    act(() => {
      jest.advanceTimersByTime(310);
    });
    expect(lastReplaceHref().search).toBe('?category=birthday');
  });

  it('분위기를 고르면 기존 검색만 교체하고 분류와 유입 주소를 보존한다', () => {
    renderSearchBar('category=wedding&q=꽃&source=home');
    const dialog = document.querySelector('dialog')!;
    dialog.showModal = () => dialog.setAttribute('open', '');
    dialog.close = () => dialog.removeAttribute('open');
    fireEvent.click(screen.getByRole('button', { name: '분위기로 찾기' }));
    expect(screen.getByRole('dialog')).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: /로맨틱/ }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByLabelText('템플릿 검색')).toHaveValue('로맨틱');
    act(() => {
      jest.advanceTimersByTime(330);
    });
    expect(mockReplace).toHaveBeenCalledTimes(1);
    expect(Object.fromEntries(lastReplaceHref().searchParams)).toEqual({
      category: 'wedding',
      source: 'home',
      q: '로맨틱',
    });
  });

  it.each(GALLERY_CATEGORIES)(
    '$label의 제안 표지와 개수가 실제 검색 결과와 같다',
    ({ value }) => {
      const templates = getInvitationTemplates(value);
      const samples = moodSamples(value);
      if (templates.length < 2) return;
      expect(samples.length).toBeGreaterThan(0);
      expect(samples.length).toBeLessThanOrEqual(6);
      const sets = new Set<string>();
      for (const { term, count, cover } of samples) {
        const results = filterInvitationTemplates(templates, term);
        expect(results).toHaveLength(count);
        expect(results).toContain(cover);
        sets.add(results.map(t => t.id).join(','));
      }
      expect(sets.size).toBe(samples.length);
    }
  );
});
