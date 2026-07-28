"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import styles from "../styles/profile-page/ProfilePage.module.css";

function normalizeSearch(value) {
  return value.toLocaleLowerCase("vi").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
}

export default function SearchableSelect({ id, options, value, onChange, placeholder, disabled = false, loading = false }) {
  const rootRef = useRef(null);
  const optionRefs = useRef([]);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const selectedOption = options.find((item) => String(item.code) === value);
  const normalizedQuery = normalizeSearch(query.trim());
  const filteredOptions = normalizedQuery
    ? options.filter((item) => normalizeSearch(item.name).includes(normalizedQuery))
    : options;

  useEffect(() => {
    function closeOnOutsideClick(event) {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, []);

  useEffect(() => {
    if (open) optionRefs.current[highlightedIndex]?.scrollIntoView({ block: "nearest" });
  }, [highlightedIndex, open]);

  function openDropdown() {
    if (disabled || loading || open) return;
    setQuery("");
    setHighlightedIndex(Math.max(0, options.findIndex((item) => String(item.code) === value)));
    setOpen(true);
  }

  function selectOption(option) {
    onChange(String(option.code));
    setQuery(option.name);
    setOpen(false);
  }

  function handleKeyDown(event) {
    if (event.key === "Escape") {
      setOpen(false);
      return;
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) return openDropdown();
      if (!filteredOptions.length) return;
      const direction = event.key === "ArrowDown" ? 1 : -1;
      setHighlightedIndex((current) => (current + direction + filteredOptions.length) % filteredOptions.length);
      return;
    }
    if (event.key === "Enter" && open && filteredOptions[highlightedIndex]) {
      event.preventDefault();
      selectOption(filteredOptions[highlightedIndex]);
    }
  }

  const listboxId = `${id}-listbox`;

  return (
    <div ref={rootRef} className={`${styles.combobox} ${open ? styles.comboboxOpen : ""}`}>
      <input
        id={id}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-activedescendant={open && filteredOptions[highlightedIndex] ? `${id}-option-${filteredOptions[highlightedIndex].code}` : undefined}
        autoComplete="off"
        value={open ? query : selectedOption?.name || ""}
        onClick={openDropdown}
        onFocus={openDropdown}
        onChange={(event) => {
          setQuery(event.target.value);
          setHighlightedIndex(0);
          if (!open) setOpen(true);
        }}
        onKeyDown={handleKeyDown}
        placeholder={loading ? "Đang tải..." : placeholder}
        disabled={disabled || loading}
      />
      <ChevronDown size={17} className={styles.comboboxArrow} aria-hidden="true" />
      {open && <div id={listboxId} role="listbox" className={styles.comboboxMenu}>
        {filteredOptions.length ? filteredOptions.map((item, index) => (
          <button
            ref={(element) => { optionRefs.current[index] = element; }}
            id={`${id}-option-${item.code}`}
            key={item.code}
            type="button"
            role="option"
            aria-selected={String(item.code) === value}
            className={`${styles.comboboxOption} ${index === highlightedIndex ? styles.comboboxOptionHighlighted : ""}`}
            onMouseEnter={() => setHighlightedIndex(index)}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => selectOption(item)}
          >
            <span>{item.name}</span>
            {String(item.code) === value && <Check size={15} aria-hidden="true" />}
          </button>
        )) : <p className={styles.comboboxEmpty}>Không tìm thấy kết quả</p>}
      </div>}
    </div>
  );
}

