import React from "react";
import { Camera, Clock, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import type { VerificationInfo } from "@/types";

interface VerificationBadgeProps {
  verification: VerificationInfo;
  compact?: boolean;
}

export function VerificationBadge({
  verification,
  compact = false,
}: VerificationBadgeProps) {
  if (
    verification.adminReviewStatus === "approved" &&
    verification.fieldPhotoStatus === "captured"
  ) {
    return (
      <Badge variant="success" className="backdrop-blur-sm">
        <ShieldCheck className="h-3 w-3" />
        <span>{compact ? "Metadata + Reviewed" : "Photo Metadata & Reviewed"}</span>
      </Badge>
    );
  }

  if (verification.fieldPhotoStatus === "captured") {
    return (
      <Badge variant="warning">
        <Clock className="h-3 w-3" />
        <span>{compact ? "Pending Review" : "Field Photos • Pending Review"}</span>
      </Badge>
    );
  }

  return (
    <Badge variant="beige">
      <Camera className="h-3 w-3" />
      <span>Standard Listing</span>
    </Badge>
  );
}
