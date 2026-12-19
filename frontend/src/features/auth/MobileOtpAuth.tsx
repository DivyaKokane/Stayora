"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  KeyRound,
  Lock,
  LogIn,
  LogOut,
  Phone,
  RefreshCw,
  ShieldCheck,
  User,
  UserPlus,
} from "lucide-react";
import {
  type AuthMode,
  DEMO_OTP_CODE,
  OTP_EXPIRY_SECONDS,
  stayoraApi,
} from "@/api/stayoraApi";
import { OtpInput } from "@/components/forms/OtpInput";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useStayora } from "@/hooks/useStayora";
import type { PublicUserRole } from "@/types";
import { cn } from "@/utils/format";

type AuthStep = "details" | "otp" | "verified";

function MobileOtpAuthInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const roleParam = searchParams.get("role") as PublicUserRole | null;
  const redirectTarget = searchParams.get("redirect");
  const wasRedirected = Boolean(redirectTarget);

  const {
    currentUser,
    selectedAuthRole,
    setSelectedAuthRole,
    registeredUsers,
    preferences,
    registerAndSignIn,
    signOut,
    pushToast,
    isHydrated,
  } = useStayora();

  const activeRole: PublicUserRole | null =
    roleParam === "customer" || roleParam === "provider"
      ? roleParam
      : selectedAuthRole;

  useEffect(() => {
    if (roleParam === "customer" || roleParam === "provider") {
      if (selectedAuthRole !== roleParam) {
        setSelectedAuthRole(roleParam);
      }
    }
  }, [roleParam, selectedAuthRole, setSelectedAuthRole]);

  useEffect(() => {
    if (isHydrated && !activeRole && !currentUser) {
      router.replace("/role-selection");
    }
  }, [isHydrated, activeRole, currentUser, router]);

  const effectiveRole: PublicUserRole = activeRole ?? "customer";
  const defaultDemoPhone =
    effectiveRole === "provider" ? "9845011212" : "9876543210";

  const [mode, setMode] = useState<AuthMode>("login");
  const [step, setStep] = useState<AuthStep>("details");
  const [phoneInput, setPhoneInput] = useState<string | null>(null);
  const phone = phoneInput ?? (mode === "login" ? defaultDemoPhone : "");

  const [otp, setOtp] = useState("");
  const [formattedPhone, setFormattedPhone] = useState("");
  const [normalizedDigits, setNormalizedDigits] = useState("");
  const [expiresAt, setExpiresAt] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [resendCooldown, setResendCooldown] = useState(0);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (step !== "otp") return;
    const timer = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000));
      setSecondsLeft(remaining);
      setResendCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [step, expiresAt]);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setStep("details");
    setOtp("");
    setError(null);
    setPhoneInput(null);
  };

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
      const response = await stayoraApi.auth.requestOtp(
        phone,
        mode,
        registeredUsers,
        effectiveRole
      );
      setFormattedPhone(response.data.phone);
      setNormalizedDigits(response.data.normalizedDigits);
      setExpiresAt(response.data.expiresAt);
      setSecondsLeft(response.data.expiresInSeconds);
      setResendCooldown(15);
      setOtp("");
      setStep("otp");
      pushToast(`Simulated OTP sent: ${response.data.demoOtpHint}`, "info");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to send verification OTP."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const getNextRouteForUser = (user: NonNullable<typeof currentUser>) => {
    if (user.role === "admin") return "/admin";
    if (user.role === "provider") {
      if (!user.providerSubtype) return "/provider/type";
      if (!user.profileCompleted) return "/provider/profile-setup";
      return redirectTarget && redirectTarget.startsWith("/provider")
        ? redirectTarget
        : "/provider";
    }
    if (!user.profileCompleted) return "/profile-setup";
    if (!preferences.completedAt) return "/onboarding";
    return redirectTarget &&
      !redirectTarget.startsWith("/provider") &&
      !redirectTarget.startsWith("/admin")
      ? redirectTarget
      : "/explore";
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (otp.trim().length < 6) {
      setError("Please enter the complete 6-digit OTP to continue.");
      return;
    }

    setIsLoading(true);
    try {
      const existingUser = registeredUsers.find(
        (u) => u.phone.replace(/\D/g, "").slice(-10) === normalizedDigits
      );

      const response = await stayoraApi.auth.verifyOtp({
        phone: formattedPhone,
        otp,
        expiresAt,
        mode,
        role: effectiveRole,
        existingUser,
      });

      registerAndSignIn(response.data);
      setStep("verified");

      const nextRoute = getNextRouteForUser(response.data);
      pushToast("OTP verified successfully!", "success");
      router.push(nextRoute);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "OTP verification failed."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || isLoading) return;
    setError(null);
    setIsLoading(true);
    try {
      const response = await stayoraApi.auth.requestOtp(
        phone,
        mode,
        registeredUsers,
        effectiveRole
      );
      setExpiresAt(response.data.expiresAt);
      setSecondsLeft(response.data.expiresInSeconds);
      setResendCooldown(15);
      setOtp("");
      pushToast(`Fresh OTP sent (${response.data.demoOtpHint})`, "info");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to resend OTP.");
    } finally {
      setIsLoading(false);
    }
  };

  const simulateExpiredOtp = () => {
    setExpiresAt(Date.now() - 1000);
    setSecondsLeft(0);
    setResendCooldown(0);
    setError("Simulated OTP expiry triggered. Try verifying or tap Resend OTP.");
  };

  if (!activeRole && !currentUser) {
    return (
      <div className="mx-auto max-w-md py-12 text-center space-y-4">
        <p className="text-sm text-espresso-muted">
          Redirecting to role selection...
        </p>
        <Link href="/role-selection">
          <Button>Select Customer or Provider</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl space-y-5">
      {/* Back to Role Selection */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/role-selection"
          className="inline-flex items-center gap-1.5 rounded-full border border-beige bg-pure-white px-4 py-2 text-xs font-semibold text-espresso hover:border-taupe"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Change Role
        </Link>
        <Badge variant={effectiveRole === "provider" ? "terracotta" : "navy"}>
          {effectiveRole === "provider" ? (
            <Building2 className="h-3 w-3" />
          ) : (
            <User className="h-3 w-3" />
          )}
          <span className="capitalize">{effectiveRole} Flow</span>
        </Badge>
      </div>

      {wasRedirected && !currentUser && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-warning/35 bg-[#fbf3e6] px-4 py-3 text-xs text-espresso">
          <ShieldCheck className="h-4 w-4 text-warning shrink-0 mt-0.5" />
          <span>
            Please complete mobile OTP verification to access Stayora.
          </span>
        </div>
      )}

      {currentUser && step !== "verified" && (
        <Card className="bg-beige/45 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Badge variant="success">Verified Session Active</Badge>
              <Badge variant="navy" className="capitalize">
                {currentUser.role}
              </Badge>
            </div>
            <p className="text-sm font-bold text-espresso">
              {currentUser.name || "Stayora User"} ({currentUser.phone})
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link href={getNextRouteForUser(currentUser)}>
              <Button size="sm">Continue</Button>
            </Link>
            <Button
              variant="outline"
              size="sm"
              onClick={signOut}
              leftIcon={<LogOut className="h-3.5 w-3.5" />}
            >
              Sign Out
            </Button>
          </div>
        </Card>
      )}

      <Card elevated className="p-6 sm:p-8 space-y-6">
        {step !== "verified" && (
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-ivory p-1.5 border border-beige">
            <button
              type="button"
              onClick={() => switchMode("login")}
              className={cn(
                "flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs sm:text-sm font-bold transition-all cursor-pointer",
                mode === "login"
                  ? "bg-navy text-pure-white shadow-sm"
                  : "text-espresso-muted hover:text-espresso"
              )}
            >
              <LogIn className="h-4 w-4" />
              <span>Login / Sign In</span>
            </button>
            <button
              type="button"
              onClick={() => switchMode("signup")}
              className={cn(
                "flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs sm:text-sm font-bold transition-all cursor-pointer",
                mode === "signup"
                  ? "bg-navy text-pure-white shadow-sm"
                  : "text-espresso-muted hover:text-espresso"
              )}
            >
              <UserPlus className="h-4 w-4" />
              <span>Sign Up</span>
            </button>
          </div>
        )}

        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-terracotta">
            <KeyRound className="h-3.5 w-3.5" />
            {step === "details" &&
              (mode === "login"
                ? `Existing ${effectiveRole} Login`
                : `New ${effectiveRole} Registration`)}
            {step === "otp" && "Mandatory OTP Verification"}
            {step === "verified" && "Verification Complete"}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-espresso">
            {step === "details" &&
              (mode === "login"
                ? `Sign in as ${effectiveRole === "provider" ? "Property Provider" : "Customer"}`
                : `Register as ${effectiveRole === "provider" ? "Property Provider" : "Customer"}`)}
            {step === "otp" && "Verify your 6-digit OTP"}
            {step === "verified" && "Continuing your setup..."}
          </h1>
          <p className="text-sm text-espresso-muted">
            {step === "details" &&
              (effectiveRole === "provider"
                ? "Verify your mobile number via OTP to select Broker / PG Owner and manage Navi Mumbai listings."
                : "Verify your mobile number via OTP to create your profile and discover Navi Mumbai stays.")}
            {step === "otp" &&
              `Enter the 6-digit code sent to ${formattedPhone}.`}
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-2xl border border-danger/30 bg-[#fbeceb] p-3.5 text-xs font-medium text-danger"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {step === "details" && (
          <form onSubmit={handleRequestOtp} className="space-y-4">
            <Input
              id="auth-mobile"
              label="Indian Mobile Number (+91)"
              type="tel"
              inputMode="numeric"
              placeholder={
                mode === "login"
                  ? defaultDemoPhone
                  : "Enter 10-digit mobile number"
              }
              value={phone}
              onChange={(e) => {
                setPhoneInput(e.target.value);
                setError(null);
              }}
              leftAdornment={<Phone className="h-4 w-4" />}
              hint={
                mode === "login"
                  ? effectiveRole === "provider"
                    ? "Demo Provider account: 9845011212"
                    : "Demo Customer account: 9876543210"
                  : "Enter any new 10-digit mobile number starting with 6–9."
              }
              required
            />

            <Button
              type="submit"
              size="lg"
              className="w-full"
              isLoading={isLoading}
              rightIcon={<ArrowRight className="h-4 w-4" />}
            >
              Request OTP
            </Button>
          </form>
        )}

        {step === "otp" && (
          <form onSubmit={handleVerifyOtp} className="space-y-5">
            <div className="rounded-2xl border border-beige bg-ivory p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-espresso">
                  <Clock className="h-3.5 w-3.5 text-terracotta" />
                  {secondsLeft > 0
                    ? `OTP expires in ${secondsLeft}s`
                    : "OTP expired — request a new code"}
                </span>
                <span className="text-espresso-muted">
                  Valid for {OTP_EXPIRY_SECONDS}s
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-beige pt-2 text-xs text-espresso-muted">
                <span>
                  Demo OTP: <strong className="text-navy">{DEMO_OTP_CODE}</strong>
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setOtp(DEMO_OTP_CODE);
                      setError(null);
                    }}
                    className="font-semibold text-navy hover:underline cursor-pointer"
                  >
                    Auto-fill OTP
                  </button>
                  <button
                    type="button"
                    onClick={simulateExpiredOtp}
                    className="font-semibold text-warning hover:underline cursor-pointer"
                  >
                    Test Expired OTP
                  </button>
                </div>
              </div>
            </div>

            <OtpInput
              value={otp}
              onChange={(val) => {
                setOtp(val);
                setError(null);
              }}
              hasError={Boolean(error)}
            />

            <div className="flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => {
                  setStep("details");
                  setError(null);
                }}
                className="inline-flex items-center gap-1 font-semibold text-espresso-muted hover:text-espresso cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Edit mobile number
              </button>

              <button
                type="button"
                disabled={resendCooldown > 0 || isLoading}
                onClick={handleResendOtp}
                className="inline-flex items-center gap-1 font-semibold text-navy disabled:text-espresso-muted cursor-pointer disabled:cursor-not-allowed"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                {resendCooldown > 0
                  ? `Resend OTP in ${resendCooldown}s`
                  : "Resend OTP"}
              </button>
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full"
              isLoading={isLoading}
              rightIcon={<ShieldCheck className="h-4 w-4" />}
            >
              Verify OTP &amp; Continue
            </Button>
          </form>
        )}

        {step === "verified" && currentUser && (
          <div className="space-y-4">
            <div className="rounded-3xl border border-success/30 bg-[#ebf5ef] p-5 flex items-start gap-3">
              <CheckCircle2 className="h-6 w-6 text-success shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm font-bold text-espresso">
                  Mobile Number Verified
                </p>
                <p className="text-xs text-espresso-muted">
                  Verified {currentUser.phone}. Continuing to the next step...
                </p>
              </div>
            </div>
            <Link href={getNextRouteForUser(currentUser)}>
              <Button className="w-full" size="lg">
                Continue
              </Button>
            </Link>
          </div>
        )}
      </Card>

      <div className="flex items-center justify-center gap-2 pt-1 text-xs text-espresso-muted">
        <Lock className="h-3.5 w-3.5 text-navy" />
        <span>Single-admin moderation desk:</span>
        <Link
          href="/admin-login"
          className="font-bold text-navy hover:underline"
        >
          Admin Secret Key Login →
        </Link>
      </div>
    </div>
  );
}

export default function MobileOtpAuth() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-xl py-10 text-center text-sm text-espresso-muted">
          Loading authentication...
        </div>
      }
    >
      <MobileOtpAuthInner />
    </Suspense>
  );
}
