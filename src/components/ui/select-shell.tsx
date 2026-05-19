"use client";

import { ChevronDown } from "lucide-react";

import { cn } from "@/utils/cn";

interface SelectShellOption<T extends string> {
  label: string;
  value: T;
}

interface SelectShellProps<T extends string> {
  label: string;
  value: T;
  options: Array<SelectShellOption<T>>;
  onChange: (value: T) => void;
  className?: string;
}

export function SelectShell<T extends string>({
  label,
  value,
  options,
  onChange,
  className,
}: SelectShellProps<T>) {
  return (
    <label
      className={cn(
        "surface-panel flex h-11 min-w-[118px] items-center gap-3 rounded-full px-4 text-sm text-slate-100",
        className,
      )}
    >
      <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
        {label}
      </span>
      <div className="relative flex-1">
        <select
          value={value}
          onChange={(event) => onChange(event.target.value as T)}
          className="w-full appearance-none bg-transparent pr-5 text-sm font-semibold outline-none"
        >
          {options.map((option) => (
            <option
              key={option.value}
              value={option.value}
              className="bg-slate-900 text-slate-100"
            >
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-0 top-1/2 size-4 -translate-y-1/2 text-muted" />
      </div>
    </label>
  );
}
