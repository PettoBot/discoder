import React from 'react';

interface UiSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: React.ReactNode;
  size?: 'md' | 'sm';
  disabled?: boolean;
  title?: string;
}

export default function UiSwitch({
  checked,
  onChange,
  label,
  size = 'md',
  disabled = false,
  title,
}: UiSwitchProps) {
  const toggle = () => {
    if (!disabled) onChange(!checked);
  };

  if (label == null) {
    return (
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        title={title}
        aria-label={title}
        className={`ui-switch${size === 'sm' ? ' sm' : ''}${checked ? ' on' : ''}`}
        onClick={toggle}
      />
    );
  }

  return (
    <div
      className={`ui-switch-row${disabled ? ' is-disabled' : ''}`}
      title={title}
      onClick={toggle}
    >
      <span className="ui-switch-label">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        className={`ui-switch${size === 'sm' ? ' sm' : ''}${checked ? ' on' : ''}`}
        onClick={e => {
          e.stopPropagation();
          toggle();
        }}
      />
    </div>
  );
}
