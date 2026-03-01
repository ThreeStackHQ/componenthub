import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  db,
  components,
  componentFiles,
  categories,
  users,
  purchases,
  subscriptions,
  eq,
  and,
} from "@componenthub/db";
import { auth } from "@/lib/auth";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const UpdateComponentSchema = z.object({
  title: z.string().min(3).max(100).optional(),
  description: z.string().min(10).max(500).optional(),
  long_description: z.string().max(10000).optional(),
  price_cents: z.number().int().min(0).optional(),
  framework: z.enum(["react", "nextjs", "vue", "svelte"]).optional(),
  tags: z.array(z.string()).optional(),
  status: z.enum(["draft", "published", "archived"]).optional(),
  preview_url: z.string().url().optional().nullable(),
  preview_image_url: z.string().url().optional().nullable(),
});

// GET /api/components/[id] — get component by slug or id
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
): Promise<NextResponse> {
  try {
    const { id } = params;
    const session = await auth();

    // Look up by UUID or slug
    const isUuid = UUID_REGEX.test(id);
    const whereClause = isUuid ? eq(components.id, id) : eq(components.slug, id);

    const [component] = await db
      .select({
        id: components.id,
        title: components.title,
        slug: components.slug,
        description: components.description,
        longDescription: components.longDescription,
        previewUrl: components.previewUrl,
        previewImageUrl: components.previewImageUrl,
        priceCents: components.priceCents,
        isFree: components.isFree,
        framework: components.framework,
        tags: components.tags,
        status: components.status,
        downloadsCount: components.downloadsCount,
        purchasesCount: components.purchasesCount,
        createdAt: components.createdAt,
        updatedAt: components.updatedAt,
        sellerId: components.sellerId,
        sellerName: users.name,
        sellerEmail: users.email,
        categoryName: categories.name,
        categorySlug: categories.slug,
        isFreeComp: components.isFree,
      })
      .from(components)
      .leftJoin(users, eq(components.sellerId, users.id))
      .leftJoin(categories, eq(components.categoryId, categories.id))
      .where(and(whereClause, eq(components.status, "published")))
      .limit(1);

    if (!component) {
      return NextResponse.json({ error: "Component not found" }, { status: 404 });
    }

    // Check if user can access files
    let canAccessFiles = component.isFreeComp;

    if (!canAccessFiles && session?.user) {
      // Check pro subscription
      const [activeSub] = await db
        .select()
        .from(subscriptions)
        .where(
          and(
            eq(subscriptions.userId, session.user.id),
            eq(subscriptions.status, "active"),
            eq(subscriptions.tier, "pro")
          )
        )
        .limit(1);

      if (activeSub) {
        canAccessFiles = true;
      } else {
        // Check purchase
        const [purchase] = await db
          .select()
          .from(purchases)
          .where(
            and(
              eq(purchases.buyerId, session.user.id),
              eq(purchases.componentId, component.id)
            )
          )
          .limit(1);

        if (purchase) canAccessFiles = true;
      }
    }

    let files: Array<{ id: string; filename: string; content: string; fileType: string }> = [];

    if (canAccessFiles) {
      files = await db
        .select({
          id: componentFiles.id,
          filename: componentFiles.filename,
          content: componentFiles.content,
          fileType: componentFiles.fileType,
        })
        .from(componentFiles)
        .where(eq(componentFiles.componentId, component.id));
    }

    return NextResponse.json({
      data: {
        ...component,
        files: canAccessFiles ? files : undefined,
        filesLocked: !canAccessFiles,
      },
    });
  } catch (err: unknown) {
    console.error("GET /api/components/[id] error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// PATCH /api/components/[id] — update (owner only)
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
): Promise<NextResponse> {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;

    // Verify ownership
    const [component] = await db
      .select({ id: components.id, sellerId: components.sellerId })
      .from(components)
      .where(eq(components.id, id))
      .limit(1);

    if (!component) {
      return NextResponse.json({ error: "Component not found" }, { status: 404 });
    }

    if (
      component.sellerId !== session.user.id &&
      session.user.role !== "admin"
    ) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body: unknown = await request.json();
    const parsed = UpdateComponentSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.flatten() },
        { status: 422 }
      );
    }

    const updates = parsed.data;

    const updateData: Record<string, unknown> = {
      updatedAt: new Date(),
    };

    if (updates.title !== undefined) updateData.title = updates.title;
    if (updates.description !== undefined)
      updateData.description = updates.description;
    if (updates.long_description !== undefined)
      updateData.longDescription = updates.long_description;
    if (updates.price_cents !== undefined) {
      updateData.priceCents = updates.price_cents;
      updateData.isFree = updates.price_cents === 0;
    }
    if (updates.framework !== undefined)
      updateData.framework = updates.framework;
    if (updates.tags !== undefined) updateData.tags = updates.tags;
    if (updates.status !== undefined) updateData.status = updates.status;
    if (updates.preview_url !== undefined)
      updateData.previewUrl = updates.preview_url;
    if (updates.preview_image_url !== undefined)
      updateData.previewImageUrl = updates.preview_image_url;

    const [updated] = await db
      .update(components)
      .set(updateData)
      .where(eq(components.id, id))
      .returning();

    return NextResponse.json({ data: updated });
  } catch (err: unknown) {
    console.error("PATCH /api/components/[id] error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// DELETE /api/components/[id] — soft delete (archive, owner only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
): Promise<NextResponse> {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;

    const [component] = await db
      .select({ id: components.id, sellerId: components.sellerId })
      .from(components)
      .where(eq(components.id, id))
      .limit(1);

    if (!component) {
      return NextResponse.json({ error: "Component not found" }, { status: 404 });
    }

    if (
      component.sellerId !== session.user.id &&
      session.user.role !== "admin"
    ) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await db
      .update(components)
      .set({ status: "archived", updatedAt: new Date() })
      .where(eq(components.id, id));

    return new NextResponse(null, { status: 204 });
  } catch (err: unknown) {
    console.error("DELETE /api/components/[id] error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
