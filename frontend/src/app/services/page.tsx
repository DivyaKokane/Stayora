"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  Search,
  Sparkles,
  Star,
  Truck,
  Utensils,
} from "lucide-react";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input, Textarea } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useStayora } from "@/hooks/useStayora";
import { INDIAN_CITIES } from "@/mock-data/locations";
import type { LocalService, LocalServiceCategory } from "@/types";
import { cn } from "@/utils/format";

const SERVICE_CATEGORIES: Array<LocalServiceCategory | "All"> = [
  "All",
  "Tiffin Service",
  "Mess Facility",
  "Food Provider",
  "Laundry Service",
];

function ServicesContent() {
  const searchParams = useSearchParams();
  const initialCity = searchParams.get("city") || "All";

  const { localServices, pushToast } = useStayora();
  const [localityFilter, setLocalityFilter] = useState(
    initialCity === "Navi Mumbai" ? "All" : initialCity
  );
  const [category, setCategory] = useState<LocalServiceCategory | "All">("All");
  const [query, setQuery] = useState("");
  const [deliveryOnly, setDeliveryOnly] = useState(false);

  const [selectedService, setSelectedService] = useState<LocalService | null>(
    null
  );
  const [callbackNote, setCallbackNote] = useState("");
  const [requestedIds, setRequestedIds] = useState<string[]>([]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return localServices.filter((svc) => {
      if (
        localityFilter !== "All" &&
        svc.locality.toLowerCase() !== localityFilter.toLowerCase()
      ) {
        return false;
      }
      if (category !== "All" && svc.category !== category) {
        return false;
      }
      if (deliveryOnly && !svc.deliveryAvailable) {
        return false;
      }
      if (q) {
        const hay = `${svc.name} ${svc.locality} ${svc.city} ${svc.highlights.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [localServices, localityFilter, category, deliveryOnly, query]);

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedService) return;
    setRequestedIds((prev) => [...prev, selectedService.id]);
    pushToast(
      `Callback requested from ${selectedService.name}. They will reach out shortly.`,
      "success"
    );
    setCallbackNote("");
    setSelectedService(null);
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-terracotta">
            <Utensils className="h-3.5 w-3.5" />
            Everyday Living Support
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-espresso">
            Tiffin, Mess, Food & Laundry Services
          </h1>
          <p className="text-sm text-espresso-muted max-w-2xl">
            Moving into a semi-furnished flat or PG without meals? Discover
            trusted neighbourhood tiffins, student messes, and doorstep laundry
            plans.
          </p>
        </div>

        <Badge variant="beige" className="tabular-nums self-start lg:self-auto">
          {filtered.length} providers available
        </Badge>
      </div>

      {/* Filters */}
      <Card className="space-y-4">
        <div className="grid gap-3 md:grid-cols-12 items-center">
          <div className="md:col-span-5">
            <Input
              id="svc-search"
              placeholder="Search service name, locality, veg tiffin, laundry..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              leftAdornment={<Search className="h-4 w-4" />}
            />
          </div>

          <div className="md:col-span-4 flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            {["All", ...(INDIAN_CITIES[0]?.localities ?? [])].map(
              (locName) => (
                <button
                  key={locName}
                  type="button"
                  onClick={() => setLocalityFilter(locName)}
                  className={cn(
                    "shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer",
                    localityFilter === locName
                      ? "bg-terracotta text-pure-white"
                      : "bg-ivory border border-beige text-espresso hover:bg-beige/50"
                  )}
                >
                  {locName === "All" ? "All Navi Mumbai" : locName}
                </button>
              )
            )}
          </div>

          <div className="md:col-span-3 flex justify-start md:justify-end">
            <button
              type="button"
              onClick={() => setDeliveryOnly((prev) => !prev)}
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer",
                deliveryOnly
                  ? "border-navy bg-navy text-pure-white"
                  : "border-beige bg-ivory text-espresso hover:border-taupe"
              )}
            >
              <Truck className="h-3.5 w-3.5" />
              <span>Doorstep Delivery Only</span>
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pt-1">
          {SERVICE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={cn(
                "shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-colors cursor-pointer",
                category === cat
                  ? "bg-navy text-pure-white"
                  : "border border-beige bg-pure-white text-espresso hover:bg-beige/40"
              )}
            >
              {cat === "All" ? "All Services" : cat}
            </button>
          ))}
        </div>
      </Card>

      {/* Grid */}
      {filtered.length === 0 ? (
        <Card className="py-12 text-center space-y-3">
          <p className="text-base font-bold text-espresso">
            No local services match those filters
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setLocalityFilter("All");
              setCategory("All");
              setQuery("");
              setDeliveryOnly(false);
            }}
          >
            Reset Filters
          </Button>
        </Card>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((svc) => {
            const requested = requestedIds.includes(svc.id);
            return (
              <Card
                key={svc.id}
                elevated
                className="flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="terracotta">{svc.category}</Badge>
                    <span className="inline-flex items-center gap-1 rounded-full bg-ivory px-2.5 py-0.5 text-xs font-bold text-espresso border border-beige">
                      <Star className="h-3 w-3 fill-terracotta text-terracotta" />
                      {svc.rating.toFixed(1)}
                    </span>
                  </div>

                  <div>
                    <h2 className="text-lg font-bold text-espresso">
                      {svc.name}
                    </h2>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-espresso-muted">
                      <MapPin className="h-3.5 w-3.5 text-terracotta shrink-0" />
                      {svc.locality}, {svc.city}
                    </p>
                  </div>

                  <p className="text-base font-extrabold text-navy tabular-nums">
                    {svc.monthlyPriceRange}
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {svc.highlights.map((item) => (
                      <span
                        key={item}
                        className="rounded-full bg-ivory border border-beige px-2.5 py-1 text-[11px] font-medium text-espresso"
                      >
                        {item}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between text-xs text-espresso-muted pt-1">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {svc.timings}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-beige pt-4">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-espresso-muted">
                    <Phone className="h-3.5 w-3.5" />
                    {svc.contactLabel}
                  </span>
                  {requested ? (
                    <Badge variant="success">
                      <CheckCircle2 className="h-3 w-3" />
                      Callback Requested
                    </Badge>
                  ) : (
                    <Button
                      size="sm"
                      onClick={() => setSelectedService(svc)}
                      leftIcon={<Sparkles className="h-3.5 w-3.5" />}
                    >
                      Enquire Plan
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Enquiry Modal */}
      <Modal
        open={Boolean(selectedService)}
        onClose={() => setSelectedService(null)}
        title={
          selectedService
            ? `Enquire: ${selectedService.name}`
            : "Enquire Service"
        }
        subtitle={
          selectedService
            ? `${selectedService.category} • ${selectedService.locality}, ${selectedService.city}`
            : undefined
        }
      >
        {selectedService && (
          <form onSubmit={handleRequestSubmit} className="space-y-4">
            <div className="rounded-2xl border border-beige bg-ivory p-4 text-xs space-y-1">
              <p className="font-bold text-espresso">
                Typical Plans: {selectedService.monthlyPriceRange}
              </p>
              <p className="text-espresso-muted">
                Timings: {selectedService.timings}
              </p>
            </div>

            <Textarea
              id="svc-note"
              label="Meal / Laundry Preference or Drop-off Address"
              rows={3}
              placeholder="e.g., Need weekday veg lunch + dinner delivered near 4th Block Koramangala"
              value={callbackNote}
              onChange={(e) => setCallbackNote(e.target.value)}
              required
            />

            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setSelectedService(null)}
              >
                Cancel
              </Button>
              <Button type="submit">Request Callback</Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}

export default function ServicesPage() {
  return (
    <AuthGuard allowedRoles={["customer"]}>
      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-10 text-sm text-espresso-muted">
            Loading local essential services...
          </div>
        }
      >
        <ServicesContent />
      </Suspense>
    </AuthGuard>
  );
}
