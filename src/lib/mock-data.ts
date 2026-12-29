export type ServiceCategory = "Hair" | "Skin" | "Grooming" | "Nails";

export interface Service {
  id: string;
  code: string;
  name: string;
  category: ServiceCategory;
  description: string;
  durationMinutes: number;
  priceInr: number;
  featured?: boolean;
}

export interface TimeSlot {
  id: string;
  date: string; // YYYY-MM-DD
  time: string; // e.g. "10:00 AM"
  isAvailable: boolean;
}

export type BookingStatus = "Confirmed" | "Pending Payment" | "Cancelled";

export interface Booking {
  id: string;
  serviceId: string;
  serviceName: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  date: string;
  time: string;
  priceInr: number;
  status: BookingStatus;
}

export interface StudioRow {
  label: string;
  description: string;
  value: string;
}

export interface CutVariant {
  id: string;
  label: string;
  /** Primary SVG path representing the scissor line / elevation profile */
  pathD: string;
  strokeWidth: number;
  elevation: string;
  durationMinutes: number;
  serviceId: string;
  priceInr: number;
  note: string;
}

export const SALON_INFO = {
  name: "Aura Studio",
  wordmark: "AURASTUDIO",
  tagline: "Precision hair, skin, and grooming appointments scheduled against an open ledger — calm chairs, published tariffs, no waiting room noise.",
  city: "Indiranagar, Bengaluru",
  phone: "+91 98765 43210",
  hours: "Tue – Sun · 10:00 AM – 8:00 PM",
  chairs: 4,
};

export const SERVICES: Service[] = [
  {
    id: "haircut-style",
    code: "01",
    name: "Signature Haircut & Blow-Dry",
    category: "Hair",
    description: "Consultation, scalp wash, precision shear cut, and calm blow-dry finish.",
    durationMinutes: 45,
    priceInr: 799,
    featured: true,
  },
  {
    id: "hair-spa",
    code: "02",
    name: "Deep Nourishing Hair Spa",
    category: "Hair",
    description: "Warm steam therapy and keratin-rich mask to restore softness and natural shine.",
    durationMinutes: 60,
    priceInr: 1499,
    featured: true,
  },
  {
    id: "global-color",
    code: "03",
    name: "Ammonia-Free Global Color",
    category: "Hair",
    description: "Single-process pigment mixed to match undertone, sealed with protective oil.",
    durationMinutes: 120,
    priceInr: 3499,
  },
  {
    id: "glow-facial",
    code: "04",
    name: "Hydra Glow Facial",
    category: "Skin",
    description: "Gentle cleansing, light exfoliation, hydration mask, and slow lymphatic massage.",
    durationMinutes: 60,
    priceInr: 1899,
    featured: true,
  },
  {
    id: "cleanup",
    code: "05",
    name: "Express Skin Cleanup",
    category: "Skin",
    description: "Focused refresh to clear congestion, calm redness, and restore surface balance.",
    durationMinutes: 35,
    priceInr: 899,
  },
  {
    id: "beard-sculpt",
    code: "06",
    name: "Beard Trim & Hot Towel Shave",
    category: "Grooming",
    description: "Scissor contour shaping, steamed cotton towel prep, and botanical balm.",
    durationMinutes: 30,
    priceInr: 499,
  },
  {
    id: "gel-manicure",
    code: "07",
    name: "Gel Manicure",
    category: "Nails",
    description: "Cuticle refinement, even filing, buffing, and cured gel colour finish.",
    durationMinutes: 45,
    priceInr: 999,
  },
  {
    id: "classic-pedicure",
    code: "08",
    name: "Spa Pedicure",
    category: "Nails",
    description: "Warm mineral soak, heel smoothing, calf massage, and tidy polish.",
    durationMinutes: 50,
    priceInr: 1199,
  },
];

export const ARGUMENT_ROWS: StudioRow[] = [
  {
    label: "Single Ledger",
    description: "Every open chair is reserved once against the clock; no double-bookings, no overpacked waiting bench.",
    value: "4 CHAIRS",
  },
  {
    label: "Published Tariff",
    description: "The price printed beside each line is the exact fee settled at booking — no surprise add-on billing.",
    value: "₹499 – ₹3,499",
  },
  {
    label: "Measured Time",
    description: "Each appointment reserves a fixed window from wash to brush-out, leaving turnover buffer between guests.",
    value: "30 – 120 MIN",
  },
  {
    label: "Dry-Cut First",
    description: "Natural fall and crown direction are mapped before water touches hair, so the shape holds weeks later.",
    value: "STANDARD",
  },
];

export const MATERIAL_ROWS: StudioRow[] = [
  {
    label: "Cobalt Shears",
    description: "Forged 6.0-inch Japanese offset scissors with convex blades honed for clean point-cutting.",
    value: "6.0 IN / 60 HRC",
  },
  {
    label: "Pigment Base",
    description: "Ammonia-free cream colourants formulated with botanical lipid buffers for low-odour processing.",
    value: "0% AMMONIA",
  },
  {
    label: "Filtered Steam",
    description: "Softened, sediment-filtered basin water and controlled steam for cuticle-safe spa conditioning.",
    value: "42°C NOMINAL",
  },
  {
    label: "Cotton Linens",
    description: "Freshly laundered single-guest capes, towels, and sanitised combs placed before each sitting.",
    value: "PER GUEST",
  },
];

/** Four cut profiles mapped to the same SVG viewport (0 0 640 220) */
export const CUT_VARIANTS: CutVariant[] = [
  {
    id: "classic-layer",
    label: "Classic Layer",
    pathD: "M 48 168 C 140 164, 210 112, 318 104 C 424 96, 512 66, 592 54",
    strokeWidth: 2.2,
    elevation: "45° ELEVATION",
    durationMinutes: 45,
    serviceId: "haircut-style",
    priceInr: 799,
    note: "Soft internal graduation tapering weight away from the collar.",
  },
  {
    id: "precision-bob",
    label: "Precision Bob",
    pathD: "M 48 122 C 180 122, 320 124, 460 122 C 520 121, 560 118, 592 114",
    strokeWidth: 3.1,
    elevation: "0° ONE-LENGTH",
    durationMinutes: 45,
    serviceId: "haircut-style",
    priceInr: 799,
    note: "Horizontal tension line cut blunt just below the jawline.",
  },
  {
    id: "textured-taper",
    label: "Textured Taper",
    pathD: "M 48 176 C 122 142, 200 138, 286 96 C 378 52, 488 62, 592 46",
    strokeWidth: 1.8,
    elevation: "90° POINT-CUT",
    durationMinutes: 30,
    serviceId: "beard-sculpt",
    priceInr: 499,
    note: "Graduated scissor-over-comb silhouette with airy crown texture.",
  },
  {
    id: "dry-fringe",
    label: "Dry Fringe",
    pathD: "M 48 92 C 156 146, 260 164, 340 158 C 446 150, 520 112, 592 78",
    strokeWidth: 2.4,
    elevation: "30° CURTAIN ARC",
    durationMinutes: 45,
    serviceId: "haircut-style",
    priceInr: 799,
    note: "Parted dry sweep falling from cheekbone to outer jaw.",
  },
];

export const AVAILABLE_DATES = [
  { value: "2026-12-30", label: "Wed, 30 Dec" },
  { value: "2026-12-31", label: "Thu, 31 Dec" },
  { value: "2027-01-01", label: "Fri, 1 Jan" },
];

export const TIME_SLOTS: TimeSlot[] = [
  { id: "slot-1", date: "2026-12-30", time: "10:00 AM", isAvailable: true },
  { id: "slot-2", date: "2026-12-30", time: "11:00 AM", isAvailable: false },
  { id: "slot-3", date: "2026-12-30", time: "12:30 PM", isAvailable: true },
  { id: "slot-4", date: "2026-12-30", time: "02:00 PM", isAvailable: true },
  { id: "slot-5", date: "2026-12-30", time: "04:00 PM", isAvailable: false },
  { id: "slot-6", date: "2026-12-30", time: "06:00 PM", isAvailable: true },

  { id: "slot-7", date: "2026-12-31", time: "10:30 AM", isAvailable: true },
  { id: "slot-8", date: "2026-12-31", time: "12:00 PM", isAvailable: true },
  { id: "slot-9", date: "2026-12-31", time: "02:30 PM", isAvailable: false },
  { id: "slot-10", date: "2026-12-31", time: "04:30 PM", isAvailable: true },
  { id: "slot-11", date: "2026-12-31", time: "06:30 PM", isAvailable: true },

  { id: "slot-12", date: "2027-01-01", time: "11:00 AM", isAvailable: true },
  { id: "slot-13", date: "2027-01-01", time: "01:00 PM", isAvailable: true },
  { id: "slot-14", date: "2027-01-01", time: "03:00 PM", isAvailable: true },
  { id: "slot-15", date: "2027-01-01", time: "05:00 PM", isAvailable: false },
];

export const INITIAL_BOOKINGS: Booking[] = [
  {
    id: "BK-1001",
    serviceId: "haircut-style",
    serviceName: "Signature Haircut & Blow-Dry",
    customerName: "Ananya Sharma",
    customerEmail: "ananya@example.com",
    customerPhone: "+91 98200 11223",
    date: "2026-12-30",
    time: "12:30 PM",
    priceInr: 799,
    status: "Confirmed",
  },
  {
    id: "BK-1002",
    serviceId: "glow-facial",
    serviceName: "Hydra Glow Facial",
    customerName: "Rohan Verma",
    customerEmail: "rohan@example.com",
    customerPhone: "+91 98111 44556",
    date: "2026-12-31",
    time: "04:30 PM",
    priceInr: 1899,
    status: "Pending Payment",
  },
  {
    id: "BK-1003",
    serviceId: "beard-sculpt",
    serviceName: "Beard Trim & Hot Towel Shave",
    customerName: "Kabir Patel",
    customerEmail: "kabir@example.com",
    customerPhone: "+91 97654 33221",
    date: "2026-12-30",
    time: "06:00 PM",
    priceInr: 499,
    status: "Confirmed",
  },
];

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}
