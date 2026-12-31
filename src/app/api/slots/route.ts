import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/slots?date=2026-12-30
export async function GET(request: NextRequest) {
  try {
    const dateParam = request.nextUrl.searchParams.get("date");

    if (dateParam && !/^\d{4}-\d{2}-\d{2}$/.test(dateParam)) {
      return NextResponse.json(
        { error: "Invalid date format. Expected YYYY-MM-DD." },
        { status: 400 }
      );
    }

    const slots = await prisma.slot.findMany({
      where: dateParam ? { dateKey: dateParam } : undefined,
      include: {
        booking: {
          select: { id: true, status: true },
        },
      },
      orderBy: [{ startAt: "asc" }, { chairNumber: "asc" }],
    });

    const formatted = slots.map((slot) => {
      const hasActiveBooking =
        slot.booking !== null && slot.booking.status !== "CANCELLED";

      return {
        id: slot.id,
        dateKey: slot.dateKey,
        startAt: slot.startAt,
        endAt: slot.endAt,
        label: slot.label,
        chairNumber: slot.chairNumber,
        isAvailable: !slot.isBlocked && !hasActiveBooking,
      };
    });

    return NextResponse.json({ slots: formatted }, { status: 200 });
  } catch (error) {
    console.error("GET /api/slots failed:", error);
    return NextResponse.json(
      { error: "Failed to load slots from database." },
      { status: 500 }
    );
  }
}
