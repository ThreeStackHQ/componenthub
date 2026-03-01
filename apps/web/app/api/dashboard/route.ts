import { NextRequest, NextResponse } from "next/server";
import { db, components, categories, eq, desc } from "@componenthub/db";
import { auth } from "@/lib/auth";

// GET /api/dashboard/components — list seller's own components (all statuses)
export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rows = await db
      .select({
        id: components.id,
        title: components.title,
        slug: components.slug,
        description: components.description,
        priceCents: components.priceCents,
        isFree: components.isFree,
        framework: components.framework,
        status: components.status,
        tags: components.tags,
        previewImageUrl: components.previewImageUrl,
        downloadsCount: components.downloadsCount,
        purchasesCount: components.purchasesCount,
        createdAt: components.createdAt,
        updatedAt: components.updatedAt,
        categoryName: categories.name,
        categorySlug: categories.slug,
      })
      .from(components)
      .leftJoin(categories, eq(components.categoryId, categories.id))
      .where(eq(components.sellerId, session.user.id))
      .orderBy(desc(components.createdAt));

    return NextResponse.json({ data: rows });
  } catch (err: unknown) {
    console.error("GET /api/dashboard error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
