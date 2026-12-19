"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Bell,
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock,
  MessageSquare,
  PlusCircle,
  Trash2,
  UserCheck,
} from "lucide-react";
import { stayoraApi } from "@/api/stayoraApi";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { ListingStatusBadge } from "@/components/property/ListingStatusBadge";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { useStayora } from "@/hooks/useStayora";
import type { Property } from "@/types";
import { formatInr, formatShortDate } from "@/utils/format";

function ProviderHomeContent() {
  const {
    currentUser,
    providerProperties,
    providerEnquiries,
    providerVisits,
    unreadNotificationsCount,
    deleteProperty,
    pushToast,
  } = useStayora();

  const [deleteTarget, setDeleteTarget] = useState<Property | null>(null);
  const [deleting, setDeleting] = useState(false);

  if (!currentUser) return null;

  const activeCount = providerProperties.filter(
    (p) => p.status === "approved"
  ).length;
  const pendingCount = providerProperties.filter(
    (p) => p.status === "pending_review" || p.status === "under_review"
  ).length;
  const upcomingVisits = providerVisits.filter(
    (v) =>
      v.status === "requested" ||
      v.status === "confirmed" ||
      v.status === "rescheduled"
  );

  const summaryCards = [
    {
      label: "Total Listed Properties",
      value: providerProperties.length,
      icon: Building2,
      href: "/provider/properties",
    },
    {
      label: "Active Properties",
      value: activeCount,
      icon: CheckCircle2,
      href: "/provider/properties",
    },
    {
      label: "Pending Approvals",
      value: pendingCount,
      icon: Clock,
      href: "/provider/properties",
    },
    {
      label: "Total Enquiries",
      value: providerEnquiries.length,
      icon: MessageSquare,
      href: "/provider/enquiries",
    },
    {
      label: "Upcoming Visits",
      value: upcomingVisits.length,
      icon: CalendarClock,
      href: "/provider/visits",
    },
  ];

  const providerTypeLabel =
    currentUser.providerSubtype === "BROKER" ? "Broker" : "PG Owner";

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Top Provider Header */}
      <Card elevated className="p-6 sm:p-8 bg-pure-white">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="navy">{providerTypeLabel}</Badge>
              <Badge variant="beige">Navi Mumbai Provider Workspace</Badge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-espresso">
              Welcome, {currentUser.name}
            </h1>
            <p className="text-sm text-espresso-muted">
              {currentUser.businessName
                ? `${currentUser.businessName} • `
                : ""}
              Manage your Panvel, Kamothe, Belapur &amp; Kharghar listings,
              enquiries, and visit schedules.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link href="/provider/profile">
              <Button
                variant="outline"
                size="sm"
                leftIcon={<UserCheck className="h-4 w-4" />}
              >
                Profile
              </Button>
            </Link>
            <Link href="/provider/visits">
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<Bell className="h-4 w-4" />}
              >
                {unreadNotificationsCount > 0
                  ? `${unreadNotificationsCount} Alerts`
                  : "Visit Alerts"}
              </Button>
            </Link>
            <Link href="/provider/add-property">
              <Button
                size="lg"
                leftIcon={<PlusCircle className="h-4 w-4" />}
              >
                Add New Property
              </Button>
            </Link>
          </div>
        </div>
      </Card>

      {/* Summary Cards */}
      <section className="grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.label} href={card.href}>
              <Card className="h-full space-y-2 transition-all hover:-translate-y-0.5 hover:shadow-card">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-beige text-navy">
                  <Icon className="h-4 w-4" />
                </span>
                <p className="text-2xl font-extrabold text-navy tabular-nums">
                  {card.value}
                </p>
                <p className="text-xs font-medium text-espresso-muted">
                  {card.label}
                </p>
              </Card>
            </Link>
          );
        })}
      </section>

      {/* Recently Listed Properties + Approval Statuses */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-espresso">
              Recently Listed Properties &amp; Statuses
            </h2>
            <p className="text-xs text-espresso-muted">
              Track approval progress and manage Navi Mumbai availability
            </p>
          </div>
          <Link
            href="/provider/properties"
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-navy hover:underline"
          >
            <span>My Properties</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {providerProperties.length === 0 ? (
          <Card className="py-10 text-center space-y-3">
            <p className="text-sm font-semibold text-espresso">
              No properties listed yet
            </p>
            <Link href="/provider/add-property">
              <Button leftIcon={<PlusCircle className="h-4 w-4" />}>
                Add Your First Property
              </Button>
            </Link>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {providerProperties.slice(0, 4).map((prop) => (
              <Card
                key={prop.id}
                padding="sm"
                className="flex items-center gap-4"
              >
                <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-2xl bg-beige/40">
                  <Image
                    src={prop.photos[0]?.url || "/images/pg-single-room.jpg"}
                    alt={prop.title}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-espresso truncate">
                      {prop.title}
                    </p>
                    <ListingStatusBadge status={prop.status} />
                  </div>
                  <p className="text-xs text-espresso-muted">
                    {prop.locality}, {prop.city} • {prop.category} • For{" "}
                    {prop.occupancyPreference}
                  </p>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-sm font-extrabold text-navy tabular-nums">
                      {formatInr(prop.monthlyRent)}/mo
                    </span>
                    <div className="flex items-center gap-3">
                      <Link
                        href={`/properties/${prop.id}`}
                        className="text-xs font-semibold text-navy hover:underline"
                      >
                        Preview
                      </Link>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(prop)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-danger hover:underline cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Enquiries & Upcoming Visits */}
      <section className="grid gap-6 lg:grid-cols-2">
        <Card className="space-y-4">
          <div className="flex items-center justify-between border-b border-beige pb-3">
            <h2 className="text-lg font-bold text-espresso">Recent Enquiries</h2>
            <Link
              href="/provider/enquiries"
              className="text-xs font-semibold text-navy hover:underline"
            >
              View All ({providerEnquiries.length})
            </Link>
          </div>
          {providerEnquiries.length === 0 ? (
            <p className="text-xs text-espresso-muted py-4">
              No customer enquiries received yet.
            </p>
          ) : (
            <div className="space-y-3">
              {providerEnquiries.slice(0, 3).map((enq) => (
                <div
                  key={enq.id}
                  className="rounded-2xl border border-beige bg-ivory p-3.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-espresso">
                      {enq.customerName} • {enq.customerPhone}
                    </p>
                    <Badge
                      variant={
                        enq.status === "provider_replied" ? "success" : "warning"
                      }
                    >
                      {enq.status === "provider_replied" ? "Replied" : "New"}
                    </Badge>
                  </div>
                  <p className="text-xs font-semibold text-terracotta">
                    {enq.propertyTitle}
                  </p>
                  <p className="text-xs text-espresso-muted line-clamp-2">
                    {enq.message}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="space-y-4">
          <div className="flex items-center justify-between border-b border-beige pb-3">
            <h2 className="text-lg font-bold text-espresso">Upcoming Visits</h2>
            <Link
              href="/provider/visits"
              className="text-xs font-semibold text-navy hover:underline"
            >
              Manage Visits ({providerVisits.length})
            </Link>
          </div>
          {upcomingVisits.length === 0 ? (
            <p className="text-xs text-espresso-muted py-4">
              No upcoming property visit requests.
            </p>
          ) : (
            <div className="space-y-3">
              {upcomingVisits.slice(0, 3).map((visit) => (
                <div
                  key={visit.id}
                  className="rounded-2xl border border-beige bg-ivory p-3.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-espresso">
                      {visit.customerName} ({visit.visitMode === "in_person" ? "In-Person" : "Video"})
                    </p>
                    <Badge
                      variant={
                        visit.status === "confirmed" ? "success" : "warning"
                      }
                      className="capitalize"
                    >
                      {visit.status}
                    </Badge>
                  </div>
                  <p className="text-xs font-semibold text-terracotta">
                    {visit.propertyTitle}
                  </p>
                  <p className="text-xs text-espresso-muted">
                    {formatShortDate(visit.preferredDate)} • {visit.preferredSlot}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </section>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Vacancy"
        subtitle={deleteTarget?.title}
        maxWidthClass="max-w-md"
      >
        <div className="space-y-4">
          <p className="text-sm text-espresso-muted leading-relaxed">
            Are you sure you want to permanently remove this vacancy in{" "}
            <strong className="text-espresso">{deleteTarget?.locality}</strong>?
          </p>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              isLoading={deleting}
              leftIcon={<Trash2 className="h-4 w-4" />}
              onClick={async () => {
                if (!deleteTarget) return;
                setDeleting(true);
                try {
                  await stayoraApi.properties.remove(deleteTarget.id);
                  deleteProperty(deleteTarget.id);
                  pushToast(`Vacancy "${deleteTarget.title}" deleted.`, "info");
                  setDeleteTarget(null);
                } finally {
                  setDeleting(false);
                }
              }}
            >
              Delete Vacancy
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default function ProviderHomePage() {
  return (
    <AuthGuard allowedRoles={["provider"]}>
      <ProviderHomeContent />
    </AuthGuard>
  );
}
