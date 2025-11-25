"use client";

import { dockerImages } from "@/lib/constants";
import { useDraggable } from "@dnd-kit/core";

interface DockerImageCardProps {
  image: typeof dockerImages[0];
}

export function DockerImageCard({ image }: DockerImageCardProps) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: image.id,
    data: {
      image: image.image,
      name: image.name,
      type: "docker-image",
    },
  });

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className={`p-4 rounded-lg border-2 border-gray-200 bg-white cursor-grab active:cursor-grabbing transition-all hover:shadow-lg ${
        isDragging ? "opacity-50" : ""
      }`}
    >
      <div className="flex items-center gap-3">
        <div
          className={`w-12 h-12 ${image.color} rounded-lg flex items-center justify-center text-2xl`}
        >
          {image.icon}
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900">{image.name}</h3>
          <p className="text-xs text-gray-500">{image.description}</p>
        </div>
      </div>
    </div>
  );
}
