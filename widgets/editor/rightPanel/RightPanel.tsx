'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useShallow } from 'zustand/shallow';

import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';

import { PosterPanel } from './components/PosterPanel';
import TypePanel from './components/TypePanel';
import { useComponentType } from './hooks/useComponentType';

function RightPanel() {
  const { block, selectedId } = useEditorStore(
    useShallow(state => ({
      block: state.block,
      selectedId: state.selectedId,
    }))
  );
  const { typeArray } = useComponentType({ block, selectedId });
  const hasTypeArray = Boolean(typeArray && typeArray.length > 0);
  const isPosterSelected = selectedId === 'mainPoster';
  const isVisible = isPosterSelected || hasTypeArray;

  return (
    <div
      aria-hidden={!isVisible || undefined}
      className={`${isVisible ? 'visible' : 'invisible'} w-93.75 h-full max-h-[810px] mr-5 min-[1540px]:mr-15 flex flex-col gap-5`}
    >
      <div className="w-93.75 min-h-0 h-full flex-1 bg-white rounded-lg shadow-edit flex-center flex-col px-5">
        <div className="w-full flex-1 min-h-0 flex flex-col">
          <AnimatePresence mode="wait">
            {hasTypeArray ? (
              <motion.div
                key="type"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className="w-full h-full min-h-0 flex flex-col pt-5"
              >
                <TypePanel typeArray={typeArray} selectedId={selectedId} />
              </motion.div>
            ) : isPosterSelected ? (
              <motion.div
                key="poster"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className="w-full h-full min-h-0 flex flex-col pt-2"
              >
                <PosterPanel />
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
export default RightPanel;
