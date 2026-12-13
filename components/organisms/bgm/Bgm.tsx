'use client';

import { useId, type ChangeEvent } from 'react';

import { Label } from '@/components/atoms/label';
import { Radio } from '@/components/atoms/radio/Radio';
import { Checkbox } from '@/components/molecules/checkbox/Checkbox';
import { NavigationBar } from '@/components/molecules/navigation-bar/NavigationBar';

import { PlayToggleButton } from './components/PlayToggleButton';
import { useEditorBgmPlayer } from './context/EditorBgmPlayerContext';
import { BGM_LIST } from './data/bgmList';
import { USER_BGM_ID, useUserBgmUpload } from './hooks/useUserBgmUpload';

export default function Bgm() {
  const id = useId();
  const { fileInputRef, openFilePicker, uploadUserBgm, userBgm } =
    useUserBgmUpload();

  const { isLoop, isPlaying, selectedBgm, selectBgm, setIsLoop, togglePlay } =
    useEditorBgmPlayer();

  const isUserBgmSelected = selectedBgm === USER_BGM_ID && Boolean(userBgm);

  const handlePresetBgmChange = (e: ChangeEvent<HTMLInputElement>) => {
    selectBgm(e.target.value);
  };

  // 사용자 음원이 있으면 해당 트랙만 선택하고, 없으면 파일 선택창을 연다.
  const handleUserBgmRadioChange = () => {
    if (userBgm) {
      selectBgm(USER_BGM_ID);
      return;
    }

    openFilePicker();
  };

  return (
    <section
      className="flex w-full min-w-0 flex-col gap-1"
      aria-label="배경 음악 편집"
    >
      <NavigationBar>배경 음악</NavigationBar>
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/mpeg,.mp3"
        aria-label="배경 음악 파일"
        className="hidden"
        onChange={uploadUserBgm}
      />

      <div
        role="radiogroup"
        aria-label="음악 선택"
        className="flex w-full min-w-0 flex-col gap-1"
      >
        <div className="flex items-center gap-2 px-1 text-text-secondary has-[input:checked]:text-black">
          <div className="p-1.5">
            <Radio
              id={`${id}-none`}
              name={id}
              value="none"
              checked={selectedBgm === null}
              onChange={() => selectBgm(null)}
            />
          </div>
          <label htmlFor={`${id}-none`} className="cursor-pointer font-medium">
            없음
          </label>
        </div>
        {BGM_LIST.map(bgm => (
          <div
            key={bgm.id}
            className="flex items-center gap-2 text-text-secondary has-[input:checked]:text-black px-1"
          >
            <div className="p-1.5">
              <Radio
                id={`${id}-${bgm.id}`}
                name={id}
                value={bgm.id}
                checked={selectedBgm === bgm.id}
                onChange={handlePresetBgmChange}
              />
            </div>

            <label
              htmlFor={`${id}-${bgm.id}`}
              className="truncate font-medium cursor-pointer"
            >
              {bgm.title}
            </label>
            <p className="font-medium">{bgm.duration}</p>

            {/* 선택된 항목에만 버튼 표시 */}
            {selectedBgm === bgm.id && (
              <PlayToggleButton isPlaying={isPlaying} onToggle={togglePlay} />
            )}
          </div>
        ))}

        <div className="flex items-center gap-2 text-text-secondary has-[input:checked]:text-black px-1">
          <div className="p-1.5">
            <Radio
              id={`${id}-${USER_BGM_ID}`}
              name={id}
              value={USER_BGM_ID}
              checked={isUserBgmSelected}
              aria-label={userBgm ? undefined : '사용자 음악 추가'}
              onChange={handleUserBgmRadioChange}
            />
          </div>

          {userBgm ? (
            <label
              htmlFor={`${id}-${USER_BGM_ID}`}
              className="truncate font-medium cursor-pointer"
            >
              {userBgm.title}
            </label>
          ) : (
            <button
              type="button"
              className="truncate text-left appearance-none bg-transparent border-0 p-0 cursor-pointer"
              onClick={openFilePicker}
            >
              음악 추가하기
            </button>
          )}
          {userBgm && (
            <p className="shrink-0 font-medium">{userBgm.duration}</p>
          )}
          {userBgm && (
            <button
              type="button"
              className="shrink-0 text-primary cursor-pointer font-medium"
              onClick={openFilePicker}
            >
              음악 변경
            </button>
          )}

          {isUserBgmSelected && userBgm && (
            <PlayToggleButton isPlaying={isPlaying} onToggle={togglePlay} />
          )}
        </div>
      </div>

      {/* 구분선 */}
      <hr className="w-full border-t border-gray-200" />

      {/* 추가기능 */}
      <div className="flex w-full gap-2">
        <Label className="font-semibold text-[14px]">추가기능</Label>
        <Checkbox
          className="gap-1 pl-1 font-medium"
          checked={isLoop}
          onChange={e => setIsLoop(e.target.checked)}
        >
          <span className="text-[13px]">반복재생</span>
        </Checkbox>
      </div>
    </section>
  );
}
