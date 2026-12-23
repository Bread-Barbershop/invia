'use client';

import {
  Suspense,
  lazy,
  useState,
  type ComponentType,
  type ReactNode,
} from 'react';

import { withParticle } from '@/shared/utils/koreanParticle';

import {
  EditorErrorBoundary,
  type EditorErrorPresentation,
} from './EditorErrorBoundary';
import { loadRecoverably } from './recoverableChunks';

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
 * 로더를 새로 불러도 런타임이 실패를 기억하므로 loadRecoverably로 감싼다.
 *
 * 한 번 성공한 청크는 이 정의 안에 기억해 두어, 패널 전환이나 상위 경계의
 * 재마운트 때 다시 로딩 화면을 보이지 않고 이미 받은 컴포넌트를 바로 그린다.
 */
export function createEditorDynamic<P extends object>(
  loader: EditorDynamicLoader<P>,
  options: EditorDynamicOptions
): ComponentType<P & EditorDynamicErrorProps> {
  let cachedComponent: ComponentType<P> | null = null;

  // 오류 경계 안에서 로더를 보관한다. 정상적인 열기·닫기는 같은 컴포넌트에
  // 전달하고, 오류 경계가 복구될 때만 새 lazy 인스턴스를 만든다.
  function DynamicBody(props: P) {
    const [Component] = useState<ComponentType<P>>(() => {
      if (cachedComponent) return cachedComponent;

      return lazy(async () => {
        const component = resolveComponent(await loadRecoverably(loader));
        cachedComponent = component;
        return { default: component };
      });
    });

    return (
      <Suspense fallback={options.loading ?? null}>
        <Component {...props} />
      </Suspense>
    );
  }

  function EditorDynamicComponent(props: P & EditorDynamicErrorProps) {
    const {
      onErrorDismiss,
      errorDismissLabel,
      errorResetKey = null,
      ...rest
    } = props;

    const retry = () => {
      cachedComponent = null;
    };

    return (
      <EditorErrorBoundary
        label={options.label}
        title={
          options.title ??
          `${withParticle(options.label, '을', '를')} 불러오지 못했어요.`
        }
        description={
          options.description ?? '인터넷 연결을 확인한 뒤 다시 시도해 주세요.'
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
        <DynamicBody {...(rest as P)} />
      </EditorErrorBoundary>
    );
  }

  EditorDynamicComponent.displayName = `EditorDynamic(${options.label})`;
  return EditorDynamicComponent;
}
