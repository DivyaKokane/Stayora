"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  EyeOff,
  Flag,
  MapPin,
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
import { formatCaptureTimestamp, formatInr } from "@/utils/format";

function AdminModerationContent() {
  const {
    pendingProperties,
    fraudReports,
    reviews,
    enquiries,
    visits,
    updateListingDecision,
    updateFraudReportStatus,
    moderateReviewStatus,
    pushToast,
  } = useStayora();

  const [rejectReasons, setRejectReasons] = useState<Record<string, string>>(
    {}
  );

  const handleListingAction = async (
    propertyId: string,
    decision: "approved" | "rejected"
  ) => {
    const reason = rejectReasons[propertyId]?.trim();
    await stayoraApi.admin.reviewListing(propertyId, decision, reason);
    updateListingDecision(propertyId, decision, reason);
    pushToast(
      decision === "approved"
        ? "Listing approved and published."
        : "Listing rejected with feedback.",
      decision === "approved" ? "success" : "warning"
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <div className="space-y-1">
        <Badge variant="navy">
          <ShieldCheck className="h-3 w-3" />
          Restricted Admin Moderation
        </Badge>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-espresso">
          Stayora Moderation &amp; Verification Review
        </h1>
        <p className="text-sm text-espresso-muted">
          Review pending Navi Mumbai listings, inspect GPS/timestamp photo
          evidence, triage fraud reports, and monitor enquiries/visits.
        </p>
      </div>

      {/* Pending Listings Queue */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-espresso">
          Pending Listings ({pendingProperties.length})
        </h2>
        {pendingProperties.length === 0 ? (
          <Card className="py-8 text-center text-sm text-espresso-muted">
            All submitted listings have been reviewed.
          </Card>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {pendingProperties.map((prop) => (
              <Card key={prop.id} elevated className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <ListingStatusBadge status={prop.status} />
                      <Badge variant="beige">{prop.category}</Badge>
                    </div>
                    <h3 className="mt-1.5 text-base font-bold text-espresso">
                      {prop.title}
                    </h3>
                    <p className="text-xs text-espresso-muted">
                      {prop.locality}, {prop.city} • {formatInr(prop.monthlyRent)}
                      /mo
                    </p>
                  </div>
                  <Link href={`/properties/${prop.id}`}>
                    <Button variant="ghost" size="sm">
                      Inspect
                    </Button>
                  </Link>
                </div>

                {prop.photos[0] && (
                  <div className="rounded-2xl border border-beige bg-ivory p-3 text-xs space-y-1">
                    <p className="font-bold text-espresso">
                      Field Photo Evidence ({prop.photos.length} photo(s))
                    </p>
                    <p className="text-espresso-muted">
                      Captured:{" "}
                      {formatCaptureTimestamp(prop.photos[0].capturedAt)}
                    </p>
                    {prop.photos[0].gps && (
                      <p className="inline-flex items-center gap-1 text-success font-medium">
                        <MapPin className="h-3 w-3" />
                        {prop.photos[0].gps.lat.toFixed(4)},{" "}
                        {prop.photos[0].gps.lng.toFixed(4)}
                      </p>
                    )}
                  </div>
                )}

                <Input
                  id={`rej-${prop.id}`}
                  placeholder="Optional rejection / feedback note..."
                  value={rejectReasons[prop.id] || ""}
                  onChange={(e) =>
                    setRejectReasons((prev) => ({
                      ...prev,
                      [prop.id]: e.target.value,
                    }))
                  }
                />

                <div className="flex gap-2.5">
                  <Button
                    size="sm"
                    onClick={() => handleListingAction(prop.id, "approved")}
                    leftIcon={<CheckCircle2 className="h-4 w-4" />}
                  >
                    Approve Listing
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleListingAction(prop.id, "rejected")}
                    leftIcon={<XCircle className="h-4 w-4" />}
                  >
                    Reject
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Fraud Reports & Review Moderation */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="space-y-4">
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
                  <Badge variant="warning" className="capitalize">
                    {rep.status.replace("_", " ")}
                  </Badge>
                </div>
                <p className="text-espresso-muted">{rep.details}</p>
                <div className="flex gap-2 pt-1">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={async () => {
                      await stayoraApi.admin.updateReportStatus(
                        rep.id,
                        "resolved"
                      );
                      updateFraudReportStatus(rep.id, "resolved");
                      pushToast("Report resolved.", "success");
                    }}
                  >
                    Mark Resolved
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

        <Card className="space-y-4">
          <h2 className="text-lg font-bold text-espresso">
            Review Moderation &amp; Activity Monitor
          </h2>
          <p className="text-xs text-espresso-muted">
            Platform Totals: {enquiries.length} Enquiries • {visits.length}{" "}
            Visits
          </p>
          <div className="space-y-3">
            {reviews.slice(0, 4).map((rev) => (
              <div
                key={rev.id}
                className="rounded-2xl border border-beige bg-ivory p-3.5 text-xs space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-espresso">
                    {rev.authorName} — {rev.propertyTitle}
                  </span>
                  <Badge
                    variant={rev.status === "published" ? "success" : "warning"}
                  >
                    {rev.status}
                  </Badge>
                </div>
                <p className="text-espresso-muted line-clamp-2">{rev.comment}</p>
                <button
                  type="button"
                  onClick={async () => {
                    const nextStatus =
                      rev.status === "published" ? "hidden" : "published";
                    await stayoraApi.admin.moderateReview(rev.id, nextStatus);
                    moderateReviewStatus(rev.id, nextStatus);
                  }}
                  className="inline-flex items-center gap-1 font-semibold text-navy hover:underline cursor-pointer"
                >
                  <EyeOff className="h-3 w-3" />
                  {rev.status === "published" ? "Hide Review" : "Restore Review"}
                </button>
              </div>
            ))}
          </div>
        </Card>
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
