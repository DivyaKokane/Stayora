import type {
  AppNotification,
  AuthUser,
  CustomerPreferences,
  Enquiry,
  FraudReport,
  RecentSearchItem,
  Review,
  VisitRequest,
} from "@/types";

export const DEMO_USERS_BY_ROLE: Record<"customer" | "provider" | "admin", AuthUser> = {
  customer: {
    id: "usr-cust-01",
    name: "Aarav Kulkarni",
    phone: "+91 98765 43210",
    email: "aarav.k@example.in",
    role: "customer",
    userType: "Working Professional",
    workplaceName: "CBD Belapur IT Park",
    profileCompleted: true,
    city: "Navi Mumbai",
    avatarInitials: "AK",
    createdAt: "2026-11-20T09:00:00+05:30",
  },
  provider: {
    id: "usr-prov-01",
    name: "Raghavendra Rao",
    phone: "+91 98450 11212",
    email: "raghav.stays@example.in",
    role: "provider",
    providerSubtype: "PG_OWNER",
    businessName: "Sattva Comfort Residences",
    profileCompleted: true,
    city: "Navi Mumbai",
    avatarInitials: "RR",
    createdAt: "2026-10-15T10:30:00+05:30",
  },
  admin: {
    id: "usr-adm-01",
    name: "Nandini Menon",
    phone: "+91 98100 00112",
    email: "moderation@stayora.in",
    role: "admin",
    userType: "Working Professional",
    workplaceName: "Stayora Moderation Desk",
    profileCompleted: true,
    city: "Navi Mumbai",
    avatarInitials: "NM",
    createdAt: "2026-09-01T08:00:00+05:30",
  },
};

export const INITIAL_PREFERENCES: CustomerPreferences = {
  preferredCity: "Navi Mumbai",
  preferredLocality: "Kharghar",
  monthlyBudgetMax: 15000,
  accommodationTypes: ["PG", "Co-living"],
  shiftingWith: "alone",
  roomSharingPreferences: ["Single", "Double"],
  workplaceOrCollege: "Kharghar / CBD Belapur",
  maxTravelDistanceKm: 6,
  requiredFacilities: ["High-Speed WiFi", "Washing Machine", "RO Drinking Water"],
  completedAt: "2026-12-12T10:00:00+05:30",
};

export const INITIAL_RECENT_SEARCHES: RecentSearchItem[] = [
  {
    id: "rs-1",
    label: "PGs in Kharghar under ₹15,000",
    city: "Navi Mumbai",
    category: "PG",
    maxRent: 15000,
    timestamp: "2026-12-17T19:30:00+05:30",
  },
  {
    id: "rs-2",
    label: "1 BHK Flats in Belapur",
    city: "Navi Mumbai",
    category: "Flat",
    maxRent: 22000,
    timestamp: "2026-12-16T14:10:00+05:30",
  },
];

export const INITIAL_ENQUIRIES: Enquiry[] = [
  {
    id: "enq-01",
    propertyId: "prop-nm-001",
    propertyTitle: "Sattva Comfort Residences — Sector 7",
    propertyCity: "Navi Mumbai",
    propertyLocality: "Kharghar",
    customerId: "usr-cust-01",
    customerName: "Aarav Kulkarni",
    customerPhone: "+91 98765 43210",
    type: "express_interest",
    message:
      "Hi, I am shifting to Navi Mumbai on 2nd Jan for work at CBD Belapur. Is a single room on the quieter upper floor available?",
    moveInMonth: "January 2027",
    status: "provider_replied",
    providerReply:
      "Yes Aarav, Room 304 on the 3rd floor is available. You can schedule an in-person or video visit anytime between 10 AM and 6 PM.",
    createdAt: "2026-12-16T11:20:00+05:30",
  },
  {
    id: "enq-02",
    propertyId: "prop-nm-006",
    propertyTitle: "Nanda Gokula Budget PG — Panvel Sector 5",
    propertyCity: "Navi Mumbai",
    propertyLocality: "Panvel",
    customerId: "usr-cust-02",
    customerName: "Snehal Patil",
    customerPhone: "+91 98201 77410",
    type: "contact_provider",
    message: "Is two-wheeler parking covered under the monthly rent or charged extra?",
    moveInMonth: "January 2027",
    status: "sent",
    createdAt: "2026-12-17T16:40:00+05:30",
  },
  {
    id: "enq-03",
    propertyId: "prop-nm-008",
    propertyTitle: "Maple Residency Executive PG — Belapur Sector 11",
    propertyCity: "Navi Mumbai",
    propertyLocality: "Belapur",
    customerId: "usr-cust-03",
    customerName: "Rohan Verma",
    customerPhone: "+91 99672 33120",
    type: "express_interest",
    message: "Looking for immediate double-sharing occupancy starting this weekend.",
    moveInMonth: "Immediate (December 2026)",
    status: "sent",
    createdAt: "2026-12-18T09:15:00+05:30",
  },
];

export const INITIAL_VISITS: VisitRequest[] = [
  {
    id: "vis-01",
    propertyId: "prop-nm-001",
    propertyTitle: "Sattva Comfort Residences — Sector 7",
    propertyLocality: "Kharghar, Navi Mumbai",
    customerId: "usr-cust-01",
    customerName: "Aarav Kulkarni",
    customerPhone: "+91 98765 43210",
    preferredDate: "2026-12-20",
    preferredSlot: "11:00 AM – 12:00 PM",
    visitMode: "in_person",
    notes: "Would like to see both single and double sharing rooms.",
    status: "confirmed",
    createdAt: "2026-12-16T14:05:00+05:30",
  },
  {
    id: "vis-02",
    propertyId: "prop-nm-006",
    propertyTitle: "Nanda Gokula Budget PG — Panvel Sector 5",
    propertyLocality: "Panvel, Navi Mumbai",
    customerId: "usr-cust-02",
    customerName: "Snehal Patil",
    customerPhone: "+91 98201 77410",
    preferredDate: "2026-12-21",
    preferredSlot: "05:00 PM – 06:30 PM",
    visitMode: "video_walkthrough",
    notes: "Currently travelling; would prefer a WhatsApp/live video tour first.",
    status: "requested",
    createdAt: "2026-12-18T11:25:00+05:30",
  },
];

export const INITIAL_REVIEWS: Review[] = [
  {
    id: "rev-01",
    propertyId: "prop-nm-001",
    propertyTitle: "Sattva Comfort Residences — Sector 7",
    authorName: "Rohan Deshpande",
    authorRole: "Working Professional",
    rating: 5,
    comment:
      "Stayed here for 9 months while working in Belapur. Food is genuinely homestyle and caretaker responds fast for plumbing or WiFi issues.",
    stayedDuration: "9 months",
    status: "published",
    createdAt: "2026-12-02T18:00:00+05:30",
  },
  {
    id: "rev-02",
    propertyId: "prop-nm-001",
    propertyTitle: "Sattva Comfort Residences — Sector 7",
    authorName: "Siddharth Iyer",
    authorRole: "Working Professional",
    rating: 4,
    comment:
      "Rooms look exactly like the captured photos. Deposit was refunded in full within 7 days of moving out.",
    stayedDuration: "6 months",
    status: "published",
    createdAt: "2026-12-07T20:15:00+05:30",
  },
  {
    id: "rev-03",
    propertyId: "prop-nm-003",
    propertyTitle: "Amara Co-living Studios — Kharghar Sector 12",
    authorName: "Ananya Joshi",
    authorRole: "Student",
    rating: 5,
    comment:
      "Easy walk to NIFT Kharghar. Biometric entry and regular housekeeping made settling into Navi Mumbai stress-free.",
    stayedDuration: "11 months",
    status: "published",
    createdAt: "2026-12-11T15:30:00+05:30",
  },
  {
    id: "rev-04",
    propertyId: "prop-nm-004",
    propertyTitle: "Vidya Scholars Girls Hostel — Kamothe Sector 18",
    authorName: "Priya Bansal",
    authorRole: "Student",
    rating: 5,
    comment:
      "Very safe lane right near MGM Kamothe. Warden is supportive and mess food is reliable during exam season.",
    stayedDuration: "1 year",
    status: "published",
    createdAt: "2026-12-05T13:10:00+05:30",
  },
];

export const INITIAL_FRAUD_REPORTS: FraudReport[] = [
  {
    id: "rep-01",
    propertyId: "prop-nm-006",
    propertyTitle: "Nanda Gokula Budget PG — Panvel Sector 5",
    reporterName: "Kiran Shetty",
    reason: "wrong_rent_deposit",
    details:
      "Caretaker quoted ₹8,000 for double sharing during call instead of ₹7,400 listed for triple/double.",
    status: "under_review",
    adminNote: "Contacting PG owner to confirm room-wise rent split.",
    createdAt: "2026-12-17T12:15:00+05:30",
  },
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: "notif-01",
    title: "Visit Confirmed",
    message:
      "Sattva Comfort Residences confirmed visit for 20 Dec (11:00 AM – 12:00 PM) in Kharghar.",
    type: "visit",
    isRead: false,
    linkHref: "/activity",
    createdAt: "2026-12-17T18:10:00+05:30",
  },
  {
    id: "notif-02",
    title: "New Visit Request in Panvel",
    message:
      "Snehal Patil requested a video walkthrough for Nanda Gokula Budget PG.",
    type: "visit",
    isRead: false,
    linkHref: "/provider/visits",
    createdAt: "2026-12-18T11:30:00+05:30",
  },
  {
    id: "notif-03",
    title: "Listing Status Update",
    message:
      "Maple Residency Executive PG (Belapur) is in Pending Review.",
    type: "listing",
    isRead: true,
    linkHref: "/provider/properties",
    createdAt: "2026-12-18T10:35:00+05:30",
  },
];
