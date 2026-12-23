import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import React from 'react';

interface Props {
  id: string;
  className?: string;
  children: React.ReactNode;
}

function SortableItem({ id, className, children }: Props) {
  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    ...(isDragging && {
      position: 'relative' as const,
      zIndex: 2,
      opacity: 0.85,
    }),
  };
  return (
    <li
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`flex-center cursor-grab ${className}`}
    >
      {children}
    </li>
  );
}
export default SortableItem;
