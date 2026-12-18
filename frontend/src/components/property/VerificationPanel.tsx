import React from "react";
import { AlertTriangle, Camera, CheckCircle2, Clock, ShieldCheck } from "lucide-react";
import { Card } from "@/components/ui/Card";
import type { Property } from "@/types";
import { formatCaptureTimestamp } from "@/utils/format";

interface VerificationPanelProps {
  property: Property;
}

export function VerificationPanel({ property }: VerificationPanelProps) {
  const { verification } = property;

  return (
    <Card className="bg-beige/35 space-y-4">
      <div className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy text-pure-white">
          <ShieldCheck className="h-4 w-4" />
        </span>
        <div>
          <h2 className="text-base font-bold text-espresso">
            Listing Transparency & Photo Metadata
          </h2>
          <p className="text-xs text-espresso-muted">
            How Stayora surfaces evidence for this property
          </p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 text-xs">
        <div className="rounded-2xl bg-pure-white p-3.5 border border-beige flex items-start gap-2.5">
          <Camera className="h-4 w-4 text-navy shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-espresso">In-App Field Capture</p>
            <p className="text-espresso-muted mt-0.5">
              {verification.fieldPhotoStatus === "captured"
                ? `${property.photos.length} photo(s) captured with timestamp & locality tag`
                : "No field photo metadata attached"}
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-pure-white p-3.5 border border-beige flex items-start gap-2.5">
          {verification.adminReviewStatus === "approved" ? (
            <CheckCircle2 className="h-4 w-4 text-success shrink-0 mt-0.5" />
          ) : (
            <Clock className="h-4 w-4 text-warning shrink-0 mt-0.5" />
          )}
          <div>
            <p className="font-bold text-espresso">Admin Moderation</p>
            <p className="text-espresso-muted mt-0.5">
              {verification.adminReviewStatus === "approved" &&
              verification.reviewedAt
                ? `Approved ${formatCaptureTimestamp(verification.reviewedAt)}`
                : "Awaiting moderation review"}
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-start gap-2.5 rounded-2xl border border-taupe/40 bg-pure-white px-4 py-3 text-xs text-espresso-muted leading-relaxed">
        <AlertTriangle className="h-4 w-4 text-warning shrink-0 mt-0.5" />
        <p>{verification.transparencyNote}</p>
      </div>
    </Card>
  );
}
