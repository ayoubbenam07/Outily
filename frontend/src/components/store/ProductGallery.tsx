"use client";

import * as React from "react";
import { Maximize2, Moon } from "lucide-react";
import { cn } from "@/lib/utils";
import { ImageZoomLightbox } from "@/components/store/ImageZoomLightbox";
import type { ProductImage } from "@/types/api.types";

interface ProductGalleryProps {
  images: ProductImage[];
  title: string;
}

export function ProductGallery({ images, title }: ProductGalleryProps) {
  const sorted = React.useMemo(
    () => [...images].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    [images]
  );
  const [selectedIdx, setSelectedIdx] = React.useState(0);
  const [lightboxOpen, setLightboxOpen] = React.useState(false);
  const [isHoverZoom, setIsHoverZoom] = React.useState(false);
  const [zoomOrigin, setZoomOrigin] = React.useState({ x: 50, y: 50 });

  const active = sorted[selectedIdx] ?? sorted[0];
  const darkIdx = sorted.findIndex((i) => i.isDarkDemo);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !active?.url) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin({
      x: Math.min(100, Math.max(0, x)),
      y: Math.min(100, Math.max(0, y)),
    });
    if (!isHoverZoom) setIsHoverZoom(true);
  };

  const handlePointerLeave = () => {
    setIsHoverZoom(false);
  };

  return (
    <div className="space-y-3">
      {/* Main #F4F4F5 Square Viewer */}
      <div
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onClick={() => {
          if (active?.url) setLightboxOpen(true);
        }}
        className={cn(
          "group relative aspect-square w-full overflow-hidden rounded-xl border border-[#E4E4E7] bg-[#F4F4F5]",
          active?.url && "cursor-zoom-in"
        )}
      >
        {active?.url ? (
          <img
            src={active.url}
            alt={active.alt || title}
            style={{
              transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
              transform: isHoverZoom ? "scale(1.5)" : "scale(1)",
            }}
            className="h-full w-full object-cover transition-transform duration-150 ease-out"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm font-medium text-[#A1A1AA]">
            OUTILY STUDIO
          </div>
        )}

        {darkIdx !== -1 && (
          <button
            type="button"
            suppressHydrationWarning
            onPointerMove={(e) => e.stopPropagation()}
            onMouseEnter={() => setIsHoverZoom(false)}
            onClick={(e) => {
              e.stopPropagation();
              setSelectedIdx((prev) => (prev === darkIdx ? 0 : darkIdx));
            }}
            className={cn(
              "absolute bottom-3 start-3 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
              selectedIdx === darkIdx
                ? "border-[#111111] bg-[#111111] text-white"
                : "border-[#E4E4E7] bg-white/95 text-[#111111] hover:border-[#111111]"
            )}
          >
            <Moon className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>{selectedIdx === darkIdx ? "Vue Studio" : "Démo Nuit"}</span>
          </button>
        )}

        {active?.url && (
          <button
            type="button"
            suppressHydrationWarning
            aria-label="Agrandir l'image"
            onPointerMove={(e) => e.stopPropagation()}
            onMouseEnter={() => setIsHoverZoom(false)}
            onClick={(e) => {
              e.stopPropagation();
              setLightboxOpen(true);
            }}
            className="absolute bottom-3 end-3 inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E4E4E7] bg-white/95 text-[#111111] transition-colors hover:border-[#111111]"
          >
            <Maximize2 className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        )}
      </div>

      {/* Thumbnails */}
      {sorted.length > 1 && (
        <div className="grid grid-cols-5 gap-2.5">
          {sorted.map((img, idx) => (
            <button
              key={`${img.url}-${idx}`}
              type="button"
              suppressHydrationWarning
              onClick={() => setSelectedIdx(idx)}
              className={cn(
                "relative aspect-square overflow-hidden rounded-lg border bg-[#F4F4F5] transition-all",
                selectedIdx === idx
                  ? "border-[#111111] ring-1 ring-[#111111]"
                  : "border-[#E4E4E7] opacity-75 hover:opacity-100"
              )}
            >
              <img
                src={img.url}
                alt={img.alt || `${title} ${idx + 1}`}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      <ImageZoomLightbox
        images={sorted}
        initialIndex={selectedIdx}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        title={title}
      />
    </div>
  );
}
