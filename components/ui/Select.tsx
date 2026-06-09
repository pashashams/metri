import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Generic native <select> styled with the shared `.input` class. Generalized
 * from the local Select previously embedded in SearchFilterBar so it can be
 * reused across filters, forms and the secondary-market order form.
 */

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps
  extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "className"> {
  label?: string;
  error?: string;
  options: (string | SelectOption)[];
  placeholder?: string;
  className?: string;
  inputClassName?: string;
}

export function Select({
  label,
  error,
  options,
  placeholder,
  className,
  inputClassName,
  id,
  name,
  ...props
}: SelectProps) {
  const fieldId = id ?? name;
  return (
    <div className={className}>
      {label && (
        <label htmlFor={fieldId} className="label">
          {label}
        </label>
      )}
      <div className="relative">
        <select
          id={fieldId}
          name={name}
          aria-invalid={error ? true : undefined}
          className={cn(
            "input appearance-none pl-9 text-foreground",
            error && "border-danger focus:border-danger focus:ring-danger/[0.06]",
            inputClassName,
          )}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((o) => {
            const value = typeof o === "string" ? o : o.value;
            const text = typeof o === "string" ? o : o.label;
            return (
              <option key={value} value={value}>
                {text}
              </option>
            );
          })}
        </select>
        <ChevronDown
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
          strokeWidth={1.7}
        />
      </div>
      {error && <p className="mt-1.5 text-[12px] text-danger">{error}</p>}
    </div>
  );
}
