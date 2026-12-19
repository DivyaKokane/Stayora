"use client";

import React from "react";
import Link from "next/link";
import { Compass, Heart, Search, Trash2 } from "lucide-react";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { PropertyCard } from "@/components/property/PropertyCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useStayora } from "@/hooks/useStayora";

export default function FavouritesPage() {
  return (
    <AuthGuard allowedRoles={["customer"]}>
      <FavouritesContent />
    </AuthGuard>
  );
}

function FavouritesContent() {
  const { favouriteProperties, toggleFavourite, pushToast } = useStayora();

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-terracotta">
            Shortlisted Stays
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-espresso">
            Your Saved Favourites
          </h1>
          <p className="text-sm text-espresso-muted">
            Compare shortlisted PGs, flats, and hostels before scheduling visits.
          </p>
        </div>
        <Badge variant="beige" className="tabular-nums self-start sm:self-auto">
          {favouriteProperties.length} saved
        </Badge>
      </div>

      {favouriteProperties.length === 0 ? (
        <Card className="py-14 text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-beige text-terracotta">
            <Heart className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-espresso">
              No favourite properties saved yet
            </h2>
            <p className="text-sm text-espresso-muted max-w-md mx-auto">
              Tap the heart icon on any property card to keep track of stays you
              want to visit or compare.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/explore">
              <Button leftIcon={<Compass className="h-4 w-4" />}>
                Customer Home
              </Button>
            </Link>
            <Link href="/search">
              <Button
                variant="outline"
                leftIcon={<Search className="h-4 w-4" />}
              >
                Search Properties
              </Button>
            </Link>
          </div>
        </Card>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {favouriteProperties.map((property) => (
            <div key={property.id} className="space-y-2">
              <PropertyCard property={property} />
              <div className="flex items-center justify-between px-2">
                <Link
                  href={`/properties/${property.id}`}
                  className="text-xs font-semibold text-navy hover:underline"
                >
                  Open full property details
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    toggleFavourite(property.id);
                    pushToast(
                      `Removed "${property.title}" from favourites`,
                      "info"
                    );
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-danger hover:underline cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
