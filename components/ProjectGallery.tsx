"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { PropertyImage } from "@/components/ui/PropertyImage";

export function ProjectGallery({ images, title }: { images: string[]; title: string }) {
  const [active, setActive] = useState(0);

  return (
    <div>
      <PropertyImage
        src={images[active]}
        alt={title}
        className="aspect-[16/10] w-full rounded-[var(--radius-lg)] shadow-card"
      />
      <div className="mt-3 grid grid-cols-4 gap-3">
        {images.map((img, i) => (
          <button
            key={i}
            onClick={() => setActive(i)}
            className={cn(
              "overflow-hidden rounded-[14px] border-2 transition-colors",
              active === i ? "border-foreground" : "border-transparent",
            )}
            aria-label={`تصویر ${i + 1}`}
          >
            <PropertyImage src={img} alt={`${title} ${i + 1}`} className="aspect-[4/3] w-full" />
          </button>
        ))}
      </div>
    </div>
  );
}
