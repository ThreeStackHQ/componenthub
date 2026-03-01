import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { nanoid } from "nanoid";
import {
  db,
  components,
  categories,
  users,
  eq,
  and,
  ilike,
  desc,
  sql,
} from "@componenthub/db";
import { auth } from "@/lib/auth";
import { slugify } from "@/lib/utils";
import { canCreateComponent } from "@/lib/tier";

const PAGE_SIZE = 20;

const CreateComponentSchema = z.object({
  title: z.string().min(3).max(100),
  description: z.string().min(10).max(500),
  long_description: z.string().max(10000).optional(),
  category_id: z.string().uuid().optional(),
  price_cents: z.number().int().min(0).default(0),
  framework: z.enum(["react", "nextjs", "vue", "svelte"]).default("react"),
  tags: z.array(z.string()).default([]),
  preview_url: z.string().url().optional(),
  preview_image_url: z.string().url().optional(),
});

// GET /api/components — list published components
export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = request.nextUrl;
    const category = searchParams.get("category");
    const framework = searchParams.get("framework");
    const search = searchParams.get("search");
    const free = searchParams.get("free");
    const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));
    const offset = (page - 1) * PAGE_SIZE;

    const conditions = [eq(components.status, "published")];

    if (framework && ["react", "nextjs", "vue", "svelte"].includes(framework)) {
      conditions.push(
        eq(
          components.framework,
          framework as "react" | "nextjs" | "vue" | "svelte"
        )
      );
    }

    if (free === "true") {
      conditions.push(eq(components.isFree, true));
    }

    if (search) {
      conditions.push(ilike(components.title, `%${search}%`));
    }

    const query = db
      .select({
        id: components.id,
        title: components.title,
        slug: components.slug,
        description: components.description,
        previewImageUrl: components.previewImageUrl,
        priceCents: components.priceCents,
        isFree: components.isFree,
        framework: components.framework,
        tags: components.tags,
        downloadsCount: components.downloadsCount,
        purchasesCount: components.purchasesCount,
        createdAt: components.createdAt,
        sellerName: users.name,
        sellerEmail: users.email,
        categoryName: categories.name,
        categorySlug: categories.slug,
      })
      .from(components)
      .leftJoin(users, eq(components.sellerId, users.id))
      .leftJoin(categories, eq(components.categoryId, categories.id));

    // Apply category filter via join
    if (category) {
      conditions.push(eq(categories.slug, category));
    }

    const rows = await query
      .where(and(...conditions))
      .orderBy(desc(components.createdAt))
      .limit(PAGE_SIZE)
      .offset(offset);

    const [countResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(components)
      .leftJoin(categories, eq(components.categoryId, categories.id))
      .where(and(...conditions));

    const total = Number(countResult?.count ?? 0);

    return NextResponse.json({
      data: rows,
      pagination: {
        page,
        pageSize: PAGE_SIZE,
        total,
        totalPages: Math.ceil(total / PAGE_SIZE),
      },
    });
  } catch (err: unknown) {
    console.error("GET /api/components error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/components — create component (seller/admin only)
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const allowed = await canCreateComponent(session.user.id);
    if (!allowed) {
      return NextResponse.json(
        { error: "Forbidden: seller or admin role required" },
        { status: 403 }
      );
    }

    const body: unknown = await request.json();
    const parsed = CreateComponentSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.flatten() },
        { status: 422 }
      );
    }

    const {
      title,
      description,
      long_description,
      category_id,
      price_cents,
      framework,
      tags,
      preview_url,
      preview_image_url,
    } = parsed.data;

    const baseSlug = slugify(title);
    const suffix = nanoid(8);
    const slug = `${baseSlug}-${suffix}`;

    const [component] = await db
      .insert(components)
      .values({
        sellerId: session.user.id,
        categoryId: category_id ?? null,
        title,
        slug,
        description,
        longDescription: long_description ?? null,
        priceCents: price_cents,
        isFree: price_cents === 0,
        tags,
        framework,
        previewUrl: preview_url ?? null,
        previewImageUrl: preview_image_url ?? null,
        status: "draft",
      })
      .returning();

    return NextResponse.json({ data: component }, { status: 201 });
  } catch (err: unknown) {
    console.error("POST /api/components error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
