import React from "react";
import { Compass, MapPin, Navigation } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import type { Property } from "@/types";

interface LocationMapPlaceholderProps {
  property: Property;
}

export function LocationMapPlaceholder({
  property,
}: LocationMapPlaceholderProps) {
  const gps = property.photos.find((p) => p.gps)?.gps;

  return (
    <Card className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-espresso">
            Location & Nearby Landmarks
          </h2>
          <p className="text-xs text-espresso-muted mt-0.5">
            {property.fullAddress}
          </p>
        </div>
        {gps && (
          <Badge variant="beige" className="tabular-nums shrink-0">
            <Compass className="h-3 w-3 text-navy" />
            {gps.lat.toFixed(4)}° N, {gps.lng.toFixed(4)}° E
          </Badge>
        )}
      </div>

      {/* Stylized Locality Map Placeholder */}
      <div className="relative overflow-hidden rounded-2xl border border-taupe/40 bg-gradient-to-br from-ivory via-beige/60 to-taupe/25 p-6">
        <div
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              "radial-gradient(#40352F 1px, transparent 1px)",
            backgroundSize: "18px 18px",
          }}
        />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-navy text-pure-white shadow-soft">
              <MapPin className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-bold text-espresso">
                {property.locality}, {property.city}
              </p>
              <p className="text-xs text-espresso-muted">
                {gps
                  ? `Field GPS pin captured at ${gps.localityLabel} (±${gps.accuracyMeters ?? 15}m)`
                  : `Locality pin • Approx. ${property.distanceToHubKm} km from primary transit/hub`}
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-pure-white px-3.5 py-1.5 text-xs font-semibold text-navy shadow-soft border border-beige shrink-0">
            <Navigation className="h-3.5 w-3.5 text-terracotta" />
            Interactive map loads in live release
          </span>
        </div>
      </div>

      {/* Nearby Facilities */}
      <div className="grid gap-3 sm:grid-cols-2">
        {property.nearbyPlaces.map((place) => (
          <div
            key={`${place.type}-${place.name}`}
            className="flex items-center justify-between rounded-2xl border border-beige bg-ivory/70 px-4 py-3"
          >
            <div>
              <p className="text-xs font-bold text-espresso">{place.name}</p>
              <p className="text-[11px] text-terracotta font-semibold">
                {place.type}
              </p>
            </div>
            <div className="text-right tabular-nums">
              <p className="text-xs font-bold text-navy">
                {place.distanceKm} km
              </p>
              {place.walkMinutes && (
                <p className="text-[11px] text-espresso-muted">
                  ~{place.walkMinutes} min walk
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
