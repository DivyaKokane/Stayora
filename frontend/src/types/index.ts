export type UserRole = "customer" | "provider" | "admin";
export type PublicUserRole = "customer" | "provider";
export type ProviderSubtype = "BROKER" | "PG_OWNER";
export type ResidentUserType = "Student" | "Working Professional" | "Other";

export interface AuthUser {
  id: string;
  name: string;
  phone: string;
  email?: string;
  role: UserRole;
  providerSubtype?: ProviderSubtype;
  businessName?: string;
  userType?: ResidentUserType;
  profilePhotoUrl?: string;
  collegeName?: string;
  workplaceName?: string;
  profileCompleted?: boolean;
  city: string;
  avatarInitials: string;
  createdAt: string;
}

export interface SaveCustomerProfilePayload {
  name: string;
  userType: ResidentUserType;
  email?: string;
  profilePhotoUrl?: string;
  collegeName?: string;
  workplaceName?: string;
}

export interface SaveProviderProfilePayload {
  name: string;
  providerSubtype: ProviderSubtype;
  email?: string;
  profilePhotoUrl?: string;
  businessName?: string;
}

export type PropertyCategory =
  | "PG"
  | "Flat"
  | "Hostel"
  | "Co-living"
  | "Shared Accommodation";

export type RoomSharingType =
  | "Single"
  | "Double"
  | "Triple"
  | "1 BHK"
  | "2 BHK"
  | "Studio";

export type FurnishedStatus =
  | "Fully Furnished"
  | "Semi Furnished"
  | "Unfurnished";

export type FoodAvailability =
  | "Included in Rent"
  | "Optional Mess"
  | "Self-Cooking Kitchen"
  | "Not Available";

export type OccupancyPreference =
  | "Male"
  | "Female"
  | "Family"
  | "Anyone"
  | "All"
  | "Students"
  | "Working Professionals"
  | "Students & Professionals"
  | "Boys Only"
  | "Girls Only"
  | "Co-ed";

export type ListingStatus =
  | "draft"
  | "pending_review"
  | "under_review"
  | "approved"
  | "rejected"
  | "changes_requested"
  | "suspended";

export interface PhotoCaptureMetadata {
  id: string;
  url: string;
  originalUrl?: string;
  caption: string;
  capturedAt: string;
  captureMethod: "in_app_camera" | "verified_seed";
  watermarkLabel: string;
  gps?: {
    lat: number;
    lng: number;
    localityLabel: string;
    accuracyMeters?: number;
  };
}

export interface VideoCaptureMetadata {
  id: string;
  url: string;
  durationSeconds: number;
  capturedAt: string;
  captureMethod: "in_app_camera";
  gps?: {
    lat: number;
    lng: number;
    localityLabel: string;
    accuracyMeters?: number;
  };
}

export interface AdditionalCharge {
  label: string;
  amountInr: number;
  frequency: "Monthly" | "One-time" | "As per meter";
}

export interface NearbyPlace {
  name: string;
  type:
    | "Metro"
    | "Railway"
    | "Bus Stop"
    | "College"
    | "Tech Park"
    | "Hospital"
    | "Grocery";
  distanceKm: number;
  walkMinutes?: number;
}

export interface VerificationInfo {
  fieldPhotoStatus: "captured" | "not_captured";
  adminReviewStatus: "approved" | "pending" | "changes_requested";
  reviewedAt?: string;
  transparencyNote: string;
}

export interface PropertyProviderSummary {
  id: string;
  name: string;
  providerType: "PG Owner" | "Property Broker" | "Co-living Operator";
  phoneMasked: string;
  responseTimeLabel: string;
}

export interface Property {
  id: string;
  slug: string;
  title: string;
  category: PropertyCategory;
  city: string;
  locality: string;
  fullAddress: string;
  monthlyRent: number;
  securityDeposit: number;
  maintenanceCharge?: number;
  additionalCharges: AdditionalCharge[];
  totalRooms?: number;
  roomSharing: RoomSharingType[];
  availableBeds: number;
  isAvailable?: boolean;
  occupancyPreference: OccupancyPreference;
  furnishedStatus: FurnishedStatus;
  foodAvailability: FoodAvailability;
  amenities: string[];
  rules: string[];
  description: string;
  photos: PhotoCaptureMetadata[];
  video?: VideoCaptureMetadata;
  nearbyPlaces: NearbyPlace[];
  distanceToHubKm: number;
  availableFrom: string;
  availabilityWindow: "immediate" | "within_15_days" | "next_month";
  noticePeriodDays: number;
  lockInMonths: number;
  provider: PropertyProviderSummary;
  rating: number;
  reviewCount: number;
  status: ListingStatus;
  rejectionReason?: string;
  verification: VerificationInfo;
  createdAt: string;
  isFeatured?: boolean;
}

export interface CustomerPreferences {
  preferredCity: string;
  preferredLocality: string;
  monthlyBudgetMax: number;
  accommodationTypes: PropertyCategory[];
  shiftingWith: "alone" | "with_someone";
  roomSharingPreferences: RoomSharingType[];
  workplaceOrCollege: string;
  maxTravelDistanceKm: number;
  requiredFacilities: string[];
  completedAt?: string;
}

export interface PropertySearchFilters {
  query: string;
  city: string;
  locality: string;
  category: PropertyCategory | "All";
  minRent: number;
  maxRent: number;
  minDeposit: number;
  maxDeposit: number;
  occupancy: OccupancyPreference | "All";
  roomSharing: RoomSharingType | "All";
  furnishedStatus: FurnishedStatus | "All";
  foodAvailability: FoodAvailability | "All";
  amenities: string[];
  maxDistanceKm: number;
  availability: "all" | "immediate" | "within_15_days" | "next_month";
  sortBy: "recommended" | "rent_low" | "rent_high" | "newest" | "rating";
}

export type EnquiryType = "express_interest" | "contact_provider";
export type EnquiryStatus = "sent" | "provider_replied" | "closed";

export interface Enquiry {
  id: string;
  propertyId: string;
  propertyTitle: string;
  propertyCity: string;
  propertyLocality: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  type: EnquiryType;
  message: string;
  moveInMonth: string;
  status: EnquiryStatus;
  providerReply?: string;
  createdAt: string;
}

export type VisitStatus =
  | "requested"
  | "confirmed"
  | "rescheduled"
  | "completed"
  | "cancelled";

export interface VisitRequest {
  id: string;
  propertyId: string;
  propertyTitle: string;
  propertyLocality: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  preferredDate: string;
  preferredSlot: string;
  proposedDate?: string;
  proposedSlot?: string;
  providerNote?: string;
  visitMode: "in_person" | "video_walkthrough";
  notes?: string;
  status: VisitStatus;
  createdAt: string;
}

export interface Review {
  id: string;
  propertyId: string;
  propertyTitle: string;
  authorName: string;
  authorRole: "Student" | "Working Professional";
  rating: number;
  comment: string;
  stayedDuration: string;
  status: "published" | "hidden" | "flagged";
  createdAt: string;
}

export type FraudReportReason =
  | "fake_listing"
  | "misleading_photos"
  | "wrong_rent_deposit"
  | "unresponsive_broker"
  | "safety_concern";

export interface FraudReport {
  id: string;
  propertyId: string;
  propertyTitle: string;
  reporterName: string;
  reason: FraudReportReason;
  details: string;
  status: "open" | "under_review" | "resolved" | "dismissed";
  adminNote?: string;
  createdAt: string;
}

export type LocalServiceCategory =
  | "Tiffin Service"
  | "Mess Facility"
  | "Food Provider"
  | "Laundry Service";

export interface LocalService {
  id: string;
  name: string;
  category: LocalServiceCategory;
  city: string;
  locality: string;
  monthlyPriceRange: string;
  highlights: string[];
  timings: string;
  contactLabel: string;
  rating: number;
  deliveryAvailable: boolean;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: "enquiry" | "visit" | "listing" | "report" | "system";
  isRead: boolean;
  linkHref?: string;
  createdAt: string;
}

export interface RecentSearchItem {
  id: string;
  label: string;
  city: string;
  category?: PropertyCategory | "All";
  maxRent?: number;
  timestamp: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  meta?: {
    total?: number;
    timestamp: string;
  };
}

export interface CreatePropertyPayload {
  title: string;
  category: PropertyCategory;
  city: string;
  locality: string;
  fullAddress: string;
  monthlyRent: number;
  securityDeposit: number;
  maintenanceCharge?: number;
  additionalCharges: AdditionalCharge[];
  totalRooms?: number;
  roomSharing: RoomSharingType[];
  availableBeds: number;
  occupancyPreference: OccupancyPreference;
  furnishedStatus: FurnishedStatus;
  foodAvailability: FoodAvailability;
  amenities: string[];
  rules: string[];
  description: string;
  photos: PhotoCaptureMetadata[];
  video?: VideoCaptureMetadata;
  nearbyPlaces: NearbyPlace[];
  distanceToHubKm: number;
  availableFrom: string;
  availabilityWindow: "immediate" | "within_15_days" | "next_month";
  noticePeriodDays: number;
  lockInMonths: number;
  providerType: "PG Owner" | "Property Broker" | "Co-living Operator";
}
