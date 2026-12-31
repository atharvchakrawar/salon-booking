import { NextRequest, NextResponse } from "next/server";
import { BookingStatus } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "@/lib/session";
import { createBookingSchema } from "@/lib/validators";

// GET /api/bookings (Admin sees all; Customer sees only their own)
export async function GET() {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
    }

    const isAdmin = session.user.role === "ADMIN";

    const bookings = await prisma.booking.findMany({
      where: isAdmin ? undefined : { userId: session.user.id },
      include: {
        service: {
          select: { id: true, name: true, category: true, durationMinutes: true },
        },
        slot: {
          select: { id: true, dateKey: true, label: true, startAt: true },
        },
        user: {
          select: { id: true, name: true, email: true, phone: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ bookings }, { status: 200 });
  } catch (error) {
    console.error("GET /api/bookings failed:", error);
    return NextResponse.json(
      { error: "Failed to load bookings from database." },
      { status: 500 }
    );
  }
}

// POST /api/bookings (Requires logged-in user; attaches session.user.id)
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json(
        { error: "Please sign in before booking a chair." },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json(
        { error: "Request body must be valid JSON." },
        { status: 400 }
      );
    }

    const parsed = createBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid booking details.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const { serviceId, slotId, customerName, customerPhone } = parsed.data;

    // 1. Always look up the real service & price on the server (never trust client price).
    const service = await prisma.service.findFirst({
      where: { id: serviceId, isActive: true },
    });
    if (!service) {
      return NextResponse.json(
        { error: "Selected service was not found." },
        { status: 404 }
      );
    }

    // 2. Check the slot exists and is open. (Phase 5 upgrades this to a DB transaction + partial unique index.)
    const slot = await prisma.slot.findUnique({
      where: { id: slotId },
      include: { booking: { select: { id: true, status: true } } },
    });
    if (!slot) {
      return NextResponse.json(
        { error: "Selected time slot was not found." },
        { status: 404 }
      );
    }
    if (slot.isBlocked || slot.booking) {
      return NextResponse.json(
        { error: "That time slot is no longer available. Please pick another." },
        { status: 409 }
      );
    }

    // 3. Keep logged-in user's contact phone/name updated, always linking to session.user.id.
    await prisma.user.update({
      where: { id: session.user.id },
      data: { name: customerName, phone: customerPhone },
    });

    const reference = `BK-${Date.now().toString().slice(-6)}`;
    const expiresAt = new Date(Date.now() + 15 * 60_000);

    const booking = await prisma.booking.create({
      data: {
        reference,
        userId: session.user.id,
        serviceId: service.id,
        slotId: slot.id,
        priceInr: service.priceInr,
        status: BookingStatus.PENDING_PAYMENT,
        expiresAt,
      },
      include: {
        service: {
          select: { id: true, name: true, category: true, durationMinutes: true },
        },
        slot: {
          select: { id: true, dateKey: true, label: true, startAt: true },
        },
        user: {
          select: { id: true, name: true, email: true, phone: true },
        },
      },
    });

    return NextResponse.json({ booking }, { status: 201 });
  } catch (error) {
    console.error("POST /api/bookings failed:", error);
    return NextResponse.json(
      { error: "Failed to create booking." },
      { status: 500 }
    );
  }
}
