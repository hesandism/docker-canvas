import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { startContainer } from "@/lib/docker";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { containerId } = await req.json();

    if (!containerId) {
      return NextResponse.json(
        { error: "Container ID is required" },
        { status: 400 }
      );
    }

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

    if (!container.dockerId) {
      return NextResponse.json(
        { error: "Container has no Docker ID" },
        { status: 400 }
      );
    }

    // Start Docker container
    await startContainer(container.dockerId);

    // Update status in database
    const updatedContainer = await prisma.container.update({
      where: { id: containerId },
      data: { status: "running" },
    });

    return NextResponse.json(updatedContainer);
  } catch (error) {
    console.error("Error starting container:", error);
    return NextResponse.json(
      { error: "Failed to start container", details: String(error) },
      { status: 500 }
    );
  }
}
