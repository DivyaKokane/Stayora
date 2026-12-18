import React from "react";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import type { ListingStatus } from "@/types";

const STATUS_META: Record<
  ListingStatus,
  { label: string; variant: BadgeVariant }
> = {
  draft: { label: "Draft", variant: "default" },
  pending_review: { label: "Pending", variant: "warning" },
  under_review: { label: "Under Review", variant: "terracotta" },
  approved: { label: "Approved", variant: "success" },
  rejected: { label: "Rejected", variant: "danger" },
  changes_requested: { label: "Changes Requested", variant: "warning" },
  suspended: { label: "Suspended", variant: "danger" },
};

export function ListingStatusBadge({ status }: { status: ListingStatus }) {
  const meta = STATUS_META[status] ?? { label: status, variant: "default" };
  return <Badge variant={meta.variant}>{meta.label}</Badge>;
}
