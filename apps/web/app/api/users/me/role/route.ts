import { NextRequest, NextResponse } from "next/server";
import { db, users, eq } from "@componenthub/db";
import { auth } from "@/lib/auth";

// PATCH /api/users/me/role — upgrade to seller role
export async function PATCH(request: NextRequest): Promise<NextResponse> {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Only allow upgrading to seller (admins set by DB)
    await db
      .update(users)
      .set({ role: "seller", updatedAt: new Date() })
      .where(eq(users.id, session.user.id));

    return NextResponse.json({
      data: { message: "Role upgraded to seller", role: "seller" },
    });
  } catch (err: unknown) {
    console.error("PATCH /api/users/me/role error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
