import React, { useEffect, useRef, useState } from 'react';

import { createEditorDynamic } from '@/components/molecules/editor-error-boundary/createEditorDynamic';
import { EditorHelpCallout } from '@/components/molecules/editor-help-callout';
import { shouldIgnoreEditorShortcut } from '@/shared/utils/editorShortcutGuard';

const ComponentsPopup = createEditorDynamic(() => import('./ComponentsPopup'), {
  label: '페이지 추가',
  title: '페이지 추가 창을 불러오지 못했어요.',
  presentation: 'modal',
  className: 'w-[335px] max-w-[calc(100vw-32px)]',
  loading: null,
});

function AddPageButton() {
  const [isTab, setIsTab] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== '/' || shouldIgnoreEditorShortcut(event)) return;

      event.preventDefault();
      setIsTab(true);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handlePopClose = () => {
    setIsTab(false);
  };
  return (
    <div className="w-full">
      {/* 처음 열기 전에는 청크와 팝업을 마운트하지 않는다. */}
      {isTab && (
        <ComponentsPopup
          open={isTab}
          anchorRef={buttonRef}
          onPopClose={handlePopClose}
          onErrorDismiss={handlePopClose}
          errorDismissLabel="닫기"
        />
      )}

      <button
        ref={buttonRef}
        aria-haspopup="dialog"
        aria-expanded={isTab}
        type="button"
        className="w-full h-11 bg-white rounded-lg shadow-edit flex-center gap-2 font-semibold text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        onClick={() => setIsTab(props => !props)}
      >
        +페이지 추가
      </button>
      <EditorHelpCallout
        calloutId="add-page-button"
        targetRef={buttonRef}
        text="페이지 추가를 누르면 페이지를 검색할 수 있어요. 입력 중이 아닐 때 / 키를 눌러 바로 열 수 있어요."
      />
    </div>
  );
}

export default AddPageButton;
