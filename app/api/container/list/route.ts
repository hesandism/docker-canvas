import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get all containers for the current user
    const containers = await prisma.container.findMany({
      where: {
        userId: session.user.id,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(containers);
  } catch (error) {
    console.error("Error listing containers:", error);
    return NextResponse.json(
      { error: "Failed to list containers", details: String(error) },
      { status: 500 }
    );
  }
}
