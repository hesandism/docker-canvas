"use client";

import { dockerImages } from "@/lib/constants";
import { DockerImageCard } from "./DockerImageCard";

export function Sidebar() {
  return (
    <aside className="w-80 bg-gray-50 border-r border-gray-200 p-6 overflow-y-auto">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-2">
          Docker Images
        </h2>
        <p className="text-sm text-gray-600">
          Drag and drop images to the canvas
        </p>
      </div>

      <div className="space-y-3">
        {dockerImages.map((image) => (
          <DockerImageCard key={image.id} image={image} />
        ))}
      </div>

      <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
        <h3 className="font-semibold text-blue-900 mb-2 text-sm">
          💡 Quick Tip
        </h3>
        <p className="text-xs text-blue-700">
          Click on any container in the grid to view logs, start, stop, or
          delete it.
        </p>
      </div>
    </aside>
  );
}
