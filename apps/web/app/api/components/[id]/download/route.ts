import { NextRequest, NextResponse } from "next/server";
import {
  db,
  components,
  componentFiles,
  eq,
  sql,
} from "@componenthub/db";
import { auth } from "@/lib/auth";
import { canDownload } from "@/lib/tier";

// GET /api/components/[id]/download — get component files (verified access)
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
): Promise<NextResponse> {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;

    // Check component exists and is published
    const [component] = await db
      .select({
        id: components.id,
        isFree: components.isFree,
        status: components.status,
      })
      .from(components)
      .where(eq(components.id, id))
      .limit(1);

    if (!component || component.status === "archived") {
      return NextResponse.json({ error: "Component not found" }, { status: 404 });
    }

    const allowed = await canDownload(session.user.id, id);
    if (!allowed) {
      return NextResponse.json(
        { error: "Purchase required to download this component" },
        { status: 403 }
      );
    }

    const files = await db
      .select({
        filename: componentFiles.filename,
        content: componentFiles.content,
        fileType: componentFiles.fileType,
      })
      .from(componentFiles)
      .where(eq(componentFiles.componentId, id));

    // Increment downloads count
    await db
      .update(components)
      .set({ downloadsCount: sql`${components.downloadsCount} + 1` })
      .where(eq(components.id, id));

    return NextResponse.json({ files });
  } catch (err: unknown) {
    console.error("GET /api/components/[id]/download error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
