"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, MapPin, Star } from "lucide-react";
import { useStayora } from "@/hooks/useStayora";
import type { Property } from "@/types";
import { cn, formatInr } from "@/utils/format";

interface PropertyHorizontalCardProps {
  property: Property;
}

export function PropertyHorizontalCard({
  property,
}: PropertyHorizontalCardProps) {
  const { favourites, toggleFavourite, pushToast } = useStayora();
  const isFavourite = favourites.includes(property.id);
  const coverPhoto = property.photos[0]?.url || "/images/pg-single-room.jpg";

  const handleToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavourite(property.id);
    pushToast(
      isFavourite
        ? `Removed "${property.title}" from favourites`
        : `Saved "${property.title}" to favourites`,
      "info"
    );
  };

  return (
    <Link
      href={`/properties/${property.id}`}
      className="flex items-center gap-3.5 rounded-2xl border border-beige bg-pure-white p-3 shadow-soft transition-all hover:border-taupe hover:shadow-card"
    >
      <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-beige/40">
        <Image
          src={coverPhoto}
          alt={property.title}
          fill
          sizes="96px"
          className="object-cover"
        />
      </div>
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-bold text-espresso truncate">
            {property.title}
          </p>
          <button
            type="button"
            onClick={handleToggle}
            aria-label="Toggle favourite"
            className={cn(
              "p-1 rounded-full transition-colors cursor-pointer shrink-0",
              isFavourite
                ? "text-danger"
                : "text-espresso-muted hover:text-espresso"
            )}
          >
            <Heart className={cn("h-4 w-4", isFavourite && "fill-current")} />
          </button>
        </div>
        <p className="flex items-center gap-1 text-xs text-espresso-muted truncate">
          <MapPin className="h-3 w-3 shrink-0 text-terracotta" />
          <span className="truncate">
            {property.locality}, {property.city}
          </span>
        </p>
        <div className="flex items-center justify-between pt-0.5">
          <span className="text-sm font-extrabold text-navy tabular-nums">
            {formatInr(property.monthlyRent)}
            <span className="text-[11px] font-normal text-espresso-muted">
              /mo
            </span>
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-espresso">
            <Star className="h-3 w-3 fill-terracotta text-terracotta" />
            {property.rating > 0 ? property.rating.toFixed(1) : "New"}
          </span>
        </div>
      </div>
    </Link>
  );
}
