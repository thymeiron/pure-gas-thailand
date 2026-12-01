'use client';

import { useId, useState } from 'react';
import { matchingProvinces } from '@/lib/provinces';

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
};

export default function ProvinceInput({ label, value, onChange, placeholder, required }: Props) {
  const inputId = useId();
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const matches = matchingProvinces(value);
  const expanded = open && matches.length > 0;

  function choose(province: string) {
    onChange(province);
    setOpen(false);
    setActive(-1);
  }

  return (
    <div
      className="province-input"
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setOpen(false);
          setActive(-1);
        }
      }}
    >
      {required && <label htmlFor={inputId}>{label} *</label>}
      <input
        id={inputId}
        aria-label={label}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={expanded}
        aria-controls={expanded ? listId : undefined}
        aria-activedescendant={expanded && matches[active] ? `${listId}-${active}` : undefined}
        autoComplete="off"
        maxLength={required ? 100 : undefined}
        required={required}
        placeholder={placeholder}
        value={value}
        onFocus={() => setOpen(true)}
        onChange={event => {
          onChange(event.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onKeyDown={event => {
          if (event.key === 'Escape' && open) {
            event.preventDefault();
            setOpen(false);
            setActive(-1);
          } else if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && matches.length) {
            event.preventDefault();
            const direction = event.key === 'ArrowDown' ? 1 : -1;
            const next = active < 0 ? (direction === 1 ? 0 : matches.length - 1)
              : (active + direction + matches.length) % matches.length;
            setOpen(true);
            setActive(next);
            requestAnimationFrame(() => document.getElementById(`${listId}-${next}`)?.scrollIntoView({ block: 'nearest' }));
          } else if (event.key === 'Enter' && expanded && matches[active] && !event.nativeEvent.isComposing) {
            event.preventDefault();
            choose(matches[active]);
          }
        }}
      />
      {expanded && (
        <ul id={listId} role="listbox" aria-label="จังหวัดที่แนะนำ">
          {matches.map((province, index) => (
            <li
              id={`${listId}-${index}`}
              key={province}
              role="option"
              tabIndex={-1}
              aria-selected={index === active}
              onPointerDown={event => { if (event.pointerType === 'mouse') event.preventDefault(); }}
              onClick={() => choose(province)}
            >
              {province}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
