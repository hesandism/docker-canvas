import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getContainerLogs } from "@/lib/docker";

export async function GET(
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

    if (!container.dockerId) {
      return NextResponse.json(
        { error: "Container has no Docker ID" },
        { status: 400 }
      );
    }

    // Get logs from Docker
    const logs = await getContainerLogs(container.dockerId, 200);

    return NextResponse.json({ logs });
  } catch (error) {
    console.error("Error fetching container logs:", error);
    return NextResponse.json(
      { error: "Failed to fetch container logs", details: String(error) },
      { status: 500 }
    );
  }
}
