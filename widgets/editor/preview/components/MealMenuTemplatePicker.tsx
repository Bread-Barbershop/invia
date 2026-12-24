import { ArrowLeft, X } from 'lucide-react';
import { useState } from 'react';

import {
  DEFAULT_MEAL_MENU_STYLE,
  type MealMenuStyle,
} from '@/components/organisms/mealMenu/mealMenuContent';
import { MealMenuDesignCards } from '@/components/organisms/mealMenu/MealMenuDesignCards';

interface Props {
  onBack: () => void;
  onClose: () => void;
  onAdd: (style: MealMenuStyle) => void;
}

export default function MealMenuTemplatePicker({
  onBack,
  onClose,
  onAdd,
}: Props) {
  const [selectedStyle, setSelectedStyle] = useState<MealMenuStyle>(
    DEFAULT_MEAL_MENU_STYLE
  );
  return (
    <>
      <header className="flex shrink-0 items-start justify-between gap-4 px-6 pt-6 sm:px-7">
        <div>
          <button
            type="button"
            autoFocus
            onClick={onBack}
            className="mb-3 inline-flex items-center gap-1.5 rounded-md px-1 py-1 text-sm text-neutral-600 hover:text-neutral-950"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            페이지 추가로 돌아가기
          </button>
          <h2 className="text-2xl font-semibold tracking-tight text-neutral-950">
            식사 메뉴 디자인
          </h2>
          <p className="mt-1 text-sm text-neutral-600">
            메뉴판을 고른 뒤 요리와 서빙 순서를 편집하세요.
          </p>
        </div>
        <button
          type="button"
          aria-label="식사 메뉴 디자인 닫기"
          onClick={onClose}
          className="grid size-9 shrink-0 place-items-center rounded-full text-neutral-600 hover:bg-neutral-100"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </header>
      <MealMenuDesignCards
        className="min-h-0 flex-1 overflow-y-auto px-6 py-3 sm:px-7 lg:grid-cols-4"
        selectedStyle={selectedStyle}
        onChoose={style => setSelectedStyle(style.id)}
      />
      <footer className="flex shrink-0 justify-end border-t border-neutral-200 px-6 py-4 sm:px-7">
        <button
          type="button"
          onClick={() => onAdd(selectedStyle)}
          className="rounded-lg bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-neutral-700"
        >
          식사 메뉴 추가
        </button>
      </footer>
    </>
  );
}
