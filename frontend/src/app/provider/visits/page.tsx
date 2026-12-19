"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Calendar,
  CalendarClock,
  CheckCircle2,
  Clock,
  Phone,
  XCircle,
} from "lucide-react";
import { stayoraApi } from "@/api/stayoraApi";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useStayora } from "@/hooks/useStayora";
import type { VisitRequest, VisitStatus } from "@/types";
import { formatShortDate } from "@/utils/format";

const VISIT_STATUS_BADGE: Record<
  VisitStatus,
  { label: string; variant: BadgeVariant }
> = {
  requested: { label: "Requested", variant: "warning" },
  confirmed: { label: "Accepted", variant: "success" },
  rescheduled: { label: "New Time Proposed", variant: "terracotta" },
  completed: { label: "Completed", variant: "navy" },
  cancelled: { label: "Rejected", variant: "danger" },
};

function ProviderVisitsContent() {
  const { providerVisits, respondToVisit, pushToast } = useStayora();
  const [proposeTarget, setProposeTarget] = useState<VisitRequest | null>(null);
  const [proposedDate, setProposedDate] = useState("2026-12-23");
  const [proposedSlot, setProposedSlot] = useState("05:00 PM – 06:30 PM");
  const [providerNote, setProviderNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleQuickAction = async (
    visit: VisitRequest,
    status: VisitStatus
  ) => {
    await stayoraApi.visits.respond({ visitId: visit.id, status });
    respondToVisit({ visitId: visit.id, status });
    pushToast(`Visit request marked "${VISIT_STATUS_BADGE[status].label}".`, "info");
  };

  const handleProposeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!proposeTarget) return;
    setSubmitting(true);
    try {
      const payload = {
        visitId: proposeTarget.id,
        status: "rescheduled" as const,
        proposedDate,
        proposedSlot,
        providerNote: providerNote.trim() || undefined,
      };
      await stayoraApi.visits.respond(payload);
      respondToVisit(payload);
      pushToast("Proposed alternate visit time to customer!", "success");
      setProposeTarget(null);
      setProviderNote("");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-terracotta">
            Visit Schedule Manager
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-espresso">
            Property Visits ({providerVisits.length})
          </h1>
          <p className="text-sm text-espresso-muted">
            Accept, reject, or propose an alternate date and slot for incoming
            customer visits.
          </p>
        </div>
        <Link href="/provider">
          <Button variant="outline" size="sm">
            Provider Home
          </Button>
        </Link>
      </div>

      {providerVisits.length === 0 ? (
        <Card className="py-12 text-center space-y-2">
          <CalendarClock className="mx-auto h-8 w-8 text-terracotta" />
          <p className="text-base font-bold text-espresso">
            No visit requests yet
          </p>
        </Card>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {providerVisits.map((visit) => {
            const meta = VISIT_STATUS_BADGE[visit.status];
            return (
              <Card key={visit.id} elevated className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-bold text-espresso">
                        {visit.customerName}
                      </h2>
                      <Badge variant={meta.variant}>{meta.label}</Badge>
                      <Badge variant="beige">
                        {visit.visitMode === "in_person"
                          ? "In-Person Visit"
                          : "Video Walkthrough"}
                      </Badge>
                    </div>
                    <p className="text-xs font-semibold text-terracotta">
                      {visit.propertyTitle} • {visit.propertyLocality}
                    </p>
                  </div>

                  <p className="inline-flex items-center gap-1 text-xs font-semibold text-navy">
                    <Phone className="h-3.5 w-3.5" />
                    {visit.customerPhone}
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 rounded-2xl border border-beige bg-ivory p-4 text-xs">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-navy" />
                    <div>
                      <p className="text-espresso-muted">Requested Date &amp; Time</p>
                      <p className="font-bold text-espresso">
                        {formatShortDate(visit.preferredDate)} •{" "}
                        {visit.preferredSlot}
                      </p>
                    </div>
                  </div>
                  {visit.proposedDate && (
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-terracotta" />
                      <div>
                        <p className="text-espresso-muted">Your Proposed Slot</p>
                        <p className="font-bold text-navy">
                          {formatShortDate(visit.proposedDate)} •{" "}
                          {visit.proposedSlot}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {visit.notes && (
                  <p className="text-xs text-espresso-muted">
                    <strong className="text-espresso">Customer note:</strong>{" "}
                    {visit.notes}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2 border-t border-beige pt-3">
                  {visit.status !== "confirmed" &&
                    visit.status !== "completed" && (
                      <Button
                        size="sm"
                        onClick={() => handleQuickAction(visit, "confirmed")}
                        leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
                      >
                        Accept Visit
                      </Button>
                    )}

                  {visit.status !== "completed" &&
                    visit.status !== "cancelled" && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setProposeTarget(visit);
                          setProposedDate(visit.preferredDate);
                        }}
                        leftIcon={<Clock className="h-3.5 w-3.5" />}
                      >
                        Propose Different Time
                      </Button>
                    )}

                  {visit.status === "confirmed" && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleQuickAction(visit, "completed")}
                    >
                      Mark Completed
                    </Button>
                  )}

                  {visit.status !== "cancelled" &&
                    visit.status !== "completed" && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-danger hover:bg-[#fbeceb]"
                        onClick={() => handleQuickAction(visit, "cancelled")}
                        leftIcon={<XCircle className="h-3.5 w-3.5" />}
                      >
                        Reject Visit
                      </Button>
                    )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(proposeTarget)}
        onClose={() => setProposeTarget(null)}
        title="Propose Alternate Visit Time"
        subtitle={proposeTarget?.propertyTitle}
      >
        <form onSubmit={handleProposeSubmit} className="space-y-4">
          <Input
            id="prop-date"
            type="date"
            label="Proposed Date"
            value={proposedDate}
            onChange={(e) => setProposedDate(e.target.value)}
            required
          />
          <Select
            id="prop-slot"
            label="Proposed Time Slot"
            value={proposedSlot}
            onChange={(e) => setProposedSlot(e.target.value)}
          >
            <option value="10:00 AM – 11:00 AM">10:00 AM – 11:00 AM</option>
            <option value="11:00 AM – 12:00 PM">11:00 AM – 12:00 PM</option>
            <option value="02:00 PM – 03:30 PM">02:00 PM – 03:30 PM</option>
            <option value="05:00 PM – 06:30 PM">05:00 PM – 06:30 PM</option>
            <option value="06:30 PM – 07:30 PM">06:30 PM – 07:30 PM</option>
          </Select>
          <Textarea
            id="prop-note"
            label="Note to Customer (Optional)"
            rows={3}
            placeholder="e.g., Caretaker is available after 5 PM at Kharghar Sector 7."
            value={providerNote}
            onChange={(e) => setProviderNote(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setProposeTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={submitting}>
              Send Proposed Time
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default function ProviderVisitsPage() {
  return (
    <AuthGuard allowedRoles={["provider"]}>
      <ProviderVisitsContent />
    </AuthGuard>
  );
}
