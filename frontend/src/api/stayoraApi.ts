import { createApiResponse, simulateLatency } from "@/api/client";
import { DEMO_USERS_BY_ROLE } from "@/mock-data/engagement";
import { SUPPORTED_CITY } from "@/mock-data/locations";
import { INITIAL_LOCAL_SERVICES } from "@/mock-data/services";
import type {
  ApiResponse,
  AuthUser,
  CreatePropertyPayload,
  CustomerPreferences,
  Enquiry,
  FraudReport,
  FraudReportReason,
  LocalService,
  Property,
  ProviderSubtype,
  Review,
  SaveCustomerProfilePayload,
  SaveProviderProfilePayload,
  UserRole,
  VisitRequest,
  VisitStatus,
} from "@/types";

export const DEMO_OTP_CODE = "123456";
export const OTP_EXPIRY_SECONDS = 60;
export const ADMIN_SECRET_KEY = "STAYORA-ADMIN-2026";
export const SOLE_ADMIN_USER = DEMO_USERS_BY_ROLE.admin;

export type AuthMode = "login" | "signup";

export interface OtpRequestResult {
  phone: string;
  normalizedDigits: string;
  demoOtpHint: string;
  expiresInSeconds: number;
  expiresAt: number;
}

export interface VerifyOtpInput {
  phone: string;
  otp: string;
  expiresAt: number;
  mode: AuthMode;
  role: UserRole;
  existingUser?: AuthUser;
}

export interface CreateEnquiryInput {
  property: Property;
  user: AuthUser;
  type: "express_interest" | "contact_provider";
  message: string;
  moveInMonth: string;
}

export interface CreateVisitInput {
  property: Property;
  user: AuthUser;
  preferredDate: string;
  preferredSlot: string;
  visitMode: "in_person" | "video_walkthrough";
  notes?: string;
}

export interface RespondVisitInput {
  visitId: string;
  status: VisitStatus;
  proposedDate?: string;
  proposedSlot?: string;
  providerNote?: string;
}

export interface CreateReviewInput {
  property: Property;
  authorName: string;
  authorRole: "Student" | "Working Professional";
  rating: number;
  comment: string;
  stayedDuration: string;
}

export interface CreateFraudReportInput {
  property: Property;
  reporterName: string;
  reason: FraudReportReason;
  details: string;
}

export function normalizeIndianPhone(raw: string): {
  digits: string;
  formatted: string;
} {
  const onlyDigits = raw.replace(/\D/g, "");
  const last10 =
    onlyDigits.length > 10 && onlyDigits.startsWith("91")
      ? onlyDigits.slice(-10)
      : onlyDigits;

  if (!/^[6-9]\d{9}$/.test(last10)) {
    throw new Error(
      "Please enter a valid 10-digit Indian mobile number (starting with 6–9)."
    );
  }

  return {
    digits: last10,
    formatted: `+91 ${last10.slice(0, 5)} ${last10.slice(5)}`,
  };
}

export const stayoraApi = {
  auth: {
    async requestOtp(
      rawPhone: string,
      mode: AuthMode,
      registeredUsers: AuthUser[],
      expectedRole?: UserRole
    ): Promise<ApiResponse<OtpRequestResult>> {
      await simulateLatency(180);
      const { digits, formatted } = normalizeIndianPhone(rawPhone);

      const existing = registeredUsers.find(
        (u) => u.phone.replace(/\D/g, "").slice(-10) === digits
      );

      if (existing?.role === "admin") {
        throw new Error(
          "Admin access uses the dedicated Admin Secret Key portal, not mobile OTP login."
        );
      }

      if (mode === "login") {
        if (!existing) {
          throw new Error(
            "No Stayora account found for this mobile number. Switch to Sign Up to register."
          );
        }
        if (expectedRole && existing.role !== expectedRole) {
          throw new Error(
            `This mobile number is registered as a ${existing.role}. Please go back to Role Selection to continue as ${existing.role}.`
          );
        }
      }

      if (mode === "signup" && existing) {
        throw new Error(
          "This mobile number is already registered. Please use Login / Sign In."
        );
      }

      return createApiResponse(
        {
          phone: formatted,
          normalizedDigits: digits,
          demoOtpHint: DEMO_OTP_CODE,
          expiresInSeconds: OTP_EXPIRY_SECONDS,
          expiresAt: Date.now() + OTP_EXPIRY_SECONDS * 1000,
        },
        "Verification OTP sent (simulated)."
      );
    },

    async verifyOtp(input: VerifyOtpInput): Promise<ApiResponse<AuthUser>> {
      await simulateLatency(200);

      if (Date.now() > input.expiresAt) {
        throw new Error(
          "This OTP has expired. Please tap Resend OTP to get a fresh code."
        );
      }

      if (input.otp.trim() !== DEMO_OTP_CODE) {
        throw new Error(
          "Invalid OTP entered. Please check the code (use 123456 for this prototype)."
        );
      }

      if (input.mode === "login") {
        if (!input.existingUser) {
          throw new Error("Account lookup failed. Please try signing up.");
        }
        if (input.existingUser.role === "admin") {
          throw new Error(
            "Admin access uses the dedicated Admin Secret Key portal."
          );
        }
        return createApiResponse(
          input.existingUser,
          "Logged in after OTP verification."
        );
      }

      if (input.role === "admin") {
        throw new Error(
          "Only one authorized Admin account exists. Use the Admin Secret Key portal."
        );
      }

      const template = DEMO_USERS_BY_ROLE[input.role];
      const createdUser: AuthUser = {
        id: `usr-${Date.now().toString(36)}`,
        name: "",
        phone: input.phone,
        role: input.role,
        profileCompleted: false,
        city: SUPPORTED_CITY || template.city,
        avatarInitials: input.role === "provider" ? "PR" : "CU",
        createdAt: new Date().toISOString(),
      };

      return createApiResponse(
        createdUser,
        "Mobile verified. Continue to profile setup."
      );
    },

    async verifyAdminSecretKey(secretKey: string): Promise<ApiResponse<AuthUser>> {
      await simulateLatency(220);
      const trimmed = secretKey.trim();
      if (!trimmed) {
        throw new Error("Please enter the Admin Secret Key.");
      }
      if (trimmed !== ADMIN_SECRET_KEY) {
        throw new Error(
          "Invalid Admin Secret Key. Only Stayora's single authorized administrator may enter."
        );
      }
      return createApiResponse(
        SOLE_ADMIN_USER,
        "Admin Secret Key verified. Welcome to Moderation Console."
      );
    },
  },

  profile: {
    async saveCustomer(
      user: AuthUser,
      payload: SaveCustomerProfilePayload
    ): Promise<ApiResponse<AuthUser>> {
      await simulateLatency(160);
      const trimmedName = payload.name.trim();
      const initials = trimmedName
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? "")
        .join("");

      const updated: AuthUser = {
        ...user,
        name: trimmedName,
        userType: payload.userType,
        email: payload.email?.trim() || undefined,
        profilePhotoUrl: payload.profilePhotoUrl,
        collegeName: payload.collegeName?.trim() || undefined,
        workplaceName: payload.workplaceName?.trim() || undefined,
        profileCompleted: true,
        avatarInitials: initials || user.avatarInitials || "CU",
      };
      return createApiResponse(updated, "Customer profile saved.");
    },

    async setProviderSubtype(
      user: AuthUser,
      providerSubtype: ProviderSubtype
    ): Promise<ApiResponse<AuthUser>> {
      await simulateLatency(100);
      return createApiResponse(
        { ...user, providerSubtype },
        "Provider type saved."
      );
    },

    async saveProvider(
      user: AuthUser,
      payload: SaveProviderProfilePayload
    ): Promise<ApiResponse<AuthUser>> {
      await simulateLatency(160);
      const trimmedName = payload.name.trim();
      const initials = trimmedName
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? "")
        .join("");

      const updated: AuthUser = {
        ...user,
        name: trimmedName,
        providerSubtype: payload.providerSubtype,
        email: payload.email?.trim() || undefined,
        profilePhotoUrl: payload.profilePhotoUrl,
        businessName: payload.businessName?.trim() || undefined,
        profileCompleted: true,
        avatarInitials: initials || user.avatarInitials || "PR",
      };
      return createApiResponse(updated, "Provider profile saved.");
    },
  },

  preferences: {
    async save(
      preferences: CustomerPreferences
    ): Promise<ApiResponse<CustomerPreferences>> {
      await simulateLatency(120);
      return createApiResponse(
        {
          ...preferences,
          preferredCity: SUPPORTED_CITY,
          completedAt: new Date().toISOString(),
        },
        "Preferences saved."
      );
    },
  },

  properties: {
    async create(
      payload: CreatePropertyPayload,
      providerUser: AuthUser
    ): Promise<ApiResponse<Property>> {
      await simulateLatency(220);
      const id = `prop-nm-${Date.now().toString(36)}`;
      const slug = payload.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

      const newProperty: Property = {
        id,
        slug: `${slug}-${id.slice(-4)}`,
        title: payload.title,
        category: payload.category,
        city: SUPPORTED_CITY,
        locality: payload.locality,
        fullAddress: payload.fullAddress,
        monthlyRent: payload.monthlyRent,
        securityDeposit: payload.securityDeposit,
        maintenanceCharge: payload.maintenanceCharge ?? 0,
        additionalCharges: payload.additionalCharges,
        totalRooms: payload.totalRooms,
        roomSharing: payload.roomSharing,
        availableBeds: payload.availableBeds,
        isAvailable: true,
        occupancyPreference: payload.occupancyPreference,
        furnishedStatus: payload.furnishedStatus,
        foodAvailability: payload.foodAvailability,
        amenities: payload.amenities,
        rules: payload.rules,
        description: payload.description,
        photos: payload.photos,
        video: payload.video,
        nearbyPlaces: payload.nearbyPlaces,
        distanceToHubKm: payload.distanceToHubKm,
        availableFrom: payload.availableFrom,
        availabilityWindow: payload.availabilityWindow,
        noticePeriodDays: payload.noticePeriodDays,
        lockInMonths: payload.lockInMonths,
        provider: {
          id: providerUser.id,
          name: providerUser.businessName || providerUser.name,
          providerType: payload.providerType,
          phoneMasked: `${providerUser.phone.slice(0, 9)} •••${providerUser.phone.slice(-2)}`,
          responseTimeLabel: "Replies within 2 hrs",
        },
        rating: 0,
        reviewCount: 0,
        status: "pending_review",
        verification: {
          fieldPhotoStatus: payload.photos.length > 0 ? "captured" : "not_captured",
          adminReviewStatus: "pending",
          transparencyNote:
            "Live-captured photo timestamps and GPS tags are verification evidence showing when and where photos were captured, alongside Stayora review. Always inspect the room and rental agreement in person before paying any deposit.",
        },
        createdAt: new Date().toISOString(),
        isFeatured: false,
      };

      return createApiResponse(
        newProperty,
        "Listing submitted with Pending Review status."
      );
    },

    async update(
      propertyId: string,
      updates: Partial<Property>
    ): Promise<ApiResponse<{ propertyId: string; updates: Partial<Property> }>> {
      await simulateLatency(140);
      return createApiResponse(
        { propertyId, updates },
        "Property details updated."
      );
    },

    async remove(
      propertyId: string
    ): Promise<ApiResponse<{ propertyId: string }>> {
      await simulateLatency(160);
      return createApiResponse(
        { propertyId },
        "Vacancy deleted permanently."
      );
    },
  },

  enquiries: {
    async create(input: CreateEnquiryInput): Promise<ApiResponse<Enquiry>> {
      await simulateLatency(160);
      const enquiry: Enquiry = {
        id: `enq-${Date.now().toString(36)}`,
        propertyId: input.property.id,
        propertyTitle: input.property.title,
        propertyCity: input.property.city,
        propertyLocality: input.property.locality,
        customerId: input.user.id,
        customerName: input.user.name,
        customerPhone: input.user.phone,
        type: input.type,
        message: input.message,
        moveInMonth: input.moveInMonth,
        status: "sent",
        createdAt: new Date().toISOString(),
      };
      return createApiResponse(enquiry, "Enquiry sent to property provider.");
    },

    async reply(
      enquiryId: string,
      providerReply: string
    ): Promise<ApiResponse<{ enquiryId: string; providerReply: string }>> {
      await simulateLatency(140);
      return createApiResponse(
        { enquiryId, providerReply },
        "Reply sent to customer."
      );
    },
  },

  visits: {
    async create(input: CreateVisitInput): Promise<ApiResponse<VisitRequest>> {
      await simulateLatency(160);
      const visit: VisitRequest = {
        id: `vis-${Date.now().toString(36)}`,
        propertyId: input.property.id,
        propertyTitle: input.property.title,
        propertyLocality: `${input.property.locality}, ${input.property.city}`,
        customerId: input.user.id,
        customerName: input.user.name,
        customerPhone: input.user.phone,
        preferredDate: input.preferredDate,
        preferredSlot: input.preferredSlot,
        visitMode: input.visitMode,
        notes: input.notes,
        status: "requested",
        createdAt: new Date().toISOString(),
      };
      return createApiResponse(visit, "Property visit requested.");
    },

    async respond(
      input: RespondVisitInput
    ): Promise<ApiResponse<RespondVisitInput>> {
      await simulateLatency(140);
      return createApiResponse(input, `Visit status updated to ${input.status}.`);
    },
  },

  reviews: {
    async create(input: CreateReviewInput): Promise<ApiResponse<Review>> {
      await simulateLatency(160);
      const review: Review = {
        id: `rev-${Date.now().toString(36)}`,
        propertyId: input.property.id,
        propertyTitle: input.property.title,
        authorName: input.authorName,
        authorRole: input.authorRole,
        rating: input.rating,
        comment: input.comment,
        stayedDuration: input.stayedDuration,
        status: "published",
        createdAt: new Date().toISOString(),
      };
      return createApiResponse(review, "Thank you! Your review is published.");
    },
  },

  reports: {
    async create(
      input: CreateFraudReportInput
    ): Promise<ApiResponse<FraudReport>> {
      await simulateLatency(180);
      const report: FraudReport = {
        id: `rep-${Date.now().toString(36)}`,
        propertyId: input.property.id,
        propertyTitle: input.property.title,
        reporterName: input.reporterName,
        reason: input.reason,
        details: input.details,
        status: "open",
        createdAt: new Date().toISOString(),
      };
      return createApiResponse(
        report,
        "Report submitted to Stayora Trust & Safety queue."
      );
    },
  },

  admin: {
    async reviewListing(
      propertyId: string,
      decision: "approved" | "rejected" | "changes_requested" | "suspended",
      rejectionReason?: string
    ): Promise<
      ApiResponse<{
        propertyId: string;
        decision: "approved" | "rejected" | "changes_requested" | "suspended";
        rejectionReason?: string;
        reviewedAt: string;
      }>
    > {
      await simulateLatency(160);
      const messages = {
        approved: "Listing approved and published.",
        rejected: "Listing rejected with feedback.",
        changes_requested: "Changes requested from property provider.",
        suspended: "Listing suspended from public search.",
      };
      return createApiResponse(
        {
          propertyId,
          decision,
          rejectionReason,
          reviewedAt: new Date().toISOString(),
        },
        messages[decision]
      );
    },

    async updateReportStatus(
      reportId: string,
      status: FraudReport["status"],
      adminNote?: string
    ): Promise<
      ApiResponse<{
        reportId: string;
        status: FraudReport["status"];
        adminNote?: string;
      }>
    > {
      await simulateLatency(140);
      return createApiResponse(
        { reportId, status, adminNote },
        `Report status updated to ${status}.`
      );
    },

    async moderateReview(
      reviewId: string,
      status: Review["status"]
    ): Promise<ApiResponse<{ reviewId: string; status: Review["status"] }>> {
      await simulateLatency(120);
      return createApiResponse({ reviewId, status }, `Review marked ${status}.`);
    },
  },

  services: {
    async list(locality?: string): Promise<ApiResponse<LocalService[]>> {
      await simulateLatency(100);
      const filtered =
        locality && locality !== "All"
          ? INITIAL_LOCAL_SERVICES.filter(
              (svc) => svc.locality.toLowerCase() === locality.toLowerCase()
            )
          : INITIAL_LOCAL_SERVICES;
      return createApiResponse(filtered, undefined, filtered.length);
    },
  },
};
