"use client";

import { useState } from "react";
import { GridCell } from "./GridCell";
import { ContainerModal } from "./ContainerModal";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export interface Container {
  id: string;
  name: string;
  image: string;
  status: string;
  gridPosition: string;
  dockerId?: string;
}

const GRID_SIZE = 20;

interface GridProps {
  onCreateContainer: (image: string, name: string, gridPosition: string) => void;
  isCreating: boolean;
  createError: Error | null;
}

export function Grid({ onCreateContainer, isCreating, createError }: GridProps) {
  const [selectedCell, setSelectedCell] = useState<{
    x: number;
    y: number;
    container: Container | null;
  } | null>(null);

  // Fetch all containers
  const { data: containers = [] } = useQuery<Container[]>({
    queryKey: ["containers"],
    queryFn: async () => {
      const res = await fetch("/api/container/list");
      if (!res.ok) throw new Error("Failed to fetch containers");
      return res.json();
    },
    refetchOnWindowFocus: true,
    // Removed continuous polling - will refetch on window focus and manual invalidation
  });

  // Build a grid map for quick lookup
  const gridMap = new Map<string, Container>();
  containers.forEach((container) => {
    gridMap.set(container.gridPosition, container);
  });

  const handleCellClick = (x: number, y: number, container: Container | null) => {
    if (container) {
      setSelectedCell({ x, y, container });
    }
  };

  return (
    <>
      <div className="flex-1 p-8 overflow-auto bg-gray-100">
        <div className="mb-4">
          <h2 className="text-2xl font-bold text-gray-900">
            Container Canvas
          </h2>
          <p className="text-sm text-gray-600">
            {containers.length} container(s) deployed
          </p>
        </div>

        <div className="inline-block bg-white p-4 rounded-lg shadow-lg">
          <div className="grid gap-0" style={{ 
            gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)` 
          }}>
            {Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, i) => {
              const x = i % GRID_SIZE;
              const y = Math.floor(i / GRID_SIZE);
              const position = `${x},${y}`;
              const container = gridMap.get(position);

              return (
                <GridCell
                  key={`${x}-${y}`}
                  x={x}
                  y={y}
                  container={container}
                  onCellClick={handleCellClick}
                />
              );
            })}
          </div>
        </div>

        {isCreating && (
          <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <div className="flex items-center gap-3">
              <div className="animate-spin h-5 w-5 border-2 border-blue-500 border-t-transparent rounded-full" />
              <span className="text-blue-700 font-medium">
                Creating container...
              </span>
            </div>
          </div>
        )}

        {createError && (
          <div className="mt-4 p-4 bg-red-50 rounded-lg border border-red-200">
            <span className="text-red-700 font-medium">
              Error: {String(createError)}
            </span>
          </div>
        )}
      </div>

      {selectedCell && (
        <ContainerModal
          container={selectedCell.container}
          onClose={() => setSelectedCell(null)}
        />
      )}
    </>
  );
}
