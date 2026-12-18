export type NaviMumbaiLocality = "Panvel" | "Kamothe" | "Belapur" | "Kharghar";

export const SUPPORTED_CITY = "Navi Mumbai";

export const NAVI_MUMBAI_LOCALITIES: NaviMumbaiLocality[] = [
  "Panvel",
  "Kamothe",
  "Belapur",
  "Kharghar",
];

export interface CityLocationData {
  city: string;
  localities: NaviMumbaiLocality[];
  popularHubs: string[];
}

export const INDIAN_CITIES: CityLocationData[] = [
  {
    city: SUPPORTED_CITY,
    localities: NAVI_MUMBAI_LOCALITIES,
    popularHubs: [
      "Kharghar Railway Station",
      "CBD Belapur Business Hub",
      "NMIMS & Bharati Vidyapeeth Kharghar",
      "Panvel Junction & Pillai Campus",
      "MGM Hospital Kamothe",
    ],
  },
];

export const COMMON_FACILITIES = [
  "High-Speed WiFi",
  "AC",
  "Power Backup",
  "Washing Machine",
  "CCTV Security",
  "Biometric Entry",
  "RO Drinking Water",
  "Housekeeping",
  "Study Desk",
  "Attached Washroom",
  "2-Wheeler Parking",
  "Lift",
  "Refrigerator",
  "Common Kitchen",
] as const;

export const PROPERTY_CATEGORIES = [
  "PG",
  "Flat",
  "Hostel",
  "Co-living",
  "Shared Accommodation",
] as const;
