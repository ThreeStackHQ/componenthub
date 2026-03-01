import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db, components, componentFiles, eq } from "@componenthub/db";
import { auth } from "@/lib/auth";

const AddFilesSchema = z.object({
  files: z
    .array(
      z.object({
        filename: z.string().min(1).max(255),
        content: z.string(),
        file_type: z.enum(["tsx", "ts", "css", "json"]),
      })
    )
    .min(1),
});

// POST /api/components/[id]/files — add files to component
export async function POST(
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
    const parsed = AddFilesSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.flatten() },
        { status: 422 }
      );
    }

    const filesToInsert = parsed.data.files.map((f) => ({
      componentId: id,
      filename: f.filename,
      content: f.content,
      fileType: f.file_type,
    }));

    const inserted = await db
      .insert(componentFiles)
      .values(filesToInsert)
      .returning();

    return NextResponse.json({ data: inserted }, { status: 201 });
  } catch (err: unknown) {
    console.error("POST /api/components/[id]/files error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
