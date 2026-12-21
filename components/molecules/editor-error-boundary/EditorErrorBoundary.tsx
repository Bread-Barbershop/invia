'use client';

import { Component, Fragment, type ErrorInfo, type ReactNode } from 'react';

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
 * next/dynamic 의 loading 콜백용 래퍼.
 * 청크를 내려받지 못하면 오류를 던져 경계를 무너뜨리지 않고, 그 자리에서 다시 시도할 수 있게 한다.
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
      this.reset();
    }
  }

  private reset = () => {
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
      compact = false,
      className,
    } = this.props;

    if (!this.state.hasError) {
      return <Fragment key={this.state.attempt}>{children}</Fragment>;
    }

    const notice = (
      <EditorErrorNotice
        title={title}
        description={description}
        onRetry={this.reset}
        onDismiss={onDismiss}
        dismissLabel={dismissLabel}
        compact={compact}
      />
    );

    if (presentation === 'modal') {
      return (
        <div
          data-editor-error-boundary={label}
          className="fixed inset-0 z-[100] grid place-items-center bg-[rgb(0_0_0_/_8%)] p-4"
        >
          <div
            className={cn(
              'w-[335px] max-w-[calc(100vw-32px)]',
              className
            )}
          >
            {notice}
          </div>
        </div>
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
