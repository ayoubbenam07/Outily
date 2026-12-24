"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, Search } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: boolean;
  options?: SelectOption[];
  placeholder?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  emptyText?: string;
}

function extractText(node: React.ReactNode): string {
  if (node === null || node === undefined || typeof node === "boolean") {
    return "";
  }
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractText).join("");
  }
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return extractText(node.props.children);
  }
  return "";
}

function extractOptions(children: React.ReactNode): SelectOption[] {
  const result: SelectOption[] = [];

  React.Children.forEach(children, (child) => {
    if (!React.isValidElement(child)) return;

    if (child.type === React.Fragment) {
      const fragProps = child.props as { children?: React.ReactNode };
      result.push(...extractOptions(fragProps.children));
      return;
    }

    if (child.type === "option") {
      const optProps = child.props as React.OptionHTMLAttributes<HTMLOptionElement>;
      const label = extractText(optProps.children).trim();
      const value =
        optProps.value !== undefined ? String(optProps.value) : label;
      result.push({
        value,
        label,
        disabled: Boolean(optProps.disabled),
      });
      return;
    }

    if (child.type === "optgroup") {
      const groupProps = child.props as { children?: React.ReactNode };
      result.push(...extractOptions(groupProps.children));
    }
  });

  return result;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      className,
      error,
      children,
      options: optionsProp,
      value,
      defaultValue,
      onChange,
      onBlur,
      disabled,
      placeholder,
      searchable,
      searchPlaceholder = "Rechercher...",
      emptyText = "Aucun résultat",
      id,
      ...props
    },
    forwardedRef
  ) => {
    const selectRef = React.useRef<HTMLSelectElement | null>(null);
    const triggerRef = React.useRef<HTMLButtonElement | null>(null);
    const popoverRef = React.useRef<HTMLDivElement | null>(null);
    const searchInputRef = React.useRef<HTMLInputElement | null>(null);
    const listRef = React.useRef<HTMLDivElement | null>(null);

    const isControlled = value !== undefined;

    const options = React.useMemo(
      () => optionsProp ?? extractOptions(children),
      [optionsProp, children]
    );

    const [internalValue, setInternalValue] = React.useState<string>(() => {
      if (value !== undefined) return String(value);
      if (defaultValue !== undefined) return String(defaultValue);
      return options[0]?.value ?? "";
    });

    const [open, setOpen] = React.useState(false);
    const [search, setSearch] = React.useState("");
    const [highlightedIndex, setHighlightedIndex] = React.useState(-1);
    const [mounted, setMounted] = React.useState(false);
    const [coords, setCoords] = React.useState<{
      top?: number;
      bottom?: number;
      left: number;
      width: number;
      openUp: boolean;
      maxHeight: number;
    }>({
      top: 0,
      left: 0,
      width: 0,
      openUp: false,
      maxHeight: 240,
    });

    React.useEffect(() => {
      setMounted(true);
    }, []);

    // Merge forwardedRef with internal selectRef
    const setMergedRef = React.useCallback(
      (node: HTMLSelectElement | null) => {
        selectRef.current = node;
        if (typeof forwardedRef === "function") {
          forwardedRef(node);
        } else if (forwardedRef) {
          forwardedRef.current = node;
        }
      },
      [forwardedRef]
    );

    // Keep uncontrolled internalValue synced with the underlying <select> (e.g. react-hook-form defaultValues/reset/async options)
    React.useEffect(() => {
      if (isControlled) return;
      const domVal = selectRef.current?.value;
      if (domVal !== undefined && domVal !== internalValue) {
        setInternalValue(domVal);
      }
    });

    const currentValue = isControlled ? String(value) : internalValue;

    const selectedOption = React.useMemo(
      () => options.find((opt) => opt.value === currentValue) ?? null,
      [options, currentValue]
    );

    const showSearch = searchable ?? options.length > 10;

    const filteredOptions = React.useMemo(() => {
      const q = search.trim().toLowerCase();
      if (!q) return options;
      return options.filter((opt) => opt.label.toLowerCase().includes(q));
    }, [options, search]);

    const updatePosition = React.useCallback(() => {
      const trigger = triggerRef.current;
      if (!trigger) return;
      const rect = trigger.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const spaceBelow = viewportHeight - rect.bottom - 12;
      const spaceAbove = rect.top - 12;
      const estimatedHeight = showSearch ? 292 : 248;
      const openUp = spaceBelow < Math.min(200, estimatedHeight) && spaceAbove > spaceBelow;
      const availableSpace = openUp ? spaceAbove : spaceBelow;
      const maxHeight = Math.max(140, Math.min(240, availableSpace - (showSearch ? 52 : 8)));

      setCoords({
        top: openUp ? undefined : rect.bottom + 6,
        bottom: openUp ? viewportHeight - rect.top + 6 : undefined,
        left: rect.left,
        width: rect.width,
        openUp,
        maxHeight,
      });
    }, [showSearch]);

    React.useEffect(() => {
      if (!open) {
        setSearch("");
        setHighlightedIndex(-1);
        return;
      }

      updatePosition();

      const selectedIdx = filteredOptions.findIndex(
        (opt) => opt.value === currentValue
      );
      setHighlightedIndex(selectedIdx >= 0 ? selectedIdx : 0);

      // Focus search input if shown, and scroll selected option into view
      const raf = requestAnimationFrame(() => {
        if (showSearch) {
          searchInputRef.current?.focus();
        }
        if (listRef.current && selectedIdx >= 0) {
          const el = listRef.current.children[selectedIdx] as HTMLElement | undefined;
          el?.scrollIntoView({ block: "nearest" });
        }
      });

      const handleOutsideClick = (e: MouseEvent) => {
        const target = e.target as Node;
        if (
          triggerRef.current?.contains(target) ||
          popoverRef.current?.contains(target)
        ) {
          return;
        }
        setOpen(false);
      };

      const handleScrollOrResize = (e: Event) => {
        if (popoverRef.current?.contains(e.target as Node)) return;
        updatePosition();
      };

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          setOpen(false);
          triggerRef.current?.focus();
        }
      };

      document.addEventListener("mousedown", handleOutsideClick);
      window.addEventListener("resize", handleScrollOrResize);
      window.addEventListener("scroll", handleScrollOrResize, true);
      window.addEventListener("keydown", handleKeyDown);

      return () => {
        cancelAnimationFrame(raf);
        document.removeEventListener("mousedown", handleOutsideClick);
        window.removeEventListener("resize", handleScrollOrResize);
        window.removeEventListener("scroll", handleScrollOrResize, true);
        window.removeEventListener("keydown", handleKeyDown);
      };
    }, [open, updatePosition, showSearch]);

    const commitValue = React.useCallback(
      (nextValue: string) => {
        const select = selectRef.current;
        if (select) {
          const nativeSetter = Object.getOwnPropertyDescriptor(
            window.HTMLSelectElement.prototype,
            "value"
          )?.set;
          nativeSetter?.call(select, nextValue);
          select.dispatchEvent(new Event("change", { bubbles: true }));
        }
        if (!isControlled) {
          setInternalValue(nextValue);
        }
        setOpen(false);
        triggerRef.current?.focus();
      },
      [isControlled]
    );

    const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
      if (disabled) return;
      if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };

    const handleListKeyDown = (e: React.KeyboardEvent) => {
      if (filteredOptions.length === 0) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setHighlightedIndex((prev) => {
          let next = prev + 1;
          while (next < filteredOptions.length && filteredOptions[next]?.disabled) {
            next++;
          }
          if (next >= filteredOptions.length) return prev;
          const el = listRef.current?.children[next] as HTMLElement | undefined;
          el?.scrollIntoView({ block: "nearest" });
          return next;
        });
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setHighlightedIndex((prev) => {
          let next = prev - 1;
          while (next >= 0 && filteredOptions[next]?.disabled) {
            next--;
          }
          if (next < 0) return prev;
          const el = listRef.current?.children[next] as HTMLElement | undefined;
          el?.scrollIntoView({ block: "nearest" });
          return next;
        });
      } else if (e.key === "Enter") {
        e.preventDefault();
        const opt = filteredOptions[highlightedIndex];
        if (opt && !opt.disabled) {
          commitValue(opt.value);
        }
      }
    };

    const displayLabel = selectedOption?.label || placeholder || "";
    const isPlaceholder = !selectedOption || selectedOption.value === "";

    return (
      <div className="relative w-full">
        {/* Visually hidden native select for react-hook-form & form compatibility */}
        <select
          ref={setMergedRef}
          id={id}
          value={value}
          defaultValue={defaultValue}
          onChange={onChange}
          onBlur={onBlur}
          disabled={disabled}
          tabIndex={-1}
          aria-hidden="true"
          suppressHydrationWarning
          className="sr-only pointer-events-none"
          {...props}
        >
          {children ??
            options.map((opt) => (
              <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                {opt.label}
              </option>
            ))}
        </select>

        {/* Custom Trigger */}
        <button
          ref={triggerRef}
          type="button"
          role="combobox"
          aria-expanded={open}
          aria-haspopup="listbox"
          disabled={disabled}
          suppressHydrationWarning
          onClick={() => !disabled && setOpen((prev) => !prev)}
          onKeyDown={handleTriggerKeyDown}
          onBlur={() => {
            if (!open && selectRef.current && onBlur) {
              selectRef.current.dispatchEvent(new Event("blur", { bubbles: true }));
            }
          }}
          className={cn(
            "flex h-10 w-full items-center justify-between gap-2 rounded-lg border bg-white px-3.5 py-2 text-start text-sm text-[#111111] transition-colors focus:outline-none disabled:cursor-not-allowed disabled:bg-[#F9FAFB] disabled:text-[#A1A1AA]",
            error
              ? open
                ? "border-[#EF4444] ring-1 ring-[#EF4444]"
                : "border-[#EF4444]"
              : open
                ? "border-[#111111] ring-1 ring-[#111111]"
                : "border-[#E4E4E7] hover:border-[#D4D4D8] focus:border-[#111111] focus:ring-1 focus:ring-[#111111]",
            isPlaceholder && "text-[#A1A1AA]",
            className
          )}
        >
          <span className="truncate">{displayLabel}</span>
          <ChevronDown
            className={cn(
              "h-4 w-4 shrink-0 text-[#52525B] transition-transform duration-150",
              open && "rotate-180 text-[#111111]",
              disabled && "text-[#A1A1AA]"
            )}
            strokeWidth={1.5}
          />
        </button>

        {/* Portal Dropdown Menu */}
        {mounted &&
          createPortal(
            <AnimatePresence>
              {open && (
                <motion.div
                  ref={popoverRef}
                  role="listbox"
                  onKeyDown={handleListKeyDown}
                  initial={{
                    opacity: 0,
                    y: coords.openUp ? 4 : -4,
                    scale: 0.98,
                  }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{
                    opacity: 0,
                    y: coords.openUp ? 4 : -4,
                    scale: 0.98,
                  }}
                  transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    position: "fixed",
                    top: coords.top,
                    bottom: coords.bottom,
                    left: coords.left,
                    width: coords.width,
                    zIndex: 100,
                  }}
                  className="overflow-hidden rounded-xl border border-[#E4E4E7] bg-white shadow-[0_12px_32px_-8px_rgba(0,0,0,0.12)]"
                >
                  {showSearch && (
                    <div className="border-b border-[#E4E4E7] p-1.5">
                      <div className="relative flex items-center">
                        <Search
                          className="pointer-events-none absolute start-2.5 h-3.5 w-3.5 text-[#A1A1AA]"
                          strokeWidth={1.5}
                        />
                        <input
                          ref={searchInputRef}
                          type="text"
                          value={search}
                          onChange={(e) => {
                            setSearch(e.target.value);
                            setHighlightedIndex(0);
                          }}
                          placeholder={searchPlaceholder}
                          className="h-8 w-full rounded-lg border border-transparent bg-[#F9FAFB] pe-2.5 ps-8 text-xs text-[#111111] placeholder:text-[#A1A1AA] transition-colors focus:border-[#E4E4E7] focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>
                  )}

                  <div
                    ref={listRef}
                    style={{ maxHeight: coords.maxHeight }}
                    className="overflow-y-auto p-1 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#E4E4E7] hover:[&::-webkit-scrollbar-thumb]:bg-[#D4D4D8]"
                  >
                    {filteredOptions.length === 0 ? (
                      <div className="px-3 py-4 text-center text-xs text-[#A1A1AA]">
                        {emptyText}
                      </div>
                    ) : (
                      filteredOptions.map((opt, idx) => {
                        const isSelected = opt.value === currentValue;
                        const isHighlighted = idx === highlightedIndex;
                        return (
                          <button
                            key={`${opt.value}-${idx}`}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            disabled={opt.disabled}
                            onMouseEnter={() => setHighlightedIndex(idx)}
                            onClick={() => !opt.disabled && commitValue(opt.value)}
                            className={cn(
                              "flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-start text-sm transition-colors",
                              isSelected
                                ? "bg-[#F4F4F5] font-medium text-[#111111]"
                                : isHighlighted
                                  ? "bg-[#F9FAFB] text-[#111111]"
                                  : "text-[#52525B] hover:bg-[#F9FAFB] hover:text-[#111111]",
                              opt.disabled &&
                                "cursor-not-allowed opacity-40 hover:bg-transparent"
                            )}
                          >
                            <span className="truncate">{opt.label}</span>
                            {isSelected && (
                              <Check
                                className="h-3.5 w-3.5 shrink-0 text-[#111111]"
                                strokeWidth={2}
                              />
                            )}
                          </button>
                        );
                      })
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>,
            document.body
          )}
      </div>
    );
  }
);

Select.displayName = "Select";
