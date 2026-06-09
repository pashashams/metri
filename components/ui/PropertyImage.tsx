import { cn } from "@/lib/utils";

/**
 * Realistic property photo wrapper. Uses a native <img> (so it works without
 * the Next image optimizer config) over a warm neutral placeholder, with
 * object-cover and rounded corners for the premium real-estate look.
 */
export function PropertyImage({
  src,
  alt,
  className,
  imgClassName,
}: {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
}) {
  return (
    <div className={cn("relative overflow-hidden bg-surface-warm", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className={cn(
          "h-full w-full object-cover transition-transform duration-700 will-change-transform",
          imgClassName,
        )}
      />
    </div>
  );
}
