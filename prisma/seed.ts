import "dotenv/config";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import {
  BookingStatus,
  PaymentStatus,
  PrismaClient,
  ServiceCategory,
  UserRole,
} from "../src/generated/prisma/client";

const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DIRECT_URL or DATABASE_URL must be set to run seed.");
}

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

function istTimestamp(dateKey: string, hour24: number, minute: number): Date {
  const hh = String(hour24).padStart(2, "0");
  const mm = String(minute).padStart(2, "0");
  return new Date(`${dateKey}T${hh}:${mm}:00+05:30`);
}

function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60_000);
}

const SERVICES_SEED = [
  {
    slug: "haircut-style",
    code: "01",
    name: "Signature Haircut & Blow-Dry",
    category: ServiceCategory.HAIR,
    description:
      "Consultation, scalp wash, precision shear cut, and calm blow-dry finish.",
    durationMinutes: 45,
    priceInr: 799,
    featured: true,
  },
  {
    slug: "hair-spa",
    code: "02",
    name: "Deep Nourishing Hair Spa",
    category: ServiceCategory.HAIR,
    description:
      "Warm steam therapy and keratin-rich mask to restore softness and natural shine.",
    durationMinutes: 60,
    priceInr: 1499,
    featured: true,
  },
  {
    slug: "global-color",
    code: "03",
    name: "Ammonia-Free Global Color",
    category: ServiceCategory.HAIR,
    description:
      "Single-process pigment mixed to match undertone, sealed with protective oil.",
    durationMinutes: 120,
    priceInr: 3499,
    featured: false,
  },
  {
    slug: "glow-facial",
    code: "04",
    name: "Hydra Glow Facial",
    category: ServiceCategory.SKIN,
    description:
      "Gentle cleansing, light exfoliation, hydration mask, and slow lymphatic massage.",
    durationMinutes: 60,
    priceInr: 1899,
    featured: true,
  },
  {
    slug: "cleanup",
    code: "05",
    name: "Express Skin Cleanup",
    category: ServiceCategory.SKIN,
    description:
      "Focused refresh to clear congestion, calm redness, and restore surface balance.",
    durationMinutes: 35,
    priceInr: 899,
    featured: false,
  },
  {
    slug: "beard-sculpt",
    code: "06",
    name: "Beard Trim & Hot Towel Shave",
    category: ServiceCategory.GROOMING,
    description:
      "Scissor contour shaping, steamed cotton towel prep, and botanical balm.",
    durationMinutes: 30,
    priceInr: 499,
    featured: false,
  },
  {
    slug: "gel-manicure",
    code: "07",
    name: "Gel Manicure",
    category: ServiceCategory.NAILS,
    description:
      "Cuticle refinement, even filing, buffing, and cured gel colour finish.",
    durationMinutes: 45,
    priceInr: 999,
    featured: false,
  },
  {
    slug: "classic-pedicure",
    code: "08",
    name: "Spa Pedicure",
    category: ServiceCategory.NAILS,
    description:
      "Warm mineral soak, heel smoothing, calf massage, and tidy polish.",
    durationMinutes: 50,
    priceInr: 1199,
    featured: false,
  },
];

const SLOTS_SEED = [
  { dateKey: "2026-12-30", hour: 10, minute: 0, label: "10:00 AM" },
  { dateKey: "2026-12-30", hour: 11, minute: 0, label: "11:00 AM" },
  { dateKey: "2026-12-30", hour: 12, minute: 30, label: "12:30 PM" },
  { dateKey: "2026-12-30", hour: 14, minute: 0, label: "02:00 PM" },
  { dateKey: "2026-12-30", hour: 16, minute: 0, label: "04:00 PM" },
  { dateKey: "2026-12-30", hour: 18, minute: 0, label: "06:00 PM" },

  { dateKey: "2026-12-31", hour: 10, minute: 30, label: "10:30 AM" },
  { dateKey: "2026-12-31", hour: 12, minute: 0, label: "12:00 PM" },
  { dateKey: "2026-12-31", hour: 14, minute: 30, label: "02:30 PM" },
  { dateKey: "2026-12-31", hour: 16, minute: 30, label: "04:30 PM" },
  { dateKey: "2026-12-31", hour: 18, minute: 30, label: "06:30 PM" },

  { dateKey: "2027-01-01", hour: 11, minute: 0, label: "11:00 AM" },
  { dateKey: "2027-01-01", hour: 13, minute: 0, label: "01:00 PM" },
  { dateKey: "2027-01-01", hour: 15, minute: 0, label: "03:00 PM" },
  { dateKey: "2027-01-01", hour: 17, minute: 0, label: "05:00 PM" },
];

async function main() {
  console.log("Seeding Aura Studio database...");

  // 1. Users (demo customer + demo admin; real passwords added in Phase 4)
  const customer = await prisma.user.upsert({
    where: { email: "ananya@example.com" },
    update: {},
    create: {
      email: "ananya@example.com",
      name: "Ananya Sharma",
      phone: "+91 98200 11223",
      role: UserRole.CUSTOMER,
    },
  });

  const rohan = await prisma.user.upsert({
    where: { email: "rohan@example.com" },
    update: {},
    create: {
      email: "rohan@example.com",
      name: "Rohan Verma",
      phone: "+91 98111 44556",
      role: UserRole.CUSTOMER,
    },
  });

  await prisma.user.upsert({
    where: { email: "admin@aurastudio.in" },
    update: {},
    create: {
      email: "admin@aurastudio.in",
      name: "Studio Desk Admin",
      phone: "+91 98765 43210",
      role: UserRole.ADMIN,
    },
  });

  // 2. Services
  const serviceMap = new Map<string, { id: string; priceInr: number }>();
  for (const service of SERVICES_SEED) {
    const saved = await prisma.service.upsert({
      where: { slug: service.slug },
      update: {
        code: service.code,
        name: service.name,
        category: service.category,
        description: service.description,
        durationMinutes: service.durationMinutes,
        priceInr: service.priceInr,
        featured: service.featured,
      },
      create: service,
    });
    serviceMap.set(saved.slug, { id: saved.id, priceInr: saved.priceInr });
  }

  // 3. Slots
  const slotMap = new Map<string, string>();
  for (const s of SLOTS_SEED) {
    const startAt = istTimestamp(s.dateKey, s.hour, s.minute);
    const endAt = addMinutes(startAt, 60);
    const saved = await prisma.slot.upsert({
      where: {
        dateKey_startAt_chairNumber: {
          dateKey: s.dateKey,
          startAt,
          chairNumber: 1,
        },
      },
      update: { label: s.label },
      create: {
        dateKey: s.dateKey,
        startAt,
        endAt,
        label: s.label,
        chairNumber: 1,
      },
    });
    slotMap.set(`${s.dateKey}_${s.label}`, saved.id);
  }

  // 4. Sample bookings + payments
  const haircut = serviceMap.get("haircut-style");
  const facial = serviceMap.get("glow-facial");
  const slot1 = slotMap.get("2026-12-30_12:30 PM");
  const slot2 = slotMap.get("2026-12-31_04:30 PM");

  if (haircut && slot1) {
    const bk1 = await prisma.booking.upsert({
      where: { reference: "BK-1001" },
      update: {},
      create: {
        reference: "BK-1001",
        userId: customer.id,
        serviceId: haircut.id,
        slotId: slot1,
        priceInr: haircut.priceInr,
        status: BookingStatus.CONFIRMED,
      },
    });

    await prisma.payment.upsert({
      where: { bookingId: bk1.id },
      update: {},
      create: {
        bookingId: bk1.id,
        provider: "RAZORPAY",
        providerOrderId: "order_demo_1001",
        providerPaymentId: "pay_demo_1001",
        amountPaise: haircut.priceInr * 100,
        currency: "INR",
        status: PaymentStatus.CAPTURED,
      },
    });
  }

  if (facial && slot2) {
    const bk2 = await prisma.booking.upsert({
      where: { reference: "BK-1002" },
      update: {},
      create: {
        reference: "BK-1002",
        userId: rohan.id,
        serviceId: facial.id,
        slotId: slot2,
        priceInr: facial.priceInr,
        status: BookingStatus.PENDING_PAYMENT,
        expiresAt: addMinutes(new Date(), 15),
      },
    });

    await prisma.payment.upsert({
      where: { bookingId: bk2.id },
      update: {},
      create: {
        bookingId: bk2.id,
        provider: "RAZORPAY",
        providerOrderId: "order_demo_1002",
        amountPaise: facial.priceInr * 100,
        currency: "INR",
        status: PaymentStatus.CREATED,
      },
    });
  }

  console.log(
    `Seed complete: ${SERVICES_SEED.length} services, ${SLOTS_SEED.length} slots, 3 users, 2 sample bookings.`
  );
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
