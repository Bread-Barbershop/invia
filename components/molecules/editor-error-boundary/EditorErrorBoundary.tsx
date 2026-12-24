'use client';

import { Component, Fragment, type ErrorInfo, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

import { cn } from '@/shared/utils/cn';

export type EditorErrorPresentation = 'inline' | 'modal';

type EditorErrorBoundaryProps = {
  children: ReactNode;
  /** 오류 로그와 데이터 속성에 남길 영역 이름 */
  label: string;
  /** 사용자에게 보여 줄 제목 */
  title?: string;
  description?: string;
  onDismiss?: () => void;
  dismissLabel?: string;
  presentation?: EditorErrorPresentation;
  /** 값이 바뀌면 오류 상태를 풀고 다시 렌더링한다. (예: 선택한 블록 id) */
  resetKey?: string | number | boolean | null;
  /** 다시 시도할 때 오류를 낸 영역의 로더를 새로 만들도록 부모에게 알린다. */
  onRetry?: () => void;
  /**
   * 오류 안내 대신 보여 줄 최소 대체 UI. 함수를 넘기면 다시 시도 핸들러를 받는다.
   * Lottie처럼 편집을 막지 않는 장식용 청크에 사용한다.
   */
  fallback?: ReactNode | ((retry: () => void) => ReactNode);
  compact?: boolean;
  className?: string;
};

type EditorErrorBoundaryState = {
  hasError: boolean;
  attempt: number;
};

/**
 * 동적으로 불러온 편집 패널·모달에서 오류가 나도 편집기 전체(스토어·포스터 캔버스)가
 * 언마운트되지 않도록 영역별로 감싼다. 페이지 새로고침 대신 그 영역만 다시 시도한다.
 */
export function EditorErrorNotice({
  title,
  description = '잠시 후 다시 시도해 주세요.',
  onRetry,
  onDismiss,
  dismissLabel = '닫기',
  compact = false,
  className,
}: {
  title: string;
  description?: string;
  onRetry?: () => void;
  onDismiss?: () => void;
  dismissLabel?: string;
  compact?: boolean;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        'flex w-full flex-col items-center justify-center gap-2 rounded-lg border border-[#E5E5E8] bg-white px-4 text-center shadow-edit',
        compact ? 'py-3' : 'py-5',
        className
      )}
    >
      <p className="text-sm font-semibold text-[#202020] break-keep">{title}</p>
      {description && (
        <p className="text-xs leading-5 text-neutral-500 break-keep">
          {description}
        </p>
      )}
      <div className="flex items-center gap-2">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="h-9 cursor-pointer rounded-lg bg-black px-4 text-xs font-semibold text-white transition-colors hover:bg-[#202020] active:bg-[#0D0D0D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            다시 시도
          </button>
        )}
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            className="h-9 cursor-pointer rounded-lg border border-[#E5E5E8] bg-white px-4 text-xs font-semibold text-[#202020] transition-colors hover:bg-[#F9F9F9] active:bg-[#EFEFEF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {dismissLabel}
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * 예전 next/dynamic loading 콜백용 래퍼. Next App Router의 next/dynamic은 loading에
 * error/retry를 넘기지 않으므로, 청크 오류·재시도는 createEditorDynamic을 사용한다.
 */
export function EditorDynamicLoading({
  error,
  retry,
  label,
  loading = null,
  compact = true,
}: {
  error?: Error | null;
  retry?: () => void;
  label: string;
  loading?: ReactNode;
  compact?: boolean;
}) {
  if (error) {
    return (
      <EditorErrorNotice
        compact={compact}
        title={`${label} 불러오지 못했어요.`}
        description="인터넷 연결을 확인한 뒤 다시 시도해 주세요."
        onRetry={retry}
      />
    );
  }

  return <>{loading}</>;
}

export class EditorErrorBoundary extends Component<
  EditorErrorBoundaryProps,
  EditorErrorBoundaryState
> {
  state: EditorErrorBoundaryState = { hasError: false, attempt: 0 };

  static getDerivedStateFromError(): Partial<EditorErrorBoundaryState> {
    return { hasError: true };
  }

  componentDidCatch(error: unknown, errorInfo: ErrorInfo) {
    console.error(
      `[editor] ${this.props.label} 렌더링 실패`,
      error,
      errorInfo.componentStack
    );
  }

  componentDidUpdate(prevProps: EditorErrorBoundaryProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.resetByKey();
    }
  }

  private resetByKey = () => {
    this.setState(state => ({ hasError: false, attempt: state.attempt + 1 }));
  };

  private retry = () => {
    this.props.onRetry?.();
    this.setState(state => ({ hasError: false, attempt: state.attempt + 1 }));
  };

  render() {
    const {
      children,
      label,
      title = '이 영역을 불러오지 못했어요.',
      description = '다른 편집은 그대로 이어서 할 수 있어요. 다시 시도해 주세요.',
      onDismiss,
      dismissLabel,
      presentation = 'inline',
      fallback,
      compact = false,
      className,
    } = this.props;

    if (!this.state.hasError) {
      return <Fragment key={this.state.attempt}>{children}</Fragment>;
    }

    if (fallback !== undefined) {
      return (
        <Fragment key={this.state.attempt}>
          {typeof fallback === 'function' ? fallback(this.retry) : fallback}
        </Fragment>
      );
    }

    const notice = (
      <EditorErrorNotice
        title={title}
        description={description}
        onRetry={this.retry}
        onDismiss={onDismiss}
        dismissLabel={dismissLabel}
        compact={compact}
      />
    );

    if (presentation === 'modal') {
      // 하단 시트나 편집 화면 안에 그리면 그 영역만 덮거나 다른 버튼 아래에 깔린다.
      return createPortal(
        <div
          data-editor-error-boundary={label}
          className="modal-reveal fixed inset-0 z-[100] grid place-items-center bg-black/40 p-4 backdrop-blur-sm"
        >
          <div
            className={cn(
              'w-[335px] max-w-[calc(100vw-32px)]',
              className
            )}
          >
            {notice}
          </div>
        </div>,
        document.body
      );
    }

    return (
      <div
        data-editor-error-boundary={label}
        className={cn(
          'flex items-center justify-center',
          className
        )}
      >
        {notice}
      </div>
    );
  }
}
