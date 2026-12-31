import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "@/lib/session";
import { updateServiceSchema } from "@/lib/validators";

interface RouteContext {
  params: Promise<{ id: string }>;
}

// GET /api/services/:id
export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const service = await prisma.service.findUnique({ where: { id } });

    if (!service) {
      return NextResponse.json({ error: "Service not found." }, { status: 404 });
    }

    return NextResponse.json({ service }, { status: 200 });
  } catch (error) {
    console.error("GET /api/services/[id] failed:", error);
    return NextResponse.json(
      { error: "Failed to load service." },
      { status: 500 }
    );
  }
}

// PATCH /api/services/:id (Admin only)
export async function PATCH(request: NextRequest, context: RouteContext) {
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
    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json(
        { error: "Request body must be valid JSON." },
        { status: 400 }
      );
    }

    const parsed = updateServiceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid update fields.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const existing = await prisma.service.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Service not found." }, { status: 404 });
    }

    const service = await prisma.service.update({
      where: { id },
      data: parsed.data,
    });

    return NextResponse.json({ service }, { status: 200 });
  } catch (error) {
    console.error("PATCH /api/services/[id] failed:", error);
    return NextResponse.json(
      { error: "Failed to update service." },
      { status: 500 }
    );
  }
}

// DELETE /api/services/:id (Admin only)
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
    const existing = await prisma.service.findUnique({
      where: { id },
      include: { _count: { select: { bookings: true } } },
    });

    if (!existing) {
      return NextResponse.json({ error: "Service not found." }, { status: 404 });
    }

    // Preserve historical booking records by archiving instead of hard-deleting.
    if (existing._count.bookings > 0) {
      await prisma.service.update({
        where: { id },
        data: { isActive: false },
      });
      return NextResponse.json(
        { deleted: true, archived: true },
        { status: 200 }
      );
    }

    await prisma.service.delete({ where: { id } });
    return NextResponse.json(
      { deleted: true, archived: false },
      { status: 200 }
    );
  } catch (error) {
    console.error("DELETE /api/services/[id] failed:", error);
    return NextResponse.json(
      { error: "Failed to delete service." },
      { status: 500 }
    );
  }
}
