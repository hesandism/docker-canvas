import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { removeContainer } from "@/lib/docker";

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const containerId = params.id;

    // Get container from database
    const container = await prisma.container.findUnique({
      where: { id: containerId },
    });

    if (!container) {
      return NextResponse.json(
        { error: "Container not found" },
        { status: 404 }
      );
    }

    // Verify ownership
    if (container.userId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Remove Docker container if it exists
    if (container.dockerId) {
      try {
        await removeContainer(container.dockerId);
      } catch (dockerError) {
        console.error("Error removing Docker container:", dockerError);
        // Continue to delete from database even if Docker removal fails
      }
    }

    // Delete from database
    await prisma.container.delete({
      where: { id: containerId },
    });

    return NextResponse.json({ success: true, message: "Container deleted" });
  } catch (error) {
    console.error("Error deleting container:", error);
    return NextResponse.json(
      { error: "Failed to delete container", details: String(error) },
      { status: 500 }
    );
  }
}
