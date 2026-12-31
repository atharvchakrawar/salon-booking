import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "@/lib/session";
import { updateBookingSchema } from "@/lib/validators";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const BOOKING_INCLUDE = {
  service: {
    select: { id: true, name: true, category: true, durationMinutes: true },
  },
  slot: {
    select: { id: true, dateKey: true, label: true, startAt: true },
  },
  user: {
    select: { id: true, name: true, email: true, phone: true },
  },
} as const;

// GET /api/bookings/:id (Owner or Admin only)
export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
    }

    const { id } = await context.params;
    const booking = await prisma.booking.findUnique({
      where: { id },
      include: BOOKING_INCLUDE,
    });

    if (!booking) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }

    const isOwner = booking.userId === session.user.id;
    const isAdmin = session.user.role === "ADMIN";
    if (!isOwner && !isAdmin) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    return NextResponse.json({ booking }, { status: 200 });
  } catch (error) {
    console.error("GET /api/bookings/[id] failed:", error);
    return NextResponse.json(
      { error: "Failed to load booking." },
      { status: 500 }
    );
  }
}

// PATCH /api/bookings/:id (Owner can reschedule/cancel; only Admin can confirm)
export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
    }

    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json(
        { error: "Request body must be valid JSON." },
        { status: 400 }
      );
    }

    const parsed = updateBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid update details.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const existing = await prisma.booking.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }

    const isOwner = existing.userId === session.user.id;
    const isAdmin = session.user.role === "ADMIN";
    if (!isOwner && !isAdmin) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    if (parsed.data.status === "CONFIRMED" && !isAdmin) {
      return NextResponse.json(
        { error: "Only an admin can manually confirm a booking." },
        { status: 403 }
      );
    }

    if (parsed.data.slotId && parsed.data.slotId !== existing.slotId) {
      const targetSlot = await prisma.slot.findUnique({
        where: { id: parsed.data.slotId },
        include: { booking: { select: { id: true } } },
      });

      if (!targetSlot) {
        return NextResponse.json(
          { error: "Target time slot was not found." },
          { status: 404 }
        );
      }
      if (targetSlot.isBlocked || targetSlot.booking) {
        return NextResponse.json(
          { error: "Target time slot is already taken." },
          { status: 409 }
        );
      }
    }

    const booking = await prisma.booking.update({
      where: { id },
      data: parsed.data,
      include: BOOKING_INCLUDE,
    });

    return NextResponse.json({ booking }, { status: 200 });
  } catch (error) {
    console.error("PATCH /api/bookings/[id] failed:", error);
    return NextResponse.json(
      { error: "Failed to update booking." },
      { status: 500 }
    );
  }
}

// DELETE /api/bookings/:id (Admin only)
export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
    }
    if (session.user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Admin access required." },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const existing = await prisma.booking.findUnique({ where: { id } });

    if (!existing) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }

    await prisma.booking.delete({ where: { id } });
    return NextResponse.json({ deleted: true }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/bookings/[id] failed:", error);
    return NextResponse.json(
      { error: "Failed to delete booking." },
      { status: 500 }
    );
  }
}
