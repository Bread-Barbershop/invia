export function LargePrintFilter({
  checked,
  onChange,
  disabled,
  variant = 'checkbox',
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  variant?: 'checkbox' | 'switch';
}) {
  const isSwitch = variant === 'switch';

  return (
    <label
      className={`inline-flex min-h-11 w-fit cursor-pointer items-center gap-2 text-base ${isSwitch ? 'shrink-0 flex-row-reverse font-medium text-neutral-700 has-disabled:opacity-50' : 'font-semibold text-neutral-900'}`}
    >
      <input
        type="checkbox"
        role={isSwitch ? 'switch' : undefined}
        checked={checked}
        disabled={disabled}
        onChange={event => onChange(event.target.checked)}
        className={
          isSwitch
            ? 'h-5 w-9 cursor-pointer appearance-none rounded-full bg-neutral-500/80 p-0.5 transition-colors before:block before:size-4 before:rounded-full before:bg-white before:shadow-sm checked:bg-neutral-900 checked:before:translate-x-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-safe:before:transition-transform forced-colors:appearance-auto forced-colors:before:hidden'
            : 'size-5 accent-neutral-900'
        }
      />
      큰 글씨 표지만 보기
    </label>
  );
}
