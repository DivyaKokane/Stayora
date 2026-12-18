"use client";

import React, { useState } from "react";
import {
  Calendar,
  CheckCircle2,
  Flag,
  MessageSquare,
  Phone,
  Send,
  Star,
} from "lucide-react";
import { stayoraApi } from "@/api/stayoraApi";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { DEMO_USERS_BY_ROLE } from "@/mock-data/engagement";
import { useStayora } from "@/hooks/useStayora";
import type { EnquiryType, FraudReportReason, Property } from "@/types";
import { cn } from "@/utils/format";

export function EnquiryModal({
  open,
  onClose,
  property,
  mode,
}: {
  open: boolean;
  onClose: () => void;
  property: Property;
  mode: EnquiryType;
}) {
  const { currentUser, addEnquiry, pushToast } = useStayora();
  const [moveInMonth, setMoveInMonth] = useState("January 2027");
  const [message, setMessage] = useState(
    mode === "express_interest"
      ? `Hi, I'm interested in ${property.title}. Could you confirm bed/room availability and total monthly charges?`
      : `Hi ${property.provider.name}, I would like to connect regarding ${property.title} in ${property.locality}.`
  );
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const user = currentUser ?? DEMO_USERS_BY_ROLE.customer;
      const res = await stayoraApi.enquiries.create({
        property,
        user,
        type: mode,
        message,
        moveInMonth,
      });
      addEnquiry(res.data);
      pushToast(
        mode === "express_interest"
          ? "Interest expressed! Track replies in Enquiries & Visits."
          : "Contact request sent to provider.",
        "success"
      );
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={
        mode === "express_interest" ? "Express Interest" : "Contact Provider"
      }
      subtitle={`${property.title} • ${property.locality}, ${property.city}`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="rounded-2xl border border-beige bg-ivory p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-espresso">
              {property.provider.name}
            </p>
            <p className="text-xs text-espresso-muted">
              {property.provider.providerType} •{" "}
              {property.provider.responseTimeLabel}
            </p>
          </div>
          <Badge variant="beige">
            <Phone className="h-3 w-3" />
            {property.provider.phoneMasked}
          </Badge>
        </div>

        <Select
          id="enq-movein"
          label="Expected Move-In Month"
          value={moveInMonth}
          onChange={(e) => setMoveInMonth(e.target.value)}
        >
          <option value="Immediate (December 2026)">
            Immediate (December 2026)
          </option>
          <option value="January 2027">January 2027</option>
          <option value="February 2027">February 2027</option>
          <option value="March 2027">March 2027</option>
        </Select>

        <Textarea
          id="enq-msg"
          label="Message to Provider"
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
        />

        <div className="flex justify-end gap-2.5 pt-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            isLoading={submitting}
            leftIcon={<Send className="h-4 w-4" />}
          >
            {mode === "express_interest" ? "Submit Interest" : "Send Request"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export function VisitRequestModal({
  open,
  onClose,
  property,
}: {
  open: boolean;
  onClose: () => void;
  property: Property;
}) {
  const { currentUser, addVisit, pushToast } = useStayora();
  const [preferredDate, setPreferredDate] = useState("2026-12-22");
  const [preferredSlot, setPreferredSlot] = useState("11:00 AM – 12:00 PM");
  const [visitMode, setVisitMode] = useState<"in_person" | "video_walkthrough">(
    "in_person"
  );
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const user = currentUser ?? DEMO_USERS_BY_ROLE.customer;
      const res = await stayoraApi.visits.create({
        property,
        user,
        preferredDate,
        preferredSlot,
        visitMode,
        notes,
      });
      addVisit(res.data);
      pushToast("Visit request scheduled! Check /activity for status.", "success");
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Request Property Visit"
      subtitle={`Schedule an inspection at ${property.title}`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-2.5">
          {(
            [
              { value: "in_person", label: "In-Person Visit" },
              { value: "video_walkthrough", label: "Live Video Tour" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setVisitMode(opt.value)}
              className={cn(
                "rounded-2xl border px-3 py-3 text-xs font-bold transition-all cursor-pointer",
                visitMode === opt.value
                  ? "border-navy bg-navy text-pure-white"
                  : "border-beige bg-ivory text-espresso hover:border-taupe"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <Input
          id="visit-date"
          type="date"
          label="Preferred Date"
          value={preferredDate}
          onChange={(e) => setPreferredDate(e.target.value)}
          required
        />

        <Select
          id="visit-slot"
          label="Preferred Time Slot"
          value={preferredSlot}
          onChange={(e) => setPreferredSlot(e.target.value)}
        >
          <option value="10:00 AM – 11:00 AM">10:00 AM – 11:00 AM</option>
          <option value="11:00 AM – 12:00 PM">11:00 AM – 12:00 PM</option>
          <option value="02:00 PM – 03:30 PM">02:00 PM – 03:30 PM</option>
          <option value="05:00 PM – 06:30 PM">05:00 PM – 06:30 PM</option>
        </Select>

        <Textarea
          id="visit-notes"
          label="Specific Questions or Room Preference (Optional)"
          rows={3}
          placeholder="e.g., Want to check ventilation and washing machine area"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />

        <div className="flex justify-end gap-2.5 pt-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            isLoading={submitting}
            leftIcon={<Calendar className="h-4 w-4" />}
          >
            Request Visit
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export function ReviewModal({
  open,
  onClose,
  property,
}: {
  open: boolean;
  onClose: () => void;
  property: Property;
}) {
  const { currentUser, addReview, pushToast } = useStayora();
  const [rating, setRating] = useState(5);
  const [authorRole, setAuthorRole] = useState<
    "Student" | "Working Professional"
  >("Working Professional");
  const [stayedDuration, setStayedDuration] = useState("6 months");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setSubmitting(true);
    try {
      const res = await stayoraApi.reviews.create({
        property,
        authorName: currentUser?.name || "Verified Resident",
        authorRole,
        rating,
        comment: comment.trim(),
        stayedDuration,
      });
      addReview(res.data);
      pushToast("Review published on listing!", "success");
      setComment("");
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Rate & Review Stay"
      subtitle={`Share honest feedback about ${property.title}`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-espresso-muted">
            Your Rating
          </p>
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                aria-label={`Rate ${star} stars`}
                className="p-1 cursor-pointer"
              >
                <Star
                  className={cn(
                    "h-7 w-7 transition-colors",
                    star <= rating
                      ? "fill-terracotta text-terracotta"
                      : "text-taupe"
                  )}
                />
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Select
            id="rev-role"
            label="Resident Type"
            value={authorRole}
            onChange={(e) =>
              setAuthorRole(
                e.target.value as "Student" | "Working Professional"
              )
            }
          >
            <option value="Working Professional">Working Professional</option>
            <option value="Student">Student</option>
          </Select>

          <Input
            id="rev-duration"
            label="Duration Stayed"
            value={stayedDuration}
            onChange={(e) => setStayedDuration(e.target.value)}
            placeholder="e.g., 8 months"
          />
        </div>

        <Textarea
          id="rev-comment"
          label="Your Experience (Rooms, Food, Deposit Refund, WiFi)"
          rows={4}
          placeholder="Tell future tenants what matched expectations and what could be better..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          required
        />

        <div className="flex justify-end gap-2.5 pt-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            isLoading={submitting}
            leftIcon={<MessageSquare className="h-4 w-4" />}
          >
            Publish Review
          </Button>
        </div>
      </form>
    </Modal>
  );
}

const REPORT_REASONS: Array<{ value: FraudReportReason; label: string }> = [
  { value: "fake_listing", label: "Fake or Non-Existent Listing" },
  { value: "misleading_photos", label: "Misleading or Stock Photographs" },
  { value: "wrong_rent_deposit", label: "Incorrect Rent / Hidden Deposit Quoted" },
  { value: "unresponsive_broker", label: "Suspicious / Demanding Advance Booking Fee" },
  { value: "safety_concern", label: "Safety or Rule Discrepancy" },
];

export function FraudReportModal({
  open,
  onClose,
  property,
}: {
  open: boolean;
  onClose: () => void;
  property: Property;
}) {
  const { currentUser, addFraudReport, pushToast } = useStayora();
  const [reason, setReason] = useState<FraudReportReason>("misleading_photos");
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const handleClose = () => {
    setSubmittedId(null);
    setDetails("");
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!details.trim()) return;
    setSubmitting(true);
    try {
      const res = await stayoraApi.reports.create({
        property,
        reporterName: currentUser?.name || "Stayora User",
        reason,
        details: details.trim(),
      });
      addFraudReport(res.data);
      setSubmittedId(res.data.id);
      pushToast("Listing report submitted for Admin review.", "warning");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Report Listing or Fraud"
      subtitle={`Flag ${property.title} to Stayora Moderation`}
    >
      {submittedId ? (
        <div className="space-y-4 py-2">
          <div className="rounded-3xl border border-success/30 bg-[#ebf5ef] p-5 flex items-start gap-3">
            <CheckCircle2 className="h-6 w-6 text-success shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-sm font-bold text-espresso">
                Report Received (Ref: {submittedId})
              </p>
              <p className="text-xs text-espresso-muted leading-relaxed">
                Thank you for helping keep Stayora trustworthy. Our moderation
                queue has logged this report and can inspect the listing&apos;s
                photo metadata and provider claims.
              </p>
            </div>
          </div>
          <div className="flex justify-end">
            <Button onClick={handleClose}>Done</Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Select
            id="report-reason"
            label="What seems wrong?"
            value={reason}
            onChange={(e) => setReason(e.target.value as FraudReportReason)}
          >
            {REPORT_REASONS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </Select>

          <Textarea
            id="report-details"
            label="Describe the issue"
            rows={4}
            placeholder="Share specifics—for example, provider asked for ₹2,000 gate-pass money before visit, or actual room differs from captured photos."
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            required
          />

          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="danger"
              isLoading={submitting}
              leftIcon={<Flag className="h-4 w-4" />}
            >
              Submit Report
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
