"use client";

import React from "react";
import Link from "next/link";
import {
  Calendar,
  CalendarClock,
  CheckCircle2,
  Clock,
  MessageSquare,
  XCircle,
} from "lucide-react";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useStayora } from "@/hooks/useStayora";
import type { VisitStatus } from "@/types";
import { formatCaptureTimestamp, formatShortDate } from "@/utils/format";

const VISIT_BADGE: Record<
  VisitStatus,
  { label: string; variant: BadgeVariant }
> = {
  requested: { label: "Requested", variant: "warning" },
  confirmed: { label: "Confirmed", variant: "success" },
  rescheduled: { label: "Rescheduled by Provider", variant: "terracotta" },
  completed: { label: "Completed", variant: "navy" },
  cancelled: { label: "Cancelled", variant: "danger" },
};

function CustomerActivityContent() {
  const { enquiries, visits, updateVisitStatus, pushToast } = useStayora();

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-terracotta">
            Enquiries &amp; Property Visits
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-espresso">
            Your Stay Activity
          </h1>
          <p className="text-sm text-espresso-muted">
            Track provider responses, scheduled room visits, and any alternate
            slots proposed.
          </p>
        </div>
        <Link href="/explore">
          <Button variant="outline" size="sm">
            Customer Home
          </Button>
        </Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Enquiries History */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-navy" />
            <h2 className="text-xl font-bold text-espresso">
              Enquiries ({enquiries.length})
            </h2>
          </div>

          {enquiries.length === 0 ? (
            <Card className="py-10 text-center space-y-2">
              <p className="text-sm font-semibold text-espresso">
                No enquiries sent yet
              </p>
              <Link href="/search">
                <Button size="sm">Browse Stays</Button>
              </Link>
            </Card>
          ) : (
            <div className="space-y-3">
              {enquiries.map((enq) => (
                <Card key={enq.id} className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/properties/${enq.propertyId}`}
                      className="text-sm font-bold text-espresso hover:text-navy hover:underline"
                    >
                      {enq.propertyTitle}
                    </Link>
                    <Badge
                      variant={
                        enq.status === "provider_replied"
                          ? "success"
                          : "warning"
                      }
                    >
                      {enq.status === "provider_replied"
                        ? "Provider Replied"
                        : "Sent"}
                    </Badge>
                  </div>
                  <p className="text-xs text-espresso-muted">
                    {enq.propertyLocality} • Move-in: {enq.moveInMonth} •{" "}
                    {formatCaptureTimestamp(enq.createdAt)}
                  </p>
                  <p className="rounded-2xl bg-ivory p-3 text-xs text-espresso border border-beige">
                    {enq.message}
                  </p>
                  {enq.providerReply && (
                    <div className="rounded-2xl border border-success/25 bg-[#ebf5ef] p-3 text-xs text-espresso">
                      <p className="font-bold text-success mb-0.5 inline-flex items-center gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Provider Response
                      </p>
                      <p>{enq.providerReply}</p>
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}
        </section>

        {/* Visit Requests */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <CalendarClock className="h-5 w-5 text-terracotta" />
            <h2 className="text-xl font-bold text-espresso">
              Property Visit Requests ({visits.length})
            </h2>
          </div>

          {visits.length === 0 ? (
            <Card className="py-10 text-center space-y-2">
              <p className="text-sm font-semibold text-espresso">
                No property visits scheduled
              </p>
              <Link href="/search">
                <Button size="sm">Request a Visit</Button>
              </Link>
            </Card>
          ) : (
            <div className="space-y-3">
              {visits.map((visit) => {
                const badge = VISIT_BADGE[visit.status];
                return (
                  <Card key={visit.id} className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/properties/${visit.propertyId}`}
                        className="text-sm font-bold text-espresso hover:text-navy hover:underline"
                      >
                        {visit.propertyTitle}
                      </Link>
                      <Badge variant={badge.variant}>{badge.label}</Badge>
                    </div>

                    <div className="rounded-2xl bg-ivory p-3 border border-beige text-xs space-y-1">
                      <p className="inline-flex items-center gap-1.5 font-semibold text-espresso">
                        <Calendar className="h-3.5 w-3.5 text-navy" />
                        {formatShortDate(visit.preferredDate)} •{" "}
                        {visit.preferredSlot}
                      </p>
                      <p className="text-espresso-muted">
                        Mode:{" "}
                        {visit.visitMode === "in_person"
                          ? "In-Person Visit"
                          : "Live Video Walkthrough"}
                      </p>
                      {visit.proposedDate && (
                        <p className="inline-flex items-center gap-1 font-bold text-terracotta pt-1">
                          <Clock className="h-3.5 w-3.5" />
                          Provider proposed: {formatShortDate(visit.proposedDate)} •{" "}
                          {visit.proposedSlot}
                        </p>
                      )}
                      {visit.providerNote && (
                        <p className="text-espresso-muted">
                          Note: {visit.providerNote}
                        </p>
                      )}
                    </div>

                    {visit.status !== "cancelled" &&
                      visit.status !== "completed" && (
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => {
                              updateVisitStatus(visit.id, "cancelled");
                              pushToast("Visit request cancelled.", "info");
                            }}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-danger hover:underline cursor-pointer"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Cancel Visit
                          </button>
                        </div>
                      )}
                  </Card>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default function ActivityPage() {
  return (
    <AuthGuard allowedRoles={["customer"]}>
      <CustomerActivityContent />
    </AuthGuard>
  );
}
