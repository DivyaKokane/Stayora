"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  Camera,
  CheckCircle2,
  Mail,
  Phone,
  Save,
  ShieldCheck,
  Trash2,
  User,
} from "lucide-react";
import { stayoraApi } from "@/api/stayoraApi";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useStayora } from "@/hooks/useStayora";
import type { ProviderSubtype } from "@/types";
import { cn } from "@/utils/format";

const AVATAR_TONES = [
  { label: "Deep Navy", value: "preset:navy:#1C2B45" },
  { label: "Terracotta", value: "preset:terracotta:#B68D79" },
  { label: "Espresso", value: "preset:espresso:#40352F" },
  { label: "Sage", value: "preset:sage:#2F6F4E" },
];

export function ProviderProfileForm({
  isEditing = false,
}: {
  isEditing?: boolean;
}) {
  const router = useRouter();
  const { currentUser, updateUserProfile, pushToast } = useStayora();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState(currentUser?.name || "");
  const [providerSubtype, setProviderSubtype] = useState<ProviderSubtype>(
    currentUser?.providerSubtype || "PG_OWNER"
  );
  const [email, setEmail] = useState(currentUser?.email || "");
  const [businessName, setBusinessName] = useState(
    currentUser?.businessName || ""
  );
  const [profilePhotoUrl, setProfilePhotoUrl] = useState<string | undefined>(
    currentUser?.profilePhotoUrl
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);

  if (!currentUser) return null;

  const computedInitials =
    name
      .trim()
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || currentUser.avatarInitials;

  const isPresetTone = profilePhotoUrl?.startsWith("preset:");
  const presetColor = isPresetTone
    ? profilePhotoUrl?.split(":")[2] || "#1C2B45"
    : "#1C2B45";

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setErrors((prev) => ({
        ...prev,
        photo: "Please select a valid JPG, PNG, or WebP image.",
      }));
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        photo: "Profile photo should be under 2 MB.",
      }));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setProfilePhotoUrl(reader.result);
        setSavedBanner(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};
    if (name.trim().length < 2) {
      nextErrors.name = "Please enter your full name (minimum 2 characters).";
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Please enter a valid email address or leave blank.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const saveProfile = async (): Promise<boolean> => {
    if (!validate()) return false;
    setIsSaving(true);
    try {
      const res = await stayoraApi.profile.saveProvider(currentUser, {
        name,
        providerSubtype,
        email,
        profilePhotoUrl,
        businessName,
      });
      updateUserProfile(res.data);
      setSavedBanner(true);
      pushToast("Provider profile saved!", "success");
      return true;
    } finally {
      setIsSaving(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveProfile();
  };

  const handleContinue = async () => {
    const ok = savedBanner ? true : await saveProfile();
    if (ok) {
      router.push("/provider");
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href={isEditing ? "/provider" : "/provider/type"}
          className="inline-flex items-center gap-1.5 rounded-full border border-beige bg-pure-white px-4 py-2 text-xs font-semibold text-espresso hover:border-taupe"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {isEditing ? "Back to Provider Home" : "Change Provider Type"}
        </Link>
        <Badge variant="terracotta">
          {providerSubtype === "BROKER" ? "Broker" : "PG Owner"} Profile
        </Badge>
      </div>

      <Card elevated className="p-6 sm:p-8 space-y-6">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-espresso">
            {isEditing
              ? "Manage Provider Profile"
              : "Create your Provider profile"}
          </h1>
          <p className="text-sm text-espresso-muted">
            Students and professionals see your display name and verified contact
            details when enquiring about Navi Mumbai stays. No KYC documents
            required.
          </p>
        </div>

        {savedBanner && (
          <div className="rounded-2xl border border-success/30 bg-[#ebf5ef] px-4 py-3 text-xs font-semibold text-success flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>Provider profile saved!</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Photo Picker */}
          <div className="rounded-3xl border border-beige bg-ivory p-5 flex flex-col sm:flex-row sm:items-center gap-4">
            <div
              className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-pure-white shadow-soft flex items-center justify-center text-xl font-extrabold text-pure-white"
              style={{ backgroundColor: presetColor }}
            >
              {profilePhotoUrl && !isPresetTone ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profilePhotoUrl}
                  alt="Provider profile"
                  className="h-full w-full object-cover"
                />
              ) : (
                <span>{computedInitials}</span>
              )}
            </div>

            <div className="space-y-2 flex-1">
              <p className="text-sm font-bold text-espresso">
                Profile Photograph{" "}
                <span className="text-xs font-normal text-espresso-muted">
                  (Optional)
                </span>
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoSelect}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  leftIcon={<Camera className="h-3.5 w-3.5" />}
                >
                  Upload Photo
                </Button>
                {profilePhotoUrl && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setProfilePhotoUrl(undefined)}
                    leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                  >
                    Remove
                  </Button>
                )}
                <div className="flex items-center gap-1.5 pl-1">
                  {AVATAR_TONES.map((tone) => (
                    <button
                      key={tone.value}
                      type="button"
                      onClick={() => setProfilePhotoUrl(tone.value)}
                      className={cn(
                        "h-6 w-6 rounded-full border-2 cursor-pointer",
                        profilePhotoUrl === tone.value
                          ? "border-espresso scale-110"
                          : "border-pure-white"
                      )}
                      style={{ backgroundColor: tone.value.split(":")[2] }}
                    />
                  ))}
                </div>
              </div>
              {errors.photo && (
                <p className="text-xs text-danger">{errors.photo}</p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              id="prov-name"
              label="Full Name *"
              placeholder="e.g., Raghavendra Rao"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setSavedBanner(false);
                setErrors((prev) => {
                  const next = { ...prev };
                  delete next.name;
                  return next;
                });
              }}
              error={errors.name}
              leftAdornment={<User className="h-4 w-4" />}
              required
            />

            <div className="space-y-1.5">
              <span className="block text-xs font-semibold uppercase tracking-wider text-espresso-muted">
                Verified Mobile Number *
              </span>
              <div className="flex h-11 items-center rounded-2xl border border-beige bg-beige/35 px-3.5 text-sm font-semibold text-espresso">
                <Phone className="h-4 w-4 text-espresso-muted mr-2 shrink-0" />
                <span className="tabular-nums flex-1">{currentUser.phone}</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#ebf5ef] px-2 py-0.5 text-[10px] font-bold text-success">
                  <ShieldCheck className="h-3 w-3" />
                  Verified
                </span>
              </div>
            </div>
          </div>

          {/* Provider Type */}
          <div className="space-y-2">
            <span className="block text-xs font-semibold uppercase tracking-wider text-espresso-muted">
              Provider Type
            </span>
            <div className="grid grid-cols-2 gap-3">
              {(
                [
                  { value: "BROKER", label: "Broker" },
                  { value: "PG_OWNER", label: "PG Owner" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    setProviderSubtype(opt.value);
                    setSavedBanner(false);
                  }}
                  className={cn(
                    "h-11 rounded-2xl border text-xs sm:text-sm font-bold transition-all cursor-pointer",
                    providerSubtype === opt.value
                      ? "border-navy bg-navy text-pure-white"
                      : "border-beige bg-ivory text-espresso hover:border-taupe"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              id="prov-business"
              label="Business or Display Name (Optional)"
              placeholder={
                providerSubtype === "BROKER"
                  ? "e.g., Kharghar Home Advisors"
                  : "e.g., Sattva Comfort PG"
              }
              value={businessName}
              onChange={(e) => {
                setBusinessName(e.target.value);
                setSavedBanner(false);
              }}
              leftAdornment={<Building2 className="h-4 w-4" />}
            />

            <Input
              id="prov-email"
              type="email"
              label="Email Address (Optional)"
              placeholder="e.g., contact@sattvastays.in"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setSavedBanner(false);
              }}
              error={errors.email}
              leftAdornment={<Mail className="h-4 w-4" />}
            />
          </div>

          {Object.keys(errors).length > 0 && (
            <div className="flex items-center gap-2 rounded-2xl border border-danger/30 bg-[#fbeceb] px-4 py-2.5 text-xs text-danger">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>Please resolve the highlighted errors above.</span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-t border-beige pt-5">
            <Button
              type="submit"
              variant="outline"
              size="lg"
              isLoading={isSaving}
              leftIcon={<Save className="h-4 w-4" />}
            >
              Save Profile
            </Button>

            <Button
              type="button"
              size="lg"
              isLoading={isSaving}
              onClick={handleContinue}
              rightIcon={<ArrowRight className="h-4 w-4" />}
            >
              {isEditing ? "Save & Return Home" : "Continue to Provider Home"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
