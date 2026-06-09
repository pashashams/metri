import { cn } from "@/lib/utils";

/* Form field primitives built on the shared `.input` / `.label` classes. */

interface FieldBase {
  label?: string;
  error?: string;
  hint?: string;
  /** Extra classes for the wrapper. */
  className?: string;
  /** Extra classes for the control itself. */
  inputClassName?: string;
}

export function Input({
  label,
  error,
  hint,
  className,
  inputClassName,
  id,
  name,
  ...props
}: FieldBase & React.InputHTMLAttributes<HTMLInputElement>) {
  const fieldId = id ?? name;
  return (
    <div className={className}>
      {label && (
        <label htmlFor={fieldId} className="label">
          {label}
        </label>
      )}
      <input
        id={fieldId}
        name={name}
        aria-invalid={error ? true : undefined}
        className={cn(
          "input",
          error && "border-danger focus:border-danger focus:ring-danger/[0.06]",
          inputClassName,
        )}
        {...props}
      />
      {error ? (
        <p className="mt-1.5 text-[12px] text-danger">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-[12px] text-muted">{hint}</p>
      ) : null}
    </div>
  );
}

export function Textarea({
  label,
  error,
  hint,
  className,
  inputClassName,
  id,
  name,
  ...props
}: FieldBase & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const fieldId = id ?? name;
  return (
    <div className={className}>
      {label && (
        <label htmlFor={fieldId} className="label">
          {label}
        </label>
      )}
      <textarea
        id={fieldId}
        name={name}
        aria-invalid={error ? true : undefined}
        className={cn(
          "input h-auto resize-none py-3 leading-7",
          error && "border-danger focus:border-danger focus:ring-danger/[0.06]",
          inputClassName,
        )}
        {...props}
      />
      {error ? (
        <p className="mt-1.5 text-[12px] text-danger">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-[12px] text-muted">{hint}</p>
      ) : null}
    </div>
  );
}
