"use client";

import * as React from "react";
import {
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  RotateCcw,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface ZoomableImage {
  url: string;
  alt?: string;
}

interface ImageZoomLightboxProps {
  images: ZoomableImage[];
  initialIndex?: number;
  isOpen: boolean;
  onClose: () => void;
  title?: string;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.25;

export function ImageZoomLightbox({
  images,
  initialIndex = 0,
  isOpen,
  onClose,
  title = "Image",
}: ImageZoomLightboxProps) {
  const [index, setIndex] = React.useState(initialIndex);
  const [zoom, setZoom] = React.useState(1);
  const [pan, setPan] = React.useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = React.useState(false);

  const containerRef = React.useRef<HTMLDivElement>(null);
  const dragStartRef = React.useRef<{
    x: number;
    y: number;
    panX: number;
    panY: number;
    moved: boolean;
  } | null>(null);
  const pinchStartDistRef = React.useRef<number | null>(null);
  const pinchStartZoomRef = React.useRef<number>(1);

  React.useEffect(() => {
    if (isOpen) {
      setIndex(Math.min(Math.max(0, initialIndex), Math.max(0, images.length - 1)));
      setZoom(1);
      setPan({ x: 0, y: 0 });
    }
  }, [isOpen, initialIndex, images.length]);

  const resetZoom = React.useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  const clampPan = React.useCallback(
    (nextX: number, nextY: number, currentZoom: number) => {
      if (currentZoom <= 1 || !containerRef.current) {
        return { x: 0, y: 0 };
      }
      const rect = containerRef.current.getBoundingClientRect();
      const maxX = ((currentZoom - 1) * rect.width) / 2;
      const maxY = ((currentZoom - 1) * rect.height) / 2;
      return {
        x: Math.min(maxX, Math.max(-maxX, nextX)),
        y: Math.min(maxY, Math.max(-maxY, nextY)),
      };
    },
    []
  );

  const updateZoom = React.useCallback(
    (nextZoom: number) => {
      const clamped = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Number(nextZoom.toFixed(2))));
      setZoom(clamped);
      if (clamped <= 1) {
        setPan({ x: 0, y: 0 });
      } else {
        setPan((prev) => clampPan(prev.x, prev.y, clamped));
      }
    },
    [clampPan]
  );

  const goToIndex = React.useCallback(
    (nextIdx: number) => {
      if (images.length === 0) return;
      const wrapped = (nextIdx + images.length) % images.length;
      setIndex(wrapped);
      resetZoom();
    },
    [images.length, resetZoom]
  );

  // Lock body scroll & handle keyboard shortcuts
  React.useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowLeft") {
        goToIndex(index - 1);
      } else if (e.key === "ArrowRight") {
        goToIndex(index + 1);
      } else if (e.key === "+" || e.key === "=") {
        updateZoom(zoom + ZOOM_STEP);
      } else if (e.key === "-") {
        updateZoom(zoom - ZOOM_STEP);
      } else if (e.key === "0") {
        resetZoom();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose, goToIndex, index, updateZoom, zoom, resetZoom]);

  if (!isOpen || images.length === 0) return null;

  const active = images[index] ?? images[0];

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.25 : -0.25;
    updateZoom(zoom + delta);
  };

  const handleDoubleClick = () => {
    if (zoom > 1) {
      resetZoom();
    } else {
      updateZoom(2);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (zoom <= 1) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
      dragStartRef.current.moved = true;
    }
    setPan(
      clampPan(
        dragStartRef.current.panX + dx,
        dragStartRef.current.panY + dy,
        zoom
      )
    );
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDragging(false);
    dragStartRef.current = null;
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchStartDistRef.current = Math.hypot(dx, dy);
      pinchStartZoomRef.current = zoom;
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && pinchStartDistRef.current) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const scale = dist / pinchStartDistRef.current;
      updateZoom(pinchStartZoomRef.current * scale);
    }
  };

  const handleTouchEnd = () => {
    pinchStartDistRef.current = null;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={active.alt || title}
      className="fixed inset-0 z-50 flex flex-col bg-white/95 text-[#111111] backdrop-blur-sm select-none"
    >
      {/* Top Toolbar */}
      <div className="flex items-center justify-between border-b border-[#E4E4E7] bg-white px-4 py-2.5 md:px-6">
        <div className="flex items-center gap-3">
          {images.length > 1 && (
            <span className="tabular-nums text-xs font-medium text-[#52525B]">
              {index + 1} / {images.length}
            </span>
          )}
          <span className="hidden max-w-xs truncate text-xs font-medium text-[#111111] sm:inline">
            {active.alt || title}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => updateZoom(zoom - ZOOM_STEP)}
            disabled={zoom <= MIN_ZOOM}
            aria-label="Zoom out"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E4E4E7] bg-white text-[#111111] transition-colors hover:border-[#111111] disabled:opacity-35"
          >
            <Minus className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>

          <span className="min-w-[3rem] text-center tabular-nums text-xs font-medium text-[#52525B]">
            {Math.round(zoom * 100)}%
          </span>

          <button
            type="button"
            onClick={() => updateZoom(zoom + ZOOM_STEP)}
            disabled={zoom >= MAX_ZOOM}
            aria-label="Zoom in"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E4E4E7] bg-white text-[#111111] transition-colors hover:border-[#111111] disabled:opacity-35"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>

          {zoom > 1 && (
            <button
              type="button"
              onClick={resetZoom}
              aria-label="Reset zoom"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E4E4E7] bg-white text-[#111111] transition-colors hover:border-[#111111]"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="ms-1.5 inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E4E4E7] bg-[#111111] text-white transition-colors hover:bg-[#27272A]"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      {/* Main Viewport */}
      <div
        ref={containerRef}
        onWheel={handleWheel}
        onDoubleClick={handleDoubleClick}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className={cn(
          "relative flex flex-1 items-center justify-center overflow-hidden bg-[#F4F4F5] p-4 touch-none",
          zoom > 1
            ? isDragging
              ? "cursor-grabbing"
              : "cursor-grab"
            : "cursor-zoom-in"
        )}
      >
        <img
          src={active.url}
          alt={active.alt || title}
          draggable={false}
          onClick={(e) => {
            e.stopPropagation();
            if (zoom === 1) {
              updateZoom(1.5);
            }
          }}
          style={{
            transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
            transition: isDragging ? "none" : "transform 180ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
          className="max-h-full max-w-full rounded-lg object-contain select-none"
        />

        {/* Prev / Next arrows */}
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goToIndex(index - 1);
              }}
              aria-label="Previous image"
              className="absolute start-3 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E4E4E7] bg-white/95 text-[#111111] transition-colors hover:border-[#111111] md:start-6"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goToIndex(index + 1);
              }}
              aria-label="Next image"
              className="absolute end-3 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E4E4E7] bg-white/95 text-[#111111] transition-colors hover:border-[#111111] md:end-6"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </>
        )}
      </div>

      {/* Bottom Thumbnails */}
      {images.length > 1 && (
        <div className="flex items-center justify-center gap-2 border-t border-[#E4E4E7] bg-white px-4 py-2.5 overflow-x-auto">
          {images.map((img, idx) => (
            <button
              key={`${img.url}-${idx}`}
              type="button"
              onClick={() => goToIndex(idx)}
              className={cn(
                "relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border bg-[#F4F4F5] transition-all",
                idx === index
                  ? "border-[#111111] ring-1 ring-[#111111] opacity-100"
                  : "border-[#E4E4E7] opacity-65 hover:opacity-100"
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
    </div>
  );
}
