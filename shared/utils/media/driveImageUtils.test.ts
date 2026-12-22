import {
  previewDriveFileUrl,
  publicDriveFileUrl,
  resolveDriveImageSource,
} from './driveImageUtils';

describe('driveImageUtils', () => {
  it('resolves Drive file ids to public image URLs by default', () => {
    expect(resolveDriveImageSource('drive-file-id-123')).toBe(
      publicDriveFileUrl('drive-file-id-123')
    );
  });

  it('resolves Drive file ids to preview asset URLs in dashboard preview mode', () => {
    expect(
      resolveDriveImageSource('drive-file-id-123', {
        folderId: 'invitation-folder-id',
        mode: 'dashboard-preview',
      })
    ).toBe(
      previewDriveFileUrl('drive-file-id-123', {
        folderId: 'invitation-folder-id',
      })
    );
  });

  it('예전 초대장에 저장한 공개 템플릿 사진만 R2 주소로 전환한다', () => {
    const source =
      'https://lh3.googleusercontent.com/d/1-1Apav9hj7nboX3h8LwVjMzkUBfx2y-Q';
    const cdn = 'https://cdn.invia.co.kr/images/3e4da3e0e35f95288c5cb23d.webp';
    expect(resolveDriveImageSource(source)).toBe(cdn);
    expect(resolveDriveImageSource(source + '=s0')).toBe(cdn);
    const personal = 'https://lh3.googleusercontent.com/d/personal123456';
    expect(resolveDriveImageSource(personal)).toBe(personal);
  });

  it('keeps absolute URLs unchanged', () => {
    expect(
      resolveDriveImageSource('https://example.com/image.png', {
        mode: 'dashboard-preview',
      })
    ).toBe('https://example.com/image.png');
  });
});
