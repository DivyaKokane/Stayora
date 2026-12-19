"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import type { RespondVisitInput } from "@/api/stayoraApi";
import {
  DEMO_USERS_BY_ROLE,
  INITIAL_ENQUIRIES,
  INITIAL_FRAUD_REPORTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PREFERENCES,
  INITIAL_RECENT_SEARCHES,
  INITIAL_REVIEWS,
  INITIAL_VISITS,
} from "@/mock-data/engagement";
import { INITIAL_PROPERTIES } from "@/mock-data/properties";
import { INITIAL_LOCAL_SERVICES } from "@/mock-data/services";
import type {
  AppNotification,
  AuthUser,
  CustomerPreferences,
  Enquiry,
  FraudReport,
  LocalService,
  Property,
  PublicUserRole,
  RecentSearchItem,
  Review,
  VisitRequest,
  VisitStatus,
} from "@/types";

const STORAGE_KEY = "stayora_frontend_state_v3";

export interface ToastMessage {
  id: string;
  title: string;
  variant: "success" | "info" | "warning" | "error";
}

export interface StayoraState {
  currentUser: AuthUser | null;
  selectedAuthRole: PublicUserRole | null;
  registeredUsers: AuthUser[];
  properties: Property[];
  favourites: string[];
  preferences: CustomerPreferences;
  recentSearches: RecentSearchItem[];
  enquiries: Enquiry[];
  visits: VisitRequest[];
  reviews: Review[];
  fraudReports: FraudReport[];
  localServices: LocalService[];
  notifications: AppNotification[];
}

const DEFAULT_REGISTERED_USERS: AuthUser[] = [
  DEMO_USERS_BY_ROLE.customer,
  DEMO_USERS_BY_ROLE.provider,
  DEMO_USERS_BY_ROLE.admin,
];

const DEFAULT_STATE: StayoraState = {
  currentUser: null,
  selectedAuthRole: null,
  registeredUsers: DEFAULT_REGISTERED_USERS,
  properties: INITIAL_PROPERTIES,
  favourites: ["prop-nm-001", "prop-nm-003"],
  preferences: INITIAL_PREFERENCES,
  recentSearches: INITIAL_RECENT_SEARCHES,
  enquiries: INITIAL_ENQUIRIES,
  visits: INITIAL_VISITS,
  reviews: INITIAL_REVIEWS,
  fraudReports: INITIAL_FRAUD_REPORTS,
  localServices: INITIAL_LOCAL_SERVICES,
  notifications: INITIAL_NOTIFICATIONS,
};

let clientCachedState: StayoraState | null = null;
const storeListeners = new Set<() => void>();

function readClientState(): StayoraState {
  if (typeof window === "undefined") return DEFAULT_STATE;
  if (clientCachedState) return clientCachedState;

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as Partial<StayoraState>;
      const existingProps = parsed.properties ?? [];
      const existingIds = new Set(existingProps.map((p) => p.id));
      const newSeedProps = DEFAULT_STATE.properties.filter(
        (p) => !existingIds.has(p.id)
      );
      clientCachedState = {
        ...DEFAULT_STATE,
        ...parsed,
        registeredUsers: parsed.registeredUsers?.length
          ? parsed.registeredUsers
          : DEFAULT_REGISTERED_USERS,
        properties:
          existingProps.length > 0
            ? [...existingProps, ...newSeedProps]
            : DEFAULT_STATE.properties,
        localServices: INITIAL_LOCAL_SERVICES,
      };
      return clientCachedState;
    }
  } catch {
    // Fall back safely to default seed state
  }

  clientCachedState = DEFAULT_STATE;
  return clientCachedState;
}

function writeClientState(updater: (prev: StayoraState) => StayoraState): void {
  const next = updater(readClientState());
  clientCachedState = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }
  storeListeners.forEach((listener) => listener());
}

function subscribeToStore(listener: () => void): () => void {
  storeListeners.add(listener);
  return () => storeListeners.delete(listener);
}

const emptySubscribe = () => () => {};

interface StayoraContextValue extends StayoraState {
  isHydrated: boolean;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  pushToast: (title: string, variant?: ToastMessage["variant"]) => void;
  setSelectedAuthRole: (role: PublicUserRole | null) => void;
  setCurrentUser: (user: AuthUser | null) => void;
  registerAndSignIn: (user: AuthUser) => void;
  updateUserProfile: (user: AuthUser) => void;
  signOut: () => void;
  toggleFavourite: (propertyId: string) => void;
  savePreferences: (prefs: CustomerPreferences) => void;
  addRecentSearch: (item: Omit<RecentSearchItem, "id" | "timestamp">) => void;
  addProperty: (property: Property) => void;
  updateProperty: (propertyId: string, updates: Partial<Property>) => void;
  deleteProperty: (propertyId: string) => void;
  updateListingDecision: (
    propertyId: string,
    decision: "approved" | "rejected" | "changes_requested" | "suspended",
    rejectionReason?: string
  ) => void;
  addEnquiry: (enquiry: Enquiry) => void;
  replyToEnquiry: (enquiryId: string, providerReply: string) => void;
  addVisit: (visit: VisitRequest) => void;
  updateVisitStatus: (visitId: string, status: VisitStatus) => void;
  respondToVisit: (payload: RespondVisitInput) => void;
  addReview: (review: Review) => void;
  moderateReviewStatus: (reviewId: string, status: Review["status"]) => void;
  addFraudReport: (report: FraudReport) => void;
  updateFraudReportStatus: (
    reportId: string,
    status: FraudReport["status"],
    adminNote?: string
  ) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  resetDemoState: () => void;
}

const StayoraContext = createContext<StayoraContextValue | null>(null);

export function StayoraProvider({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(
    subscribeToStore,
    readClientState,
    () => DEFAULT_STATE
  );
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        clientCachedState = null;
        storeListeners.forEach((listener) => listener());
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback(
    (title: string, variant: ToastMessage["variant"] = "success") => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, title, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 3600);
    },
    []
  );

  const pushNotification = useCallback(
    (notification: Omit<AppNotification, "id" | "createdAt" | "isRead">) => {
      const newNotification: AppNotification = {
        ...notification,
        id: `notif-${Date.now().toString(36)}`,
        isRead: false,
        createdAt: new Date().toISOString(),
      };
      writeClientState((prev) => ({
        ...prev,
        notifications: [newNotification, ...prev.notifications],
      }));
    },
    []
  );

  const setSelectedAuthRole = useCallback((role: PublicUserRole | null) => {
    writeClientState((prev) => ({ ...prev, selectedAuthRole: role }));
  }, []);

  const setCurrentUser = useCallback((user: AuthUser | null) => {
    writeClientState((prev) => ({ ...prev, currentUser: user }));
  }, []);

  const registerAndSignIn = useCallback((user: AuthUser) => {
    writeClientState((prev) => {
      const exists = prev.registeredUsers.some(
        (u) =>
          u.phone.replace(/\D/g, "").slice(-10) ===
          user.phone.replace(/\D/g, "").slice(-10)
      );
      return {
        ...prev,
        registeredUsers: exists
          ? prev.registeredUsers
          : [user, ...prev.registeredUsers],
        currentUser: user,
        selectedAuthRole:
          user.role === "customer" || user.role === "provider"
            ? user.role
            : prev.selectedAuthRole,
        preferences:
          user.role === "customer" && user.profileCompleted === false
            ? { ...prev.preferences, completedAt: undefined }
            : prev.preferences,
      };
    });
  }, []);

  const updateUserProfile = useCallback((updatedUser: AuthUser) => {
    writeClientState((prev) => ({
      ...prev,
      currentUser: updatedUser,
      registeredUsers: prev.registeredUsers.map((u) =>
        u.id === updatedUser.id ? updatedUser : u
      ),
    }));
  }, []);

  const signOut = useCallback(() => {
    writeClientState((prev) => ({ ...prev, currentUser: null }));
    pushToast("Signed out safely.", "info");
  }, [pushToast]);

  const toggleFavourite = useCallback((propertyId: string) => {
    writeClientState((prev) => {
      const exists = prev.favourites.includes(propertyId);
      const favourites = exists
        ? prev.favourites.filter((id) => id !== propertyId)
        : [propertyId, ...prev.favourites];
      return { ...prev, favourites };
    });
  }, []);

  const savePreferences = useCallback((preferences: CustomerPreferences) => {
    writeClientState((prev) => ({ ...prev, preferences }));
  }, []);

  const addRecentSearch = useCallback(
    (item: Omit<RecentSearchItem, "id" | "timestamp">) => {
      writeClientState((prev) => {
        const filtered = prev.recentSearches.filter(
          (entry) => entry.label.toLowerCase() !== item.label.toLowerCase()
        );
        const next: RecentSearchItem = {
          ...item,
          id: `rs-${Date.now().toString(36)}`,
          timestamp: new Date().toISOString(),
        };
        return { ...prev, recentSearches: [next, ...filtered].slice(0, 4) };
      });
    },
    []
  );

  const addProperty = useCallback(
    (property: Property) => {
      writeClientState((prev) => ({
        ...prev,
        properties: [property, ...prev.properties],
      }));
      pushNotification({
        title: "Property Submitted (Pending Review)",
        message: `${property.title} in ${property.locality} is now in My Properties with Pending Review status.`,
        type: "listing",
        linkHref: "/provider/properties",
      });
    },
    [pushNotification]
  );

  const updateProperty = useCallback(
    (propertyId: string, updates: Partial<Property>) => {
      writeClientState((prev) => ({
        ...prev,
        properties: prev.properties.map((p) =>
          p.id === propertyId ? { ...p, ...updates } : p
        ),
      }));
    },
    []
  );

  const deleteProperty = useCallback(
    (propertyId: string) => {
      const target = readClientState().properties.find(
        (p) => p.id === propertyId
      );
      writeClientState((prev) => ({
        ...prev,
        properties: prev.properties.filter((p) => p.id !== propertyId),
        favourites: prev.favourites.filter((id) => id !== propertyId),
      }));
      pushNotification({
        title: "Vacancy Deleted",
        message: target
          ? `${target.title} has been removed from your listings.`
          : "Property vacancy removed.",
        type: "listing",
        linkHref: "/provider/properties",
      });
    },
    [pushNotification]
  );

  const updateListingDecision = useCallback(
    (
      propertyId: string,
      decision: "approved" | "rejected" | "changes_requested" | "suspended",
      rejectionReason?: string
    ) => {
      const reviewedAt = new Date().toISOString();
      writeClientState((prev) => ({
        ...prev,
        properties: prev.properties.map((prop) => {
          if (prop.id !== propertyId) return prop;
          return {
            ...prop,
            status: decision,
            rejectionReason:
              decision === "approved" ? undefined : rejectionReason,
            verification: {
              ...prop.verification,
              adminReviewStatus:
                decision === "approved" ? "approved" : "changes_requested",
              reviewedAt,
            },
          };
        }),
      }));

      const titleMap = {
        approved: "Listing Approved",
        rejected: "Listing Rejected",
        changes_requested: "Changes Requested",
        suspended: "Listing Suspended",
      };

      pushNotification({
        title: titleMap[decision],
        message:
          decision === "approved"
            ? "Property listing passed inspection and is now visible in search."
            : `Moderation update: ${rejectionReason || "Requires updated property details."}`,
        type: "listing",
        linkHref:
          decision === "approved"
            ? `/properties/${propertyId}`
            : "/provider/properties",
      });
    },
    [pushNotification]
  );

  const addEnquiry = useCallback(
    (enquiry: Enquiry) => {
      writeClientState((prev) => ({
        ...prev,
        enquiries: [enquiry, ...prev.enquiries],
      }));
      pushNotification({
        title: "Enquiry Sent",
        message: `Enquiry recorded for ${enquiry.propertyTitle}.`,
        type: "enquiry",
        linkHref: "/activity",
      });
    },
    [pushNotification]
  );

  const replyToEnquiry = useCallback(
    (enquiryId: string, providerReply: string) => {
      writeClientState((prev) => ({
        ...prev,
        enquiries: prev.enquiries.map((e) =>
          e.id === enquiryId
            ? { ...e, providerReply, status: "provider_replied" }
            : e
        ),
      }));
      pushNotification({
        title: "Provider Replied",
        message: "A property provider responded to an enquiry.",
        type: "enquiry",
        linkHref: "/activity",
      });
    },
    [pushNotification]
  );

  const addVisit = useCallback(
    (visit: VisitRequest) => {
      writeClientState((prev) => ({
        ...prev,
        visits: [visit, ...prev.visits],
      }));
      pushNotification({
        title: "Visit Requested",
        message: `Visit slot (${visit.preferredSlot}) requested for ${visit.propertyTitle}.`,
        type: "visit",
        linkHref: "/activity",
      });
    },
    [pushNotification]
  );

  const updateVisitStatus = useCallback(
    (visitId: string, status: VisitStatus) => {
      writeClientState((prev) => ({
        ...prev,
        visits: prev.visits.map((v) =>
          v.id === visitId ? { ...v, status } : v
        ),
      }));
      pushNotification({
        title: "Visit Status Updated",
        message: `A scheduled property visit is now marked "${status}".`,
        type: "visit",
        linkHref: "/provider/visits",
      });
    },
    [pushNotification]
  );

  const respondToVisit = useCallback(
    (payload: RespondVisitInput) => {
      writeClientState((prev) => ({
        ...prev,
        visits: prev.visits.map((v) =>
          v.id === payload.visitId
            ? {
                ...v,
                status: payload.status,
                ...(payload.proposedDate
                  ? { proposedDate: payload.proposedDate }
                  : {}),
                ...(payload.proposedSlot
                  ? { proposedSlot: payload.proposedSlot }
                  : {}),
                ...(payload.providerNote
                  ? { providerNote: payload.providerNote }
                  : {}),
              }
            : v
        ),
      }));
      pushNotification({
        title: `Visit ${payload.status}`,
        message: payload.proposedSlot
          ? `Provider proposed ${payload.proposedDate} (${payload.proposedSlot}).`
          : `Provider updated visit request status to ${payload.status}.`,
        type: "visit",
        linkHref: "/activity",
      });
    },
    [pushNotification]
  );

  const addReview = useCallback((review: Review) => {
    writeClientState((prev) => {
      const nextReviews = [review, ...prev.reviews];
      const propReviews = nextReviews.filter(
        (r) => r.propertyId === review.propertyId && r.status === "published"
      );
      const avgRating =
        propReviews.length > 0
          ? Number(
              (
                propReviews.reduce((acc, r) => acc + r.rating, 0) /
                propReviews.length
              ).toFixed(1)
            )
          : 0;

      return {
        ...prev,
        reviews: nextReviews,
        properties: prev.properties.map((p) =>
          p.id === review.propertyId
            ? { ...p, rating: avgRating, reviewCount: propReviews.length }
            : p
        ),
      };
    });
  }, []);

  const moderateReviewStatus = useCallback(
    (reviewId: string, status: Review["status"]) => {
      writeClientState((prev) => ({
        ...prev,
        reviews: prev.reviews.map((r) =>
          r.id === reviewId ? { ...r, status } : r
        ),
      }));
    },
    []
  );

  const addFraudReport = useCallback(
    (report: FraudReport) => {
      writeClientState((prev) => ({
        ...prev,
        fraudReports: [report, ...prev.fraudReports],
      }));
      pushNotification({
        title: "Fraud Report Filed",
        message: `Trust & Safety team received report for ${report.propertyTitle}.`,
        type: "report",
      });
    },
    [pushNotification]
  );

  const updateFraudReportStatus = useCallback(
    (reportId: string, status: FraudReport["status"], adminNote?: string) => {
      writeClientState((prev) => ({
        ...prev,
        fraudReports: prev.fraudReports.map((r) =>
          r.id === reportId
            ? { ...r, status, ...(adminNote ? { adminNote } : {}) }
            : r
        ),
      }));
    },
    []
  );

  const markNotificationRead = useCallback((id: string) => {
    writeClientState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === id ? { ...n, isRead: true } : n
      ),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    writeClientState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, isRead: true })),
    }));
  }, []);

  const resetDemoState = useCallback(() => {
    clientCachedState = DEFAULT_STATE;
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(STORAGE_KEY);
    }
    storeListeners.forEach((listener) => listener());
    pushToast("Demo data restored to initial state.", "info");
  }, [pushToast]);

  const value = useMemo<StayoraContextValue>(
    () => ({
      ...state,
      isHydrated,
      toasts,
      dismissToast,
      pushToast,
      setSelectedAuthRole,
      setCurrentUser,
      registerAndSignIn,
      updateUserProfile,
      signOut,
      toggleFavourite,
      savePreferences,
      addRecentSearch,
      addProperty,
      updateProperty,
      deleteProperty,
      updateListingDecision,
      addEnquiry,
      replyToEnquiry,
      addVisit,
      updateVisitStatus,
      respondToVisit,
      addReview,
      moderateReviewStatus,
      addFraudReport,
      updateFraudReportStatus,
      markNotificationRead,
      markAllNotificationsRead,
      resetDemoState,
    }),
    [
      state,
      isHydrated,
      toasts,
      dismissToast,
      pushToast,
      setSelectedAuthRole,
      setCurrentUser,
      registerAndSignIn,
      updateUserProfile,
      signOut,
      toggleFavourite,
      savePreferences,
      addRecentSearch,
      addProperty,
      updateProperty,
      deleteProperty,
      updateListingDecision,
      addEnquiry,
      replyToEnquiry,
      addVisit,
      updateVisitStatus,
      respondToVisit,
      addReview,
      moderateReviewStatus,
      addFraudReport,
      updateFraudReportStatus,
      markNotificationRead,
      markAllNotificationsRead,
      resetDemoState,
    ]
  );

  return (
    <StayoraContext.Provider value={value}>{children}</StayoraContext.Provider>
  );
}

export function useStayoraStore(): StayoraContextValue {
  const ctx = useContext(StayoraContext);
  if (!ctx) {
    throw new Error("useStayoraStore must be used inside <StayoraProvider>");
  }
  return ctx;
}
