import { NextRequest, NextResponse } from "next/server";
import { ServiceCategory } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "@/lib/session";
import {
  createServiceSchema,
  serviceCategorySchema,
} from "@/lib/validators";

// GET /api/services?category=HAIR
export async function GET(request: NextRequest) {
  try {
    const categoryParam = request.nextUrl.searchParams
      .get("category")
      ?.toUpperCase();

    let categoryFilter: ServiceCategory | undefined;
    if (categoryParam && categoryParam !== "ALL") {
      const parsedCategory = serviceCategorySchema.safeParse(categoryParam);
      if (!parsedCategory.success) {
        return NextResponse.json(
          { error: "Invalid category filter. Use HAIR, SKIN, GROOMING, or NAILS." },
          { status: 400 }
        );
      }
      categoryFilter = parsedCategory.data;
    }

    const services = await prisma.service.findMany({
      where: {
        isActive: true,
        ...(categoryFilter ? { category: categoryFilter } : {}),
      },
      orderBy: { code: "asc" },
    });

    return NextResponse.json({ services }, { status: 200 });
  } catch (error) {
    console.error("GET /api/services failed:", error);
    return NextResponse.json(
      { error: "Failed to load services from database." },
      { status: 500 }
    );
  }
}

// POST /api/services (Admin only)
export async function POST(request: NextRequest) {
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

    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json(
        { error: "Request body must be valid JSON." },
        { status: 400 }
      );
    }

    const parsed = createServiceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid service details.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const existing = await prisma.service.findFirst({
      where: {
        OR: [{ slug: parsed.data.slug }, { code: parsed.data.code }],
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "A service with that slug or code already exists." },
        { status: 409 }
      );
    }

    const service = await prisma.service.create({
      data: parsed.data,
    });

    return NextResponse.json({ service }, { status: 201 });
  } catch (error) {
    console.error("POST /api/services failed:", error);
    return NextResponse.json(
      { error: "Failed to create service." },
      { status: 500 }
    );
  }
}
