"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, MapPin, Star, Users } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { VerificationBadge } from "@/components/property/VerificationBadge";
import { useStayora } from "@/hooks/useStayora";
import type { Property } from "@/types";
import { cn, formatInr } from "@/utils/format";

interface PropertyCardProps {
  property: Property;
  matchScore?: number;
}

export function PropertyCard({ property, matchScore }: PropertyCardProps) {
  const { favourites, toggleFavourite, pushToast } = useStayora();
  const isFavourite = favourites.includes(property.id);
  const coverPhoto = property.photos[0]?.url || "/images/pg-single-room.jpg";

  const handleToggleFavourite = (e: React.MouseEvent) => {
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
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-beige bg-pure-white shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card">
      <Link href={`/properties/${property.id}`} className="relative block aspect-[4/3] overflow-hidden bg-beige/40">
        <Image
          src={coverPhoto}
          alt={property.title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-espresso/55 via-transparent to-espresso/15" />

        {/* Top badges */}
        <div className="absolute top-3 left-3 right-12 flex flex-wrap items-center gap-1.5">
          <Badge variant="navy" className="shadow-sm">
            {property.category}
          </Badge>
          <VerificationBadge verification={property.verification} compact />
        </div>

        {/* Favourite button */}
        <button
          type="button"
          onClick={handleToggleFavourite}
          aria-label={isFavourite ? "Remove from favourites" : "Save to favourites"}
          className={cn(
            "absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full border transition-all cursor-pointer",
            isFavourite
              ? "border-pure-white/40 bg-pure-white text-danger shadow-sm"
              : "border-pure-white/30 bg-espresso/45 text-pure-white hover:bg-pure-white hover:text-espresso"
          )}
        >
          <Heart className={cn("h-4 w-4", isFavourite && "fill-current")} />
        </button>

        {/* Bottom overlay summary (Reference 1/2 inspired) */}
        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2 text-pure-white">
          <div className="min-w-0">
            <p className="flex items-center gap-1 text-xs font-medium text-pure-white/95 truncate">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">
                {property.locality}, {property.city}
              </span>
            </p>
          </div>
          {property.rating > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-pure-white/95 px-2.5 py-0.5 text-xs font-semibold text-espresso shrink-0">
              <Star className="h-3 w-3 fill-terracotta text-terracotta" />
              {property.rating.toFixed(1)}
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5 space-y-3.5">
        <div className="space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <Link
              href={`/properties/${property.id}`}
              className="text-base font-bold text-espresso leading-snug hover:text-navy transition-colors line-clamp-1"
            >
              {property.title}
            </Link>
            {typeof matchScore === "number" && matchScore >= 40 && (
              <Badge variant="terracotta" className="shrink-0">
                Good Match
              </Badge>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-espresso-muted">
            <span className="inline-flex items-center gap-1">
              <Users className="h-3.5 w-3.5 text-terracotta" />
              {property.roomSharing.join(" / ")}
            </span>
            <span>•</span>
            <span>{property.occupancyPreference}</span>
            <span>•</span>
            <span>{property.foodAvailability}</span>
          </div>
        </div>

        {/* Facilities pills */}
        <div className="flex flex-wrap gap-1.5">
          {property.amenities.slice(0, 3).map((amenity) => (
            <span
              key={amenity}
              className="rounded-full bg-ivory px-2.5 py-1 text-[11px] font-medium text-espresso-muted border border-beige"
            >
              {amenity}
            </span>
          ))}
          {property.amenities.length > 3 && (
            <span className="rounded-full bg-beige/55 px-2.5 py-1 text-[11px] font-medium text-espresso">
              +{property.amenities.length - 3} more
            </span>
          )}
        </div>

        {/* Pricing Footer */}
        <div className="flex items-end justify-between border-t border-beige/80 pt-3">
          <div>
            <p className="text-lg font-extrabold text-espresso tabular-nums leading-none">
              {formatInr(property.monthlyRent)}
              <span className="text-xs font-medium text-espresso-muted">/mo</span>
            </p>
            <p className="mt-1 text-[11px] text-espresso-muted tabular-nums">
              Deposit {formatInr(property.securityDeposit)}
            </p>
          </div>
          <Link
            href={`/properties/${property.id}`}
            className="inline-flex h-9 items-center rounded-full bg-navy px-4 text-xs font-semibold text-pure-white transition-colors hover:bg-[#152136]"
          >
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
}
