"use client";

import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";

const inputBase =
  "w-full border-0 border-b bg-transparent px-0 py-3 text-lg text-ink placeholder:text-ink/55 transition-colors focus:border-ink focus:outline-none focus:ring-0 aria-[invalid=true]:border-beacon";

export function FieldShell({
  id,
  label,
  hint,
  error,
  optional,
  children,
  className = "",
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  optional?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="eyebrow flex items-baseline gap-2 text-ink/75">
        {label}
        {optional && <span className="tracking-normal normal-case text-ink/65">({optional})</span>}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-2 text-sm text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-2 text-sm font-medium text-beacon">
          {error}
        </p>
      )}
    </div>
  );
}

export function TextInput({ invalid, ...props }: InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }) {
  return (
    <input
      {...props}
      aria-invalid={invalid || undefined}
      aria-describedby={invalid ? `${props.id}-error` : `${props.id}-hint`}
      className={`${inputBase} ${invalid ? "border-beacon" : "border-ink/30"} ${props.className ?? ""}`}
    />
  );
}

export function TextArea({ invalid, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }) {
  return (
    <textarea
      {...props}
      aria-invalid={invalid || undefined}
      className={`${inputBase} min-h-28 resize-y text-base leading-relaxed ${invalid ? "border-beacon" : "border-ink/30"}`}
    />
  );
}

// real radio inputs (sr-only) so keyboard + screen readers work as usual
export function ChoiceGroup<T extends string>({
  name,
  legend,
  options,
  value,
  onChange,
  error,
  columns = "sm:grid-cols-2",
  size = "md",
}: {
  name: string;
  legend: string;
  options: { value: T; label: string; sub?: string }[];
  value: string;
  onChange: (v: T) => void;
  error?: string;
  columns?: string;
  size?: "md" | "lg";
}) {
  return (
    <fieldset aria-invalid={!!error || undefined} aria-describedby={error ? `${name}-error` : undefined}>
      <legend className="eyebrow mb-4 text-ink/75">{legend}</legend>
      <div className={`grid gap-2.5 ${columns}`}>
        {options.map((o) => (
          <label
            key={o.value}
            className={`group relative flex cursor-pointer items-center justify-between gap-4 border px-5 transition-colors duration-200 has-checked:border-ink has-checked:bg-night has-checked:text-paper has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-beacon ${
              size === "lg" ? "py-5" : "py-3.5"
            } ${error ? "border-beacon/60" : "border-ink/20 hover:border-ink/60"}`}
          >
            <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} className="sr-only" />
            <span>
              <span className={`block ${size === "lg" ? "font-display text-xl" : "text-[0.9375rem]"}`}>{o.label}</span>
              {o.sub && <span className="eyebrow mt-1 block text-[0.625rem] opacity-80">{o.sub}</span>}
            </span>
            <span
              aria-hidden="true"
              className="grid size-4 shrink-0 place-items-center rounded-full border border-current opacity-50 group-has-checked:opacity-100"
            >
              <span className="size-2 scale-0 rounded-full bg-ember transition-transform group-has-checked:scale-100" />
            </span>
          </label>
        ))}
      </div>
      {error && (
        <p id={`${name}-error`} role="alert" className="mt-2 text-sm font-medium text-beacon">
          {error}
        </p>
      )}
    </fieldset>
  );
}
