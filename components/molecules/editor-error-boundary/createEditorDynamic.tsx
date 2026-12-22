'use client';

import {
  Suspense,
  lazy,
  useMemo,
  useState,
  type ComponentType,
  type ReactNode,
} from 'react';

import {
  EditorErrorBoundary,
  type EditorErrorPresentation,
} from './EditorErrorBoundary';

type LoadedModule<P extends object> =
  | ComponentType<P>
  | { default: ComponentType<P> };

export type EditorDynamicLoader<P extends object> = () => Promise<
  LoadedModule<P>
>;

export type EditorDynamicErrorProps = {
  /** 오류 안내에서 닫기를 눌렀을 때 호출한다. (모달형 청크) */
  onErrorDismiss?: () => void;
  errorDismissLabel?: string;
  /** 값이 바뀌면 오류 상태를 풀고 로더를 새로 호출한다. */
  errorResetKey?: string | number | boolean | null;
};

export type EditorDynamicOptions = {
  label: string;
  loading?: ReactNode;
  title?: string;
  description?: string;
  presentation?: EditorErrorPresentation;
  compact?: boolean;
  className?: string;
  /** 오류 시 안내 대신 보여 줄 최소 UI. 함수면 다시 시도 핸들러를 받는다. */
  fallback?: ReactNode | ((retry: () => void) => ReactNode);
};

function resolveComponent<P extends object>(
  loaded: LoadedModule<P>
): ComponentType<P> {
  if (loaded && typeof loaded === 'object' && 'default' in loaded) {
    return loaded.default;
  }
  return loaded as ComponentType<P>;
}

/**
 * App Router의 next/dynamic은 내부 React.lazy에 로더를 한 번만 넘기고,
 * 실패한 lazy 캐시를 그대로 유지하며 로딩 UI에 retry를 전달하지 않는다.
 * 그래서 명시적 '다시 시도' 시 attempt를 올려 **새 React.lazy와 새 로더 호출**을
 * 만들고, 그 시도를 독립 Error Boundary로 감싸 편집기 전체를 지킨다.
 *
 * 한 번 성공한 청크는 이 정의 안에 기억해 두어, 패널 전환이나 상위 경계의
 * 재마운트 때 다시 로딩 화면을 보이지 않고 이미 받은 컴포넌트를 바로 그린다.
 */
export function createEditorDynamic<P extends object>(
  loader: EditorDynamicLoader<P>,
  options: EditorDynamicOptions
): ComponentType<P & EditorDynamicErrorProps> {
  let cachedComponent: ComponentType<P> | null = null;

  function EditorDynamicComponent(props: P & EditorDynamicErrorProps) {
    const { onErrorDismiss, errorDismissLabel, errorResetKey = null, ...rest } =
      props;
    const [attempt, setAttempt] = useState(0);
    // 마운트 시점에 이미 받아 둔 컴포넌트가 있으면 로딩 없이 바로 그린다.
    const [syncComponent] = useState<ComponentType<P> | null>(
      () => cachedComponent
    );
    const [lastResetKey, setLastResetKey] = useState(errorResetKey);

    if (errorResetKey !== lastResetKey) {
      setLastResetKey(errorResetKey);
      setAttempt(current => current + 1);
    }

    const LazyComponent = useMemo(
      () =>
        lazy(() =>
          loader().then(loaded => {
            const component = resolveComponent(loaded);
            cachedComponent = component;
            return { default: component };
          })
        ),
      // attempt가 바뀌면 새 lazy를 만들어 실패한 로더를 다시 호출한다.
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [attempt, errorResetKey]
    );

    const retry = () => {
      cachedComponent = null;
      setAttempt(current => current + 1);
    };

    const SyncComponent = syncComponent;
    const renderBody =
      SyncComponent && attempt === 0 ? (
        <SyncComponent {...(rest as P)} />
      ) : (
        <Suspense fallback={options.loading ?? null}>
          <LazyComponent {...(rest as P)} />
        </Suspense>
      );

    return (
      <EditorErrorBoundary
        label={options.label}
        title={options.title ?? `${options.label}을 불러오지 못했어요.`}
        description={
          options.description ??
          '인터넷 연결을 확인한 뒤 다시 시도해 주세요.'
        }
        presentation={options.presentation}
        compact={options.compact}
        className={options.className}
        fallback={options.fallback}
        resetKey={errorResetKey}
        onRetry={retry}
        onDismiss={onErrorDismiss}
        dismissLabel={errorDismissLabel}
      >
        {renderBody}
      </EditorErrorBoundary>
    );
  }

  EditorDynamicComponent.displayName = `EditorDynamic(${options.label})`;
  return EditorDynamicComponent;
}
