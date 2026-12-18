"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Camera, Clock, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import type { PhotoCaptureMetadata } from "@/types";
import { cn, formatCaptureTimestamp } from "@/utils/format";

interface PropertyGalleryProps {
  title: string;
  photos: PhotoCaptureMetadata[];
}

export function PropertyGallery({ title, photos }: PropertyGalleryProps) {
  const safePhotos =
    photos.length > 0
      ? photos
      : [
          {
            id: "fallback",
            url: "/images/pg-single-room.jpg",
            caption: title,
            capturedAt: new Date().toISOString(),
            captureMethod: "verified_seed" as const,
            watermarkLabel: "STAYORA PREVIEW",
          },
        ];

  const [activeIndex, setActiveIndex] = useState(0);
  const current = safePhotos[Math.min(activeIndex, safePhotos.length - 1)];

  return (
    <div className="space-y-3">
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-3xl border border-beige bg-beige/40 shadow-card">
        <Image
          src={current.url}
          alt={current.caption || title}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 65vw"
          className="object-cover"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-espresso/65 via-transparent to-espresso/15" />

        {/* Capture Watermark & Metadata Overlay */}
        <div className="absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2">
          <Badge variant="navy" className="shadow-sm">
            <Camera className="h-3 w-3" />
            {current.watermarkLabel}
          </Badge>
          <span className="rounded-full bg-espresso/75 px-3 py-1 text-[11px] font-medium text-pure-white backdrop-blur-sm">
            Photo {activeIndex + 1} of {safePhotos.length}
          </span>
        </div>

        <div className="absolute bottom-4 left-4 right-4 flex flex-col sm:flex-row sm:items-end justify-between gap-2 text-pure-white">
          <div>
            <p className="text-sm font-semibold">{current.caption}</p>
            <div className="mt-1 flex flex-wrap items-center gap-3 text-[11px] text-pure-white/90">
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3 w-3" />
                Captured {formatCaptureTimestamp(current.capturedAt)}
              </span>
              {current.gps && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {current.gps.localityLabel} ({current.gps.lat.toFixed(4)},{" "}
                  {current.gps.lng.toFixed(4)})
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {safePhotos.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {safePhotos.map((photo, index) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              className={cn(
                "relative h-20 w-28 shrink-0 overflow-hidden rounded-2xl border-2 transition-all cursor-pointer",
                index === activeIndex
                  ? "border-navy ring-2 ring-navy/25"
                  : "border-beige opacity-75 hover:opacity-100"
              )}
            >
              <Image
                src={photo.url}
                alt={photo.caption}
                fill
                sizes="112px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
