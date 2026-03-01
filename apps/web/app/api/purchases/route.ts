import { NextRequest, NextResponse } from "next/server";
import { db, purchases, components, eq, desc } from "@componenthub/db";
import { auth } from "@/lib/auth";

// GET /api/purchases — list user's purchases
export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rows = await db
      .select({
        id: purchases.id,
        amountCents: purchases.amountCents,
        createdAt: purchases.createdAt,
        componentId: components.id,
        componentTitle: components.title,
        componentSlug: components.slug,
        componentDescription: components.description,
        componentPreviewImageUrl: components.previewImageUrl,
        componentFramework: components.framework,
      })
      .from(purchases)
      .leftJoin(components, eq(purchases.componentId, components.id))
      .where(eq(purchases.buyerId, session.user.id))
      .orderBy(desc(purchases.createdAt));

    return NextResponse.json({ data: rows });
  } catch (err: unknown) {
    console.error("GET /api/purchases error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
