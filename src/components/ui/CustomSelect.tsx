import { Check, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type CustomSelectProps = {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
};

export default function CustomSelect({ label, value, options, onChange }: CustomSelectProps) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(Math.max(0, options.indexOf(value)));
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    function dismiss(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, []);

  function choose(option: string) {
    onChange(option);
    setActive(options.indexOf(option));
    setOpen(false);
    trigger.current?.focus();
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "Escape") setOpen(false);
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      setActive((current) => (current + (event.key === "ArrowDown" ? 1 : options.length - 1)) % options.length);
    }
    if (event.key === "Enter" && open) {
      event.preventDefault();
      choose(options[active]);
    }
  }

  return (
    <div className="select-wrap" ref={root}>
      <span className="field-label">{label}</span>
      <button
        ref={trigger}
        type="button"
        className="select-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls="project-category-options"
        aria-activedescendant={open ? `project-category-option-${active}` : undefined}
        onClick={() => setOpen((state) => !state)}
        onKeyDown={onKeyDown}
      >
        {value}
        <ChevronDown size={16} aria-hidden="true" />
      </button>
      {open && (
        <ul id="project-category-options" className="select-menu" role="listbox" aria-label={label}>
          {options.map((option, index) => (
            <li key={option} role="presentation">
              <button
                id={`project-category-option-${index}`}
                type="button"
                role="option"
                aria-selected={value === option}
                className={index === active ? "select-option is-active" : "select-option"}
                onMouseEnter={() => setActive(index)}
                onClick={() => choose(option)}
              >
                <span>{option}</span>
                {value === option && <Check size={15} aria-hidden="true" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
