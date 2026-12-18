"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Building2,
  Camera,
  CheckCircle2,
  GraduationCap,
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
import type { ResidentUserType } from "@/types";
import { cn } from "@/utils/format";

const USER_TYPES: Array<{
  value: ResidentUserType;
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    value: "Student",
    label: "Student",
    desc: "College, coaching, or university stay",
    icon: GraduationCap,
  },
  {
    value: "Working Professional",
    label: "Working Professional",
    desc: "IT park, office, or hybrid commute",
    icon: Briefcase,
  },
  {
    value: "Other",
    label: "Other",
    desc: "Intern, freelancer, or relocating resident",
    icon: User,
  },
];

const AVATAR_TONES = [
  { label: "Deep Navy", value: "preset:navy:#1C2B45" },
  { label: "Terracotta", value: "preset:terracotta:#B68D79" },
  { label: "Espresso", value: "preset:espresso:#40352F" },
  { label: "Sage", value: "preset:sage:#2F6F4E" },
];

export function ProfileSetupForm() {
  const router = useRouter();
  const { currentUser, updateUserProfile, pushToast } = useStayora();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState(currentUser?.name || "");
  const [userType, setUserType] = useState<ResidentUserType>(
    currentUser?.userType || "Student"
  );
  const [profilePhotoUrl, setProfilePhotoUrl] = useState<string | undefined>(
    currentUser?.profilePhotoUrl
  );
  const [email, setEmail] = useState(currentUser?.email || "");
  const [collegeName, setCollegeName] = useState(
    currentUser?.collegeName || ""
  );
  const [workplaceName, setWorkplaceName] = useState(
    currentUser?.workplaceName || ""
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
        setErrors((prev) => {
          const next = { ...prev };
          delete next.photo;
          return next;
        });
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

    if (
      email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      nextErrors.email = "Please enter a valid email address or leave it blank.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const saveProfile = async (): Promise<boolean> => {
    if (!validate()) return false;
    setIsSaving(true);
    try {
      const res = await stayoraApi.profile.saveCustomer(currentUser, {
        name,
        userType,
        email,
        profilePhotoUrl,
        collegeName,
        workplaceName,
      });
      updateUserProfile(res.data);
      setSavedBanner(true);
      pushToast("Profile saved successfully!", "success");
      return true;
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveClick = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveProfile();
  };

  const handleContinue = async () => {
    const ok = savedBanner ? true : await saveProfile();
    if (ok) {
      router.push("/onboarding");
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Journey Step Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/auth"
          className="inline-flex items-center gap-1.5 rounded-full border border-beige bg-pure-white px-4 py-2 text-xs font-semibold text-espresso hover:border-taupe"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Authentication
        </Link>
        <Badge variant="navy">Step 3 of 5 • Profile Creation</Badge>
      </div>

      {/* Progress Strip */}
      <div className="rounded-2xl border border-beige bg-pure-white px-4 py-3 text-xs text-espresso-muted flex flex-wrap items-center justify-between gap-2">
        <span>
          <strong className="text-success">✓ OTP Verified</strong> →{" "}
          <strong className="text-navy">Profile Creation</strong> → Accommodation
          Preferences → Property Discovery
        </span>
      </div>

      <Card elevated className="p-6 sm:p-8 space-y-6">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-espresso">
            Create your Stayora profile
          </h1>
          <p className="text-sm text-espresso-muted">
            Tell PG owners and flatmates a little about yourself before setting
            your accommodation preferences.
          </p>
        </div>

        {savedBanner && (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-success/30 bg-[#ebf5ef] px-4 py-3 text-xs font-semibold text-success">
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              Profile saved! Tap Continue to set your accommodation preferences.
            </span>
          </div>
        )}

        <form onSubmit={handleSaveClick} className="space-y-6">
          {/* Profile Photo Selection Interface */}
          <div className="rounded-3xl border border-beige bg-ivory p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-pure-white shadow-soft flex items-center justify-center text-xl font-extrabold text-pure-white" style={{ backgroundColor: presetColor }}>
                {profilePhotoUrl && !isPresetTone ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={profilePhotoUrl}
                    alt="Profile preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span>{computedInitials}</span>
                )}
              </div>

              <div className="space-y-2 flex-1">
                <div>
                  <p className="text-sm font-bold text-espresso">
                    Profile Photograph{" "}
                    <span className="text-xs font-normal text-espresso-muted">
                      (Optional)
                    </span>
                  </p>
                  <p className="text-xs text-espresso-muted">
                    Upload a photo from your device or pick an avatar badge tone.
                  </p>
                </div>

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
                    {profilePhotoUrl && !isPresetTone
                      ? "Change Photo"
                      : "Upload Photo"}
                  </Button>

                  {profilePhotoUrl && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setProfilePhotoUrl(undefined);
                        setSavedBanner(false);
                      }}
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
                        title={tone.label}
                        onClick={() => {
                          setProfilePhotoUrl(tone.value);
                          setSavedBanner(false);
                        }}
                        className={cn(
                          "h-6 w-6 rounded-full border-2 cursor-pointer transition-transform hover:scale-110",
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
                  <p className="text-xs font-medium text-danger">{errors.photo}</p>
                )}
              </div>
            </div>
          </div>

          {/* Required Fields */}
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              id="profile-name"
              label="Full Name *"
              placeholder="e.g., Riya Sharma"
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
              <label
                htmlFor="profile-phone"
                className="block text-xs font-semibold uppercase tracking-wider text-espresso-muted"
              >
                Verified Mobile Number *
              </label>
              <div className="relative flex h-11 items-center rounded-2xl border border-beige bg-beige/35 px-3.5 text-sm font-semibold text-espresso">
                <Phone className="h-4 w-4 text-espresso-muted mr-2.5 shrink-0" />
                <span id="profile-phone" className="tabular-nums flex-1">
                  {currentUser.phone}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#ebf5ef] px-2 py-0.5 text-[10px] font-bold text-success">
                  <ShieldCheck className="h-3 w-3" />
                  OTP Verified
                </span>
              </div>
            </div>
          </div>

          {/* User Type Selection */}
          <div className="space-y-2">
            <span className="block text-xs font-semibold uppercase tracking-wider text-espresso-muted">
              User Type *
            </span>
            <div className="grid gap-3 sm:grid-cols-3">
              {USER_TYPES.map((item) => {
                const Icon = item.icon;
                const active = userType === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => {
                      setUserType(item.value);
                      setSavedBanner(false);
                    }}
                    className={cn(
                      "flex flex-col items-start gap-2 rounded-2xl border p-3.5 text-left transition-all cursor-pointer",
                      active
                        ? "border-navy bg-navy/5 ring-1 ring-navy"
                        : "border-beige bg-ivory/70 hover:border-taupe"
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-9 w-9 items-center justify-center rounded-xl",
                        active
                          ? "bg-navy text-pure-white"
                          : "bg-beige text-espresso"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-xs font-bold text-espresso">
                        {item.label}
                      </p>
                      <p className="text-[11px] text-espresso-muted mt-0.5">
                        {item.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Fields */}
          <div className="space-y-4 border-t border-beige pt-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-espresso-muted">
              Optional Details (Helps tailor commute &amp; enquiry messages)
            </p>

            <Input
              id="profile-email"
              type="email"
              label="Email Address (Optional)"
              placeholder="e.g., riya.sharma@example.in"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setSavedBanner(false);
                setErrors((prev) => {
                  const next = { ...prev };
                  delete next.email;
                  return next;
                });
              }}
              error={errors.email}
              leftAdornment={<Mail className="h-4 w-4" />}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                id="profile-college"
                label="College / University Name (Optional)"
                placeholder="e.g., Christ University, MIT WPU, DU"
                value={collegeName}
                onChange={(e) => {
                  setCollegeName(e.target.value);
                  setSavedBanner(false);
                }}
                leftAdornment={<GraduationCap className="h-4 w-4" />}
              />

              <Input
                id="profile-workplace"
                label="Company / Workplace Name (Optional)"
                placeholder="e.g., Manyata Tech Park, Infosys, CyberHub"
                value={workplaceName}
                onChange={(e) => {
                  setWorkplaceName(e.target.value);
                  setSavedBanner(false);
                }}
                leftAdornment={<Building2 className="h-4 w-4" />}
              />
            </div>
          </div>

          {Object.keys(errors).length > 0 && (
            <div className="flex items-center gap-2 rounded-2xl border border-danger/30 bg-[#fbeceb] px-4 py-2.5 text-xs font-medium text-danger">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>Please fix the highlighted fields above before saving.</span>
            </div>
          )}

          {/* Save Profile & Continue Buttons */}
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
              Continue to Accommodation Preferences
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
