"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Edit3,
  Eye,
  MapPin,
  PlusCircle,
  Power,
  Save,
  Trash2,
} from "lucide-react";
import { stayoraApi } from "@/api/stayoraApi";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { ListingStatusBadge } from "@/components/property/ListingStatusBadge";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useStayora } from "@/hooks/useStayora";
import { NAVI_MUMBAI_LOCALITIES } from "@/mock-data/locations";
import type { ListingStatus, OccupancyPreference, Property } from "@/types";
import { cn, formatInr } from "@/utils/format";

const EDIT_OCCUPANCY_OPTIONS: OccupancyPreference[] = [
  "Male",
  "Female",
  "Family",
  "Anyone",
  "All",
  "Students",
  "Working Professionals",
  "Students & Professionals",
  "Boys Only",
  "Girls Only",
  "Co-ed",
];

const STATUS_FILTERS: Array<{ value: ListingStatus | "all"; label: string }> = [
  { value: "all", label: "All" },
  { value: "approved", label: "Approved" },
  { value: "pending_review", label: "Pending" },
  { value: "under_review", label: "Under Review" },
  { value: "changes_requested", label: "Changes Requested" },
  { value: "rejected", label: "Rejected" },
  { value: "draft", label: "Draft" },
  { value: "suspended", label: "Suspended" },
];

function MyPropertiesContent() {
  const { providerProperties, updateProperty, deleteProperty, pushToast } =
    useStayora();
  const [statusFilter, setStatusFilter] = useState<ListingStatus | "all">(
    "all"
  );
  const [editing, setEditing] = useState<Property | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Property | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [editTitle, setEditTitle] = useState("");
  const [editAddress, setEditAddress] = useState("");
  const [editStationName, setEditStationName] = useState("");
  const [editStationDist, setEditStationDist] = useState("1.0");
  const [editNoticeDays, setEditNoticeDays] = useState("30");
  const [editLockInMonths, setEditLockInMonths] = useState("2");
  const [editLocality, setEditLocality] = useState("Kharghar");
  const [editRent, setEditRent] = useState("");
  const [editDeposit, setEditDeposit] = useState("");
  const [editBeds, setEditBeds] = useState("");
  const [editOccupancy, setEditOccupancy] =
    useState<OccupancyPreference>("Anyone");
  const [editAvailability, setEditAvailability] = useState<
    "immediate" | "within_15_days" | "next_month"
  >("immediate");
  const [editDescription, setEditDescription] = useState("");
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    if (statusFilter === "all") return providerProperties;
    return providerProperties.filter((p) => p.status === statusFilter);
  }, [providerProperties, statusFilter]);

  const openEditor = (prop: Property) => {
    setEditing(prop);
    setEditTitle(prop.title);
    setEditAddress(prop.fullAddress);
    setEditStationName(prop.nearbyPlaces[0]?.name || `${prop.locality} Station`);
    setEditStationDist(
      String(prop.nearbyPlaces[0]?.distanceKm ?? prop.distanceToHubKm ?? 1.0)
    );
    setEditNoticeDays(String(prop.noticePeriodDays));
    setEditLockInMonths(String(prop.lockInMonths));
    setEditLocality(prop.locality);
    setEditRent(String(prop.monthlyRent));
    setEditDeposit(String(prop.securityDeposit));
    setEditBeds(String(prop.availableBeds));
    setEditOccupancy(prop.occupancyPreference);
    setEditAvailability(prop.availabilityWindow);
    setEditDescription(prop.description);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const distKm = Math.max(0.1, Number(editStationDist) || editing.distanceToHubKm);
      const updatedStation = {
        name: editStationName.trim() || `${editLocality} Station`,
        type: (editing.nearbyPlaces[0]?.type ?? "Railway") as
          | "Railway"
          | "Metro",
        distanceKm: Number(distKm.toFixed(1)),
        walkMinutes: Math.max(2, Math.round(distKm * 11)),
      };
      const updates: Partial<Property> = {
        title: editTitle.trim(),
        fullAddress: editAddress.trim() || editing.fullAddress,
        locality: editLocality,
        monthlyRent: Number(editRent) || editing.monthlyRent,
        securityDeposit: Number(editDeposit) || editing.securityDeposit,
        availableBeds: Number(editBeds) || 0,
        occupancyPreference: editOccupancy,
        availabilityWindow: editAvailability,
        distanceToHubKm: Number(distKm.toFixed(1)),
        nearbyPlaces: [updatedStation, ...editing.nearbyPlaces.slice(1)],
        noticePeriodDays: Math.max(0, Number(editNoticeDays) || 30),
        lockInMonths: Math.max(0, Number(editLockInMonths) || 0),
        availableFrom:
          editAvailability === "immediate"
            ? "Immediate"
            : editAvailability === "within_15_days"
              ? "Within 15 Days"
              : "Next Month",
        description: editDescription.trim(),
      };
      await stayoraApi.properties.update(editing.id, updates);
      updateProperty(editing.id, updates);
      pushToast("Property listing updated!", "success");
      setEditing(null);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleAvailability = async (prop: Property) => {
    const nextAvailable = prop.isAvailable === false;
    await stayoraApi.properties.update(prop.id, { isAvailable: nextAvailable });
    updateProperty(prop.id, { isAvailable: nextAvailable });
    pushToast(
      nextAvailable
        ? `"${prop.title}" marked available for enquiries`
        : `"${prop.title}" paused from customer search`,
      "info"
    );
  };

  const handleConfirmDelete = async () => {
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
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-terracotta">
            Provider Inventory
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-espresso">
            My Properties ({providerProperties.length})
          </h1>
          <p className="text-sm text-espresso-muted">
            Monitor listing approval statuses, edit rent or availability, and
            preview live cards.
          </p>
        </div>

        <Link href="/provider/add-property">
          <Button leftIcon={<PlusCircle className="h-4 w-4" />}>
            Add New Property
          </Button>
        </Link>
      </div>

      {/* Status Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {STATUS_FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setStatusFilter(item.value)}
            className={cn(
              "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
              statusFilter === item.value
                ? "bg-navy text-pure-white"
                : "border border-beige bg-pure-white text-espresso hover:bg-beige/40"
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Card className="py-12 text-center space-y-3">
          <p className="text-base font-bold text-espresso">
            No properties under this status
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setStatusFilter("all")}
          >
            Show All My Properties
          </Button>
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filtered.map((prop) => {
            const available = prop.isAvailable !== false;
            return (
              <Card key={prop.id} elevated className="space-y-4">
                <div className="flex gap-4">
                  <div className="relative h-24 w-28 shrink-0 overflow-hidden rounded-2xl bg-beige/40">
                    <Image
                      src={prop.photos[0]?.url || "/images/pg-single-room.jpg"}
                      alt={prop.title}
                      fill
                      sizes="112px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <ListingStatusBadge status={prop.status} />
                      <Badge variant="beige">{prop.category}</Badge>
                      <Badge variant="default">For: {prop.occupancyPreference}</Badge>
                      <Badge variant={available ? "success" : "default"}>
                        {available ? "Accepting Enquiries" : "Paused"}
                      </Badge>
                    </div>
                    <h2 className="text-base font-bold text-espresso truncate">
                      {prop.title}
                    </h2>
                    <p className="flex items-center gap-1 text-xs text-espresso-muted">
                      <MapPin className="h-3.5 w-3.5 text-terracotta shrink-0" />
                      {prop.locality}, {prop.city}
                    </p>
                    <p className="text-sm font-extrabold text-navy tabular-nums">
                      {formatInr(prop.monthlyRent)}/mo{" "}
                      <span className="text-xs font-normal text-espresso-muted">
                        • Deposit {formatInr(prop.securityDeposit)} •{" "}
                        {prop.availableBeds} beds open
                      </span>
                    </p>
                  </div>
                </div>

                {prop.rejectionReason && (
                  <p className="rounded-2xl border border-danger/30 bg-[#fbeceb] px-3.5 py-2 text-xs text-danger">
                    <strong>Review Note:</strong> {prop.rejectionReason}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-beige pt-3">
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEditor(prop)}
                      leftIcon={<Edit3 className="h-3.5 w-3.5" />}
                    >
                      Edit Info
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleToggleAvailability(prop)}
                      leftIcon={<Power className="h-3.5 w-3.5" />}
                    >
                      {available ? "Pause Availability" : "Mark Available"}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteTarget(prop)}
                      className="text-danger hover:bg-[#fbeceb]"
                      leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                    >
                      Delete Vacancy
                    </Button>
                  </div>
                  <Link href={`/properties/${prop.id}`}>
                    <Button
                      variant="ghost"
                      size="sm"
                      leftIcon={<Eye className="h-3.5 w-3.5" />}
                    >
                      Preview
                    </Button>
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Edit Modal */}
      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Edit Property Information"
        subtitle={editing?.title}
      >
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <Input
            id="edit-title"
            label="Property Title"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            required
          />

          <Input
            id="edit-address"
            label="Address & Landmark"
            value={editAddress}
            onChange={(e) => setEditAddress(e.target.value)}
            required
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              id="edit-station"
              label="Nearest Station / Metro"
              value={editStationName}
              onChange={(e) => setEditStationName(e.target.value)}
            />
            <Input
              id="edit-station-dist"
              type="number"
              step="0.1"
              min="0.1"
              label="Station Distance (km)"
              value={editStationDist}
              onChange={(e) => setEditStationDist(e.target.value)}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Select
              id="edit-locality"
              label="Navi Mumbai Locality"
              value={editLocality}
              onChange={(e) => setEditLocality(e.target.value)}
            >
              {NAVI_MUMBAI_LOCALITIES.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </Select>

            <Select
              id="edit-avail"
              label="Availability Window"
              value={editAvailability}
              onChange={(e) =>
                setEditAvailability(
                  e.target.value as
                    | "immediate"
                    | "within_15_days"
                    | "next_month"
                )
              }
            >
              <option value="immediate">Immediate</option>
              <option value="within_15_days">Within 15 Days</option>
              <option value="next_month">Next Month</option>
            </Select>
          </div>

          <Select
            id="edit-occupancy"
            label="Vacancy Suitable For"
            value={editOccupancy}
            onChange={(e) =>
              setEditOccupancy(e.target.value as OccupancyPreference)
            }
          >
            {EDIT_OCCUPANCY_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </Select>

          <div className="grid gap-3 sm:grid-cols-3">
            <Input
              id="edit-rent"
              type="number"
              label="Monthly Rent (INR)"
              value={editRent}
              onChange={(e) => setEditRent(e.target.value)}
              required
            />
            <Input
              id="edit-deposit"
              type="number"
              label="Deposit (INR)"
              value={editDeposit}
              onChange={(e) => setEditDeposit(e.target.value)}
              required
            />
            <Input
              id="edit-beds"
              type="number"
              label="Available Beds"
              value={editBeds}
              onChange={(e) => setEditBeds(e.target.value)}
              min={0}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              id="edit-notice"
              type="number"
              min={0}
              label="Notice Period (Days)"
              value={editNoticeDays}
              onChange={(e) => setEditNoticeDays(e.target.value)}
            />
            <Input
              id="edit-lockin"
              type="number"
              min={0}
              label="Lock-in Period (Months)"
              value={editLockInMonths}
              onChange={(e) => setEditLockInMonths(e.target.value)}
            />
          </div>

          <Textarea
            id="edit-desc"
            label="Description"
            rows={3}
            value={editDescription}
            onChange={(e) => setEditDescription(e.target.value)}
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button
              type="submit"
              isLoading={saving}
              leftIcon={<Save className="h-4 w-4" />}
            >
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Vacancy Confirmation Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Vacancy"
        subtitle={deleteTarget?.title}
        maxWidthClass="max-w-md"
      >
        <div className="space-y-4">
          <p className="text-sm text-espresso-muted leading-relaxed">
            Are you sure you want to permanently delete this vacancy in{" "}
            <strong className="text-espresso">{deleteTarget?.locality}</strong>?
            It will be removed from customer search and your listings.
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
              onClick={handleConfirmDelete}
              leftIcon={<Trash2 className="h-4 w-4" />}
            >
              Delete Vacancy
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default function MyPropertiesPage() {
  return (
    <AuthGuard allowedRoles={["provider"]}>
      <MyPropertiesContent />
    </AuthGuard>
  );
}
