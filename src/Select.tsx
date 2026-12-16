import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";

export interface SelectOption { value: string; label: string }

// Select-only combobox: focus stays on the trigger while the active option moves.
export default function Select({ label, value, options, onChange }: {
  label: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
}) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLUListElement>(null);
  const search = useRef({ text: "", time: 0 });
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [position, setPosition] = useState({ left: 0, top: 0, width: 0, maxHeight: 260 });
  const selected = Math.max(0, options.findIndex((option) => option.value === value));

  const expand = (index = selected) => { setActive(index); setOpen(true); };
  const choose = (index: number) => {
    if (options[index]) onChange(options[index].value);
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  };

  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const box = trigger.current!.getBoundingClientRect();
      const viewport = window.visualViewport;
      const topEdge = (viewport?.offsetTop ?? 0) + 10;
      const bottomEdge = (viewport?.offsetTop ?? 0) + (viewport?.height ?? innerHeight) - 10;
      const below = bottomEdge - box.bottom - 8;
      const above = box.top - topEdge - 8;
      const down = below >= Math.min(260, options.length * 44 + 12) || below >= above;
      const maxHeight = Math.max(44, Math.min(260, down ? below : above));
      const height = Math.min(maxHeight, options.length * 44 + 12);
      const width = Math.min(Math.max(box.width, 240), innerWidth - 24);
      setPosition({ left: Math.max(12, Math.min(box.left, innerWidth - width - 12)), top: down ? box.bottom + 8 : box.top - height - 8, width, maxHeight });
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    window.visualViewport?.addEventListener("resize", place);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
      window.visualViewport?.removeEventListener("resize", place);
    };
  }, [open, options.length]);

  useLayoutEffect(() => {
    if (!open) return;
    const list = menu.current;
    const option = list?.children[active] as HTMLElement | undefined;
    if (list && option) {
      if (option.offsetTop < list.scrollTop) list.scrollTop = option.offsetTop;
      else if (option.offsetTop + option.offsetHeight > list.scrollTop + list.clientHeight) {
        list.scrollTop = option.offsetTop + option.offsetHeight - list.clientHeight;
      }
    }
  }, [active, open, position.maxHeight]);

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!trigger.current?.contains(e.target as Node) && !menu.current?.contains(e.target as Node)) setOpen(false);
    };
    const focusOutside = (e: FocusEvent) => {
      if (!trigger.current?.contains(e.target as Node) && !menu.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", focusOutside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", focusOutside);
    };
  }, [open]);

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "Escape" && open) {
      e.preventDefault(); e.stopPropagation(); setOpen(false); return;
    }
    if (e.key === "Tab") { setOpen(false); return; }
    if (["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) {
      e.preventDefault();
      if (!open) expand(e.key === "Home" ? 0 : e.key === "End" ? options.length - 1 : selected);
      else setActive((i) => e.key === "Home" ? 0 : e.key === "End" ? options.length - 1 : Math.max(0, Math.min(options.length - 1, i + (e.key === "ArrowDown" ? 1 : -1))));
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (open) choose(active); else expand();
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      const now = Date.now();
      const char = e.key.toLocaleLowerCase();
      const previous = now - search.current.time < 700 ? search.current.text : "";
      const text = previous + char;
      search.current = { text, time: now };
      const query = [...text].every((c) => c === char) ? char : text;
      const start = open ? active : selected;
      const match = options.map((_, n) => (start + (query.length === 1 ? 1 : 0) + n) % options.length)
        .find((i) => options[i].label.toLocaleLowerCase().startsWith(query));
      if (match !== undefined) expand(match);
    }
  };

  return (
    <>
      <button ref={trigger} type="button" className="scrapbook-select" role="combobox"
        aria-label={label} aria-haspopup="listbox" aria-expanded={open} aria-controls={`${id}-list`}
        aria-activedescendant={open ? `${id}-option-${active}` : undefined}
        onKeyDown={onKeyDown} onClick={() => open ? setOpen(false) : expand()}>
        <span>{options[selected]?.label ?? value}</span>
        <svg aria-hidden="true" width="17" height="17" viewBox="0 0 20 20" fill="none"><path d="m4 7 6 6 6-6" /></svg>
      </button>
      {open && createPortal(
        <ul ref={menu} id={`${id}-list`} className="scrapbook-select-menu paper" role="listbox" aria-label={label}
          style={position} onMouseDown={(e) => e.preventDefault()}>
          {options.map((option, i) => <li key={option.value} id={`${id}-option-${i}`} role="option"
            aria-selected={value === option.value} data-active={active === i}
            onPointerMove={() => setActive(i)} onClick={() => choose(i)}>
            <span>{option.label}</span>
            {value === option.value && <svg aria-hidden="true" width="21" height="20" viewBox="0 0 24 24" fill="none"><path d="m4 12 5 5L20 6" /></svg>}
          </li>)}
        </ul>, trigger.current?.closest("dialog") ?? document.body,
      )}
    </>
  );
}
