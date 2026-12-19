"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertTriangle,
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Flag,
  LogOut,
  MapPin,
  MessageSquare,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { stayoraApi } from "@/api/stayoraApi";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { ListingStatusBadge } from "@/components/property/ListingStatusBadge";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useStayora } from "@/hooks/useStayora";
import { cn, formatCaptureTimestamp, formatInr, formatShortDate } from "@/utils/format";

type ListingFilter = "pending" | "all" | "approved" | "flagged";

function AdminModerationContent() {
  const {
    currentUser,
    properties,
    pendingProperties,
    fraudReports,
    reviews,
    enquiries,
    visits,
    updateListingDecision,
    updateFraudReportStatus,
    moderateReviewStatus,
    signOut,
    pushToast,
  } = useStayora();

  const [listingFilter, setListingFilter] = useState<ListingFilter>("pending");
  const [rejectReasons, setRejectReasons] = useState<Record<string, string>>(
    {}
  );

  const visibleListings = useMemo(() => {
    if (listingFilter === "pending") return pendingProperties;
    if (listingFilter === "approved") {
      return properties.filter((p) => p.status === "approved");
    }
    if (listingFilter === "flagged") {
      return properties.filter(
        (p) =>
          p.status === "rejected" ||
          p.status === "changes_requested" ||
          p.status === "suspended"
      );
    }
    return properties;
  }, [listingFilter, properties, pendingProperties]);

  const approvedCount = properties.filter((p) => p.status === "approved").length;
  const openFraudCount = fraudReports.filter(
    (r) => r.status === "open" || r.status === "under_review"
  ).length;

  const handleListingAction = async (
    propertyId: string,
    decision: "approved" | "rejected" | "changes_requested" | "suspended"
  ) => {
    const reason = rejectReasons[propertyId]?.trim();
    const res = await stayoraApi.admin.reviewListing(
      propertyId,
      decision,
      reason
    );
    updateListingDecision(propertyId, decision, reason);
    pushToast(
      res.message || `Listing status updated to ${decision}.`,
      decision === "approved" ? "success" : "warning"
    );
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Top Single-Admin Header */}
      <Card elevated className="p-6 sm:p-8 bg-pure-white">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="navy">
                <ShieldCheck className="h-3 w-3" />
                Single-Admin Moderation Desk
              </Badge>
              <Badge variant="beige">
                {currentUser?.name || "Nandini Menon"} ({currentUser?.email || "moderation@stayora.in"})
              </Badge>
            </div>
            <h1 className="font-editorial text-2xl sm:text-4xl font-semibold text-espresso">
              Stayora Moderation &amp; Verification Console
            </h1>
            <p className="text-sm text-espresso-muted max-w-2xl">
              Review pending Navi Mumbai property submissions, verify live-capture
              timestamp &amp; GPS metadata, resolve fraud reports, and monitor
              customer activity.
            </p>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={signOut}
            leftIcon={<LogOut className="h-4 w-4" />}
          >
            Sign Out Admin
          </Button>
        </div>

        {/* Summary Metrics */}
        <div className="mt-6 grid gap-4 grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-beige bg-ivory p-4 space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-espresso-muted">
              <Clock className="h-3.5 w-3.5 text-warning" />
              Pending Review
            </span>
            <p className="text-2xl font-extrabold text-navy tabular-nums">
              {pendingProperties.length}
            </p>
          </div>
          <div className="rounded-2xl border border-beige bg-ivory p-4 space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-espresso-muted">
              <Building2 className="h-3.5 w-3.5 text-success" />
              Approved Live
            </span>
            <p className="text-2xl font-extrabold text-navy tabular-nums">
              {approvedCount}
            </p>
          </div>
          <div className="rounded-2xl border border-beige bg-ivory p-4 space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-espresso-muted">
              <AlertTriangle className="h-3.5 w-3.5 text-danger" />
              Open Fraud Reports
            </span>
            <p className="text-2xl font-extrabold text-navy tabular-nums">
              {openFraudCount}
            </p>
          </div>
          <div className="rounded-2xl border border-beige bg-ivory p-4 space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-espresso-muted">
              <CalendarClock className="h-3.5 w-3.5 text-terracotta" />
              Enquiries &amp; Visits
            </span>
            <p className="text-2xl font-extrabold text-navy tabular-nums">
              {enquiries.length} / {visits.length}
            </p>
          </div>
        </div>
      </Card>

      {/* Property Verification & Review Queue */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-espresso">
            Listing Verification Queue ({visibleListings.length})
          </h2>

          <div className="flex flex-wrap gap-2">
            {(
              [
                { key: "pending", label: `Pending (${pendingProperties.length})` },
                { key: "approved", label: `Approved (${approvedCount})` },
                { key: "flagged", label: "Rejected / Suspended" },
                { key: "all", label: `All (${properties.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setListingFilter(tab.key)}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                  listingFilter === tab.key
                    ? "bg-navy text-pure-white"
                    : "border border-beige bg-pure-white text-espresso hover:bg-beige/40"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {visibleListings.length === 0 ? (
          <Card className="py-10 text-center text-sm text-espresso-muted">
            No listings in this moderation view.
          </Card>
        ) : (
          <div className="grid gap-5 lg:grid-cols-2">
            {visibleListings.map((prop) => {
              const photo = prop.photos[0];
              return (
                <Card key={prop.id} elevated className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-2xl border border-beige bg-beige/40">
                        <Image
                          src={photo?.url || "/images/pg-single-room.jpg"}
                          alt={prop.title}
                          fill
                          sizes="96px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <ListingStatusBadge status={prop.status} />
                          <Badge variant="beige">{prop.category}</Badge>
                        </div>
                        <h3 className="mt-1.5 text-base font-bold text-espresso line-clamp-1">
                          {prop.title}
                        </h3>
                        <p className="text-xs text-espresso-muted">
                          {prop.locality}, {prop.city} •{" "}
                          <strong className="text-navy tabular-nums">
                            {formatInr(prop.monthlyRent)}/mo
                          </strong>{" "}
                          • Dep {formatInr(prop.securityDeposit)}
                        </p>
                      </div>
                    </div>

                    <Link href={`/properties/${prop.id}`}>
                      <Button
                        variant="ghost"
                        size="sm"
                        leftIcon={<Eye className="h-3.5 w-3.5" />}
                      >
                        Inspect
                      </Button>
                    </Link>
                  </div>

                  {photo && (
                    <div className="rounded-2xl border border-beige bg-ivory p-3.5 text-xs space-y-1">
                      <p className="font-bold text-espresso">
                        Field Photo Evidence ({prop.photos.length} photo(s) •{" "}
                        {photo.captureMethod === "in_app_camera"
                          ? "In-App Camera"
                          : "Curated Verification"}
                        )
                      </p>
                      <p className="text-espresso-muted">
                        Captured: {formatCaptureTimestamp(photo.capturedAt)}
                      </p>
                      {photo.gps && (
                        <p className="inline-flex items-center gap-1 text-success font-medium">
                          <MapPin className="h-3 w-3" />
                          GPS {photo.gps.lat.toFixed(4)},{" "}
                          {photo.gps.lng.toFixed(4)} ({photo.gps.localityLabel})
                        </p>
                      )}
                    </div>
                  )}

                  <Input
                    id={`rej-${prop.id}`}
                    placeholder="Admin review note (optional for approve, recommended for reject/changes)..."
                    value={rejectReasons[prop.id] || ""}
                    onChange={(e) =>
                      setRejectReasons((prev) => ({
                        ...prev,
                        [prop.id]: e.target.value,
                      }))
                    }
                  />

                  <div className="flex flex-wrap gap-2">
                    {prop.status !== "approved" && (
                      <Button
                        size="sm"
                        onClick={() => handleListingAction(prop.id, "approved")}
                        leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
                      >
                        Approve Listing
                      </Button>
                    )}
                    {prop.status !== "changes_requested" && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          handleListingAction(prop.id, "changes_requested")
                        }
                      >
                        Request Changes
                      </Button>
                    )}
                    {prop.status !== "rejected" && (
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => handleListingAction(prop.id, "rejected")}
                        leftIcon={<XCircle className="h-3.5 w-3.5" />}
                      >
                        Reject
                      </Button>
                    )}
                    {prop.status === "approved" && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleListingAction(prop.id, "suspended")}
                        className="text-danger hover:bg-[#fbeceb]"
                      >
                        Suspend
                      </Button>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {/* Fraud Reports + Review Moderation + Enquiries/Visits Monitor */}
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Fraud Queue */}
        <Card className="lg:col-span-5 space-y-4">
          <h2 className="text-lg font-bold text-espresso flex items-center gap-2">
            <Flag className="h-4 w-4 text-danger" />
            Fraud &amp; Photo Reports ({fraudReports.length})
          </h2>
          <div className="space-y-3">
            {fraudReports.map((rep) => (
              <div
                key={rep.id}
                className="rounded-2xl border border-beige bg-ivory p-4 space-y-2 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-espresso">
                    {rep.propertyTitle}
                  </span>
                  <Badge
                    variant={
                      rep.status === "resolved"
                        ? "success"
                        : rep.status === "dismissed"
                          ? "beige"
                          : "warning"
                    }
                    className="capitalize"
                  >
                    {rep.status.replace("_", " ")}
                  </Badge>
                </div>
                <p className="text-[11px] font-semibold text-terracotta">
                  {rep.reason} • Reported by {rep.reporterName}
                </p>
                <p className="text-espresso-muted">{rep.details}</p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={async () => {
                      await stayoraApi.admin.updateReportStatus(
                        rep.id,
                        "under_review"
                      );
                      updateFraudReportStatus(rep.id, "under_review");
                      pushToast("Report marked Under Review.", "info");
                    }}
                  >
                    Under Review
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={async () => {
                      await stayoraApi.admin.updateReportStatus(
                        rep.id,
                        "resolved"
                      );
                      updateFraudReportStatus(rep.id, "resolved");
                      pushToast("Report resolved.", "success");
                    }}
                  >
                    Resolve
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={async () => {
                      await stayoraApi.admin.updateReportStatus(
                        rep.id,
                        "dismissed"
                      );
                      updateFraudReportStatus(rep.id, "dismissed");
                    }}
                  >
                    Dismiss
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Review Moderation + Platform Enquiries/Visits Monitor */}
        <div className="lg:col-span-7 space-y-6">
          <Card className="space-y-4">
            <h2 className="text-lg font-bold text-espresso">
              Resident Review Moderation ({reviews.length})
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {reviews.slice(0, 6).map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-2xl border border-beige bg-ivory p-3.5 text-xs space-y-1.5 flex flex-col justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-espresso truncate">
                        {rev.authorName}
                      </span>
                      <Badge
                        variant={
                          rev.status === "published" ? "success" : "warning"
                        }
                      >
                        {rev.status}
                      </Badge>
                    </div>
                    <p className="text-[11px] font-medium text-terracotta truncate">
                      {rev.propertyTitle}
                    </p>
                    <p className="text-espresso-muted line-clamp-2">
                      {rev.comment}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      const nextStatus =
                        rev.status === "published" ? "hidden" : "published";
                      await stayoraApi.admin.moderateReview(rev.id, nextStatus);
                      moderateReviewStatus(rev.id, nextStatus);
                    }}
                    className="inline-flex items-center gap-1 pt-1 font-semibold text-navy hover:underline cursor-pointer"
                  >
                    <EyeOff className="h-3 w-3" />
                    {rev.status === "published"
                      ? "Hide Review"
                      : "Restore Review"}
                  </button>
                </div>
              ))}
            </div>
          </Card>

          <Card className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-espresso flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-navy" />
                Enquiries &amp; Visit Monitor
              </h2>
              <Badge variant="beige">
                {enquiries.length} Enquiries • {visits.length} Visits
              </Badge>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 text-xs">
              {visits.slice(0, 4).map((v) => (
                <div
                  key={v.id}
                  className="rounded-2xl border border-beige bg-ivory p-3 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-espresso truncate">
                      {v.customerName}
                    </span>
                    <Badge variant="beige" className="capitalize">
                      {v.status}
                    </Badge>
                  </div>
                  <p className="text-espresso-muted truncate">
                    {v.propertyTitle} ({v.propertyLocality})
                  </p>
                  <p className="text-[11px] text-navy font-medium">
                    {formatShortDate(v.preferredDate)} • {v.preferredSlot}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function AdminPage() {
  return (
    <AuthGuard allowedRoles={["admin"]}>
      <AdminModerationContent />
    </AuthGuard>
  );
}
