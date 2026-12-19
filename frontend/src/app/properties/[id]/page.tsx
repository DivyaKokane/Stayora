"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Flag,
  Heart,
  Home,
  MapPin,
  MessageSquare,
  Phone,
  Sparkles,
  Star,
  Users,
  Utensils,
} from "lucide-react";
import { AuthGuard } from "@/components/auth/AuthGuard";
import {
  EnquiryModal,
  FraudReportModal,
  ReviewModal,
  VisitRequestModal,
} from "@/components/forms/PropertyActionModals";
import { ListingStatusBadge } from "@/components/property/ListingStatusBadge";
import { CostBreakdown } from "@/components/property/CostBreakdown";
import { LocationMapPlaceholder } from "@/components/property/LocationMapPlaceholder";
import { PropertyGallery } from "@/components/property/PropertyGallery";
import { VerificationBadge } from "@/components/property/VerificationBadge";
import { VerificationPanel } from "@/components/property/VerificationPanel";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useStayora } from "@/hooks/useStayora";
import type { EnquiryType } from "@/types";
import { cn, formatInr, formatShortDate } from "@/utils/format";

export default function PropertyDetailsPage() {
  return (
    <AuthGuard allowedRoles={["customer", "provider", "admin"]}>
      <PropertyDetailsInner />
    </AuthGuard>
  );
}

function PropertyDetailsInner() {
  const params = useParams<{ id: string }>();
  const propertyId = params?.id;

  const {
    currentUser,
    properties,
    reviews,
    favourites,
    toggleFavourite,
    pushToast,
  } = useStayora();
  const isProvider = currentUser?.role === "provider";

  const property = useMemo(
    () => properties.find((item) => item.id === propertyId),
    [properties, propertyId]
  );

  const propertyReviews = useMemo(
    () =>
      reviews.filter(
        (r) => r.propertyId === propertyId && r.status === "published"
      ),
    [reviews, propertyId]
  );

  const [enquiryMode, setEnquiryMode] = useState<EnquiryType | null>(null);
  const [visitOpen, setVisitOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);

  if (!property) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center space-y-4">
        <Card className="p-8 space-y-4">
          <h1 className="text-2xl font-bold text-espresso">
            Property not found
          </h1>
          <p className="text-sm text-espresso-muted">
            This listing may have been removed or the link is incorrect.
          </p>
          <div className="flex justify-center gap-3">
            <Link href="/search">
              <Button>Browse All Stays</Button>
            </Link>
            <Link href="/explore">
              <Button variant="outline">Customer Home</Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  const isFavourite = favourites.includes(property.id);

  const handleFavourite = () => {
    toggleFavourite(property.id);
    pushToast(
      isFavourite ? "Removed from favourites" : "Saved to favourites",
      "info"
    );
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 pb-28 md:pb-12 space-y-8">
      {/* Top Breadcrumb & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={isProvider ? "/provider/properties" : "/search"}
          className="inline-flex items-center gap-2 rounded-full border border-beige bg-pure-white px-4 py-2 text-xs font-semibold text-espresso hover:border-taupe"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {isProvider ? "Back to My Properties" : "Back to Search Results"}
        </Link>

        {!isProvider && (
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleFavourite}
              leftIcon={
                <Heart
                  className={cn(
                    "h-4 w-4",
                    isFavourite && "fill-danger text-danger"
                  )}
                />
              }
            >
              {isFavourite ? "Saved" : "Save"}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setReportOpen(true)}
              className="text-danger hover:bg-[#fbeceb]"
              leftIcon={<Flag className="h-4 w-4" />}
            >
              Report Listing
            </Button>
          </div>
        )}
      </div>

      {/* Main Layout */}
      <div className="grid gap-8 lg:grid-cols-12 items-start">
        {/* Left Content Column */}
        <div className="lg:col-span-8 space-y-6">
          <PropertyGallery title={property.title} photos={property.photos} />

          {property.video && (
            <Card className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-espresso">
                  In-App Walkthrough Video
                </h2>
                <Badge variant="beige">
                  {property.video.durationSeconds}s • Captured in-app
                </Badge>
              </div>
              <video
                src={property.video.url}
                controls
                className="w-full max-h-80 rounded-2xl border border-beige bg-espresso/90"
              />
            </Card>
          )}

          {/* Header Summary */}
          <Card className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="navy">{property.category}</Badge>
              <VerificationBadge verification={property.verification} />
              {property.status !== "approved" && (
                <Badge variant="warning" className="capitalize">
                  Status: {property.status.replace("_", " ")}
                </Badge>
              )}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-espresso">
                  {property.title}
                </h1>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-espresso-muted">
                  <MapPin className="h-4 w-4 text-terracotta shrink-0" />
                  <span>
                    {property.locality}, {property.city}
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-1.5 rounded-2xl bg-ivory px-3.5 py-2 border border-beige shrink-0">
                <Star className="h-4 w-4 fill-terracotta text-terracotta" />
                <span className="text-sm font-bold text-espresso tabular-nums">
                  {property.rating > 0 ? property.rating.toFixed(1) : "New"}
                </span>
                <span className="text-xs text-espresso-muted">
                  ({propertyReviews.length} reviews)
                </span>
              </div>
            </div>

            <p className="text-sm sm:text-base leading-relaxed text-espresso-muted">
              {property.description}
            </p>

            {/* Key Quick Facts */}
            <div className="grid gap-3 sm:grid-cols-3 pt-2 border-t border-beige">
              <div className="rounded-2xl bg-ivory p-3.5 border border-beige">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-espresso-muted">
                  Occupancy & Sharing
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-espresso">
                  <Users className="h-4 w-4 text-terracotta" />
                  {property.roomSharing.join(" / ")}
                </p>
                <p className="text-xs text-espresso-muted mt-0.5">
                  {property.occupancyPreference} • {property.availableBeds} beds
                  open
                </p>
              </div>

              <div className="rounded-2xl bg-ivory p-3.5 border border-beige">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-espresso-muted">
                  Food Facilities
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-espresso">
                  <Utensils className="h-4 w-4 text-terracotta" />
                  {property.foodAvailability}
                </p>
                <p className="text-xs text-espresso-muted mt-0.5">
                  See nearby tiffin & mess options
                </p>
              </div>

              <div className="rounded-2xl bg-ivory p-3.5 border border-beige">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-espresso-muted">
                  Furnishing & Move-in
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-espresso">
                  <Home className="h-4 w-4 text-terracotta" />
                  {property.furnishedStatus}
                </p>
                <p className="text-xs text-espresso-muted mt-0.5">
                  Available: {property.availableFrom}
                </p>
              </div>
            </div>
          </Card>

          {/* Rent & Deposit Breakdown */}
          <CostBreakdown property={property} />

          {/* Amenities & Rules */}
          <div className="grid gap-6 md:grid-cols-2">
            <Card className="space-y-4">
              <h2 className="text-lg font-bold text-espresso">
                Amenities & Facilities
              </h2>
              <div className="flex flex-wrap gap-2">
                {property.amenities.map((amenity) => (
                  <span
                    key={amenity}
                    className="inline-flex items-center gap-1.5 rounded-full border border-beige bg-ivory px-3.5 py-1.5 text-xs font-semibold text-espresso"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-success" />
                    {amenity}
                  </span>
                ))}
              </div>
            </Card>

            <Card className="space-y-4">
              <h2 className="text-lg font-bold text-espresso">
                House Rules & Terms
              </h2>
              <ul className="space-y-2.5 text-sm text-espresso-muted">
                {property.rules.map((rule) => (
                  <li key={rule} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-terracotta shrink-0" />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          {/* Location Map Placeholder & Nearby Places */}
          <LocationMapPlaceholder property={property} />

          {/* Verification Transparency */}
          <VerificationPanel property={property} />

          {/* Ratings & Reviews Section (Screen J integrated) */}
          <Card className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-beige pb-4">
              <div>
                <h2 className="text-lg font-bold text-espresso">
                  Resident Ratings & Reviews ({propertyReviews.length})
                </h2>
                <p className="text-xs text-espresso-muted">
                  Real resident impressions on hygiene, food, WiFi, and deposit
                  experience
                </p>
              </div>
              {!isProvider && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setReviewOpen(true)}
                  leftIcon={<Star className="h-4 w-4 text-terracotta" />}
                >
                  Write a Review
                </Button>
              )}
            </div>

            {propertyReviews.length === 0 ? (
              <p className="text-sm text-espresso-muted py-4">
                No reviews published yet for this stay. Be the first resident to
                share your experience.
              </p>
            ) : (
              <div className="space-y-3">
                {propertyReviews.map((review) => (
                  <div
                    key={review.id}
                    className="rounded-2xl border border-beige bg-ivory/70 p-4 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-espresso">
                          {review.authorName}
                        </p>
                        <p className="text-[11px] text-espresso-muted">
                          {review.authorRole} • Stayed {review.stayedDuration}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="beige">
                          <Star className="h-3 w-3 fill-terracotta text-terracotta" />
                          {review.rating}.0
                        </Badge>
                        <span className="text-[11px] text-espresso-muted">
                          {formatShortDate(review.createdAt)}
                        </span>
                      </div>
                    </div>
                    <p className="text-sm text-espresso-muted leading-relaxed">
                      {review.comment}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Sticky Desktop Action Sidebar */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
          <Card elevated className="space-y-5">
            <div className="flex items-baseline justify-between border-b border-beige pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-espresso-muted">
                  Monthly Rent
                </p>
                <p className="text-3xl font-extrabold text-navy tabular-nums">
                  {formatInr(property.monthlyRent)}
                  <span className="text-sm font-medium text-espresso-muted">
                    /mo
                  </span>
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-espresso-muted">Security Deposit</p>
                <p className="text-sm font-bold text-espresso tabular-nums">
                  {formatInr(property.securityDeposit)}
                </p>
              </div>
            </div>

            {isProvider ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-2xl border border-beige bg-ivory px-4 py-3">
                  <span className="text-xs font-semibold text-espresso-muted">
                    Listing Status
                  </span>
                  <ListingStatusBadge status={property.status} />
                </div>
                <Link href="/provider/properties" className="block">
                  <Button size="lg" className="w-full">
                    Manage in My Properties
                  </Button>
                </Link>
                <Link href="/provider" className="block">
                  <Button variant="outline" size="lg" className="w-full">
                    Provider Home
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-2.5">
                <Button
                  size="lg"
                  className="w-full"
                  onClick={() => setEnquiryMode("express_interest")}
                  leftIcon={<Sparkles className="h-4 w-4" />}
                >
                  Express Interest
                </Button>

                <Button
                  variant="terracotta"
                  size="lg"
                  className="w-full"
                  onClick={() => setVisitOpen(true)}
                  leftIcon={<Calendar className="h-4 w-4" />}
                >
                  Request Visit
                </Button>

                <Button
                  variant="outline"
                  size="lg"
                  className="w-full"
                  onClick={() => setEnquiryMode("contact_provider")}
                  leftIcon={<Phone className="h-4 w-4" />}
                >
                  Contact Provider
                </Button>
              </div>
            )}

            {/* Provider Card */}
            <div className="rounded-2xl border border-beige bg-ivory p-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold text-espresso">
                  {property.provider.name}
                </p>
                <Badge variant="beige">{property.provider.providerType}</Badge>
              </div>
              <p className="text-xs text-espresso-muted">
                {property.provider.responseTimeLabel} •{" "}
                {property.provider.phoneMasked}
              </p>
            </div>

            {!isProvider && (
              <button
                type="button"
                onClick={() => setReportOpen(true)}
                className="w-full inline-flex items-center justify-center gap-1.5 pt-1 text-xs font-semibold text-danger hover:underline cursor-pointer"
              >
                <Flag className="h-3.5 w-3.5" />
                Report misleading listing or fake photos
              </button>
            )}
          </Card>

          {!isProvider && (
            <Card className="bg-beige/35 space-y-2">
              <p className="text-xs font-bold text-espresso">
                Looking for tiffin or laundry nearby?
              </p>
              <p className="text-xs text-espresso-muted">
                Explore verified local meal &amp; laundry providers in{" "}
                {property.city}.
              </p>
              <Link
                href={`/services?city=${encodeURIComponent(property.city)}`}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-navy hover:underline"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                View {property.city} Essential Services
              </Link>
            </Card>
          )}
        </aside>
      </div>

      {/* Anchored Mobile Bottom Action Bar */}
      {!isProvider && (
        <div className="fixed bottom-14 inset-x-0 z-30 border-t border-beige bg-pure-white/95 backdrop-blur-md px-4 py-2.5 lg:hidden">
          <div className="mx-auto flex max-w-lg items-center justify-between gap-2">
            <div>
              <p className="text-base font-extrabold text-navy tabular-nums">
                {formatInr(property.monthlyRent)}
                <span className="text-[11px] font-normal text-espresso-muted">
                  /mo
                </span>
              </p>
              <p className="text-[10px] text-espresso-muted tabular-nums">
                Dep {formatInr(property.securityDeposit)}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setVisitOpen(true)}
              >
                Visit
              </Button>
              <Button
                size="sm"
                onClick={() => setEnquiryMode("express_interest")}
              >
                Express Interest
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      {enquiryMode && (
        <EnquiryModal
          open={Boolean(enquiryMode)}
          onClose={() => setEnquiryMode(null)}
          property={property}
          mode={enquiryMode}
        />
      )}
      <VisitRequestModal
        open={visitOpen}
        onClose={() => setVisitOpen(false)}
        property={property}
      />
      <ReviewModal
        open={reviewOpen}
        onClose={() => setReviewOpen(false)}
        property={property}
      />
      <FraudReportModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        property={property}
      />
    </div>
  );
}
