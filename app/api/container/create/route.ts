import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createContainer, startContainer } from "@/lib/docker";
import { z } from "zod";

const createContainerSchema = z.object({
  image: z.string(),
  name: z.string(),
  gridPosition: z.string(),
  ports: z.record(z.any()).optional(),
  environment: z.array(z.string()).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { image, name, gridPosition, ports, environment } =
      createContainerSchema.parse(body);

    // Create container in database first
    const dbContainer = await prisma.container.create({
      data: {
        userId: session.user.id,
        name,
        image,
        gridPosition,
        status: "creating",
        ports: ports || {},
        environment: environment || [],
      },
    });

    try {
      // Create Docker container
      const dockerId = await createContainer({
        image,
        name: `${name}-${dbContainer.id}`,
        environment,
        exposedPorts: ports
          ? Object.keys(ports).reduce((acc, port) => {
              acc[`${port}/tcp`] = {};
              return acc;
            }, {} as Record<string, {}>)
          : undefined,
        hostConfig: {
          PublishAllPorts: true,
        },
      });

      // Start the container
      await startContainer(dockerId);

      // Update database with Docker ID and status
      const updatedContainer = await prisma.container.update({
        where: { id: dbContainer.id },
        data: {
          dockerId,
          status: "running",
        },
      });

      return NextResponse.json(updatedContainer, { status: 201 });
    } catch (dockerError) {
      // Update database with error status
      await prisma.container.update({
        where: { id: dbContainer.id },
        data: {
          status: "error",
        },
      });

      throw dockerError;
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input", details: error.errors },
        { status: 400 }
      );
    }

    console.error("Error creating container:", error);
    return NextResponse.json(
      { error: "Failed to create container", details: String(error) },
      { status: 500 }
    );
  }
}
