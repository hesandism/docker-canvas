"use client";

import { Navigation } from "@/components/Navigation";
import { Sidebar } from "@/components/Sidebar";
import { Grid } from "@/components/Grid";
import { useSession } from "next-auth/react";
import { redirect } from "next/navigation";
import { DndContext, DragEndEvent } from "@dnd-kit/core";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const queryClient = useQueryClient();

  // Create container mutation
  const createContainerMutation = useMutation({
    mutationFn: async ({
      image,
      name,
      gridPosition,
    }: {
      image: string;
      name: string;
      gridPosition: string;
    }) => {
      const res = await fetch("/api/container/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image, name, gridPosition }),
      });
      if (!res.ok) throw new Error("Failed to create container");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["containers"] });
    },
  });

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over) return;

    const overData = over.data.current as { x: number; y: number };
    if (!overData) return;

    const { x, y } = overData;
    const position = `${x},${y}`;

    const imageData = active.data.current as {
      image: string;
      name: string;
      type: string;
    };

    if (imageData && imageData.type === "docker-image") {
      const containerName = `${imageData.name.toLowerCase()}-${Date.now()}`;
      
      createContainerMutation.mutate({
        image: imageData.image,
        name: containerName,
        gridPosition: position,
      });
    }
  };

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin h-12 w-12 border-4 border-blue-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!session) {
    redirect("/auth/signin");
  }

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <Navigation />
      <DndContext onDragEnd={handleDragEnd}>
        <div className="flex-1 flex overflow-hidden">
          <Sidebar />
          <Grid 
            onCreateContainer={(image, name, position) => 
              createContainerMutation.mutate({ image, name, gridPosition: position })
            }
            isCreating={createContainerMutation.isPending}
            createError={createContainerMutation.error as Error | null}
          />
        </div>
      </DndContext>
    </div>
  );
}
