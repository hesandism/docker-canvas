"use client";

import { useDroppable } from "@dnd-kit/core";

interface GridCellProps {
  x: number;
  y: number;
  container?: {
    id: string;
    name: string;
    image: string;
    status: string;
  } | null;
  onCellClick: (x: number, y: number, container: any) => void;
}

export function GridCell({ x, y, container, onCellClick }: GridCellProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: `cell-${x}-${y}`,
    data: { x, y },
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "running":
        return "bg-green-500";
      case "stopped":
        return "bg-gray-500";
      case "starting":
      case "creating":
        return "bg-yellow-500";
      case "error":
        return "bg-red-500";
      default:
        return "bg-blue-500";
    }
  };

  const getImageIcon = (image: string) => {
    if (image.includes("mysql")) return "🗄️";
    if (image.includes("postgres")) return "🐘";
    if (image.includes("redis")) return "⚡";
    if (image.includes("mongo")) return "🍃";
    if (image.includes("nginx")) return "🌐";
    return "📦";
  };

  return (
    <div
      ref={setNodeRef}
      onClick={() => onCellClick(x, y, container)}
      className={`
        w-12 h-12 border border-gray-300 transition-all cursor-pointer
        ${isOver ? "bg-blue-100 border-blue-500" : "bg-white hover:bg-gray-50"}
        ${container ? "border-2" : ""}
      `}
    >
      {container ? (
        <div className="w-full h-full flex flex-col items-center justify-center relative">
          <div className="text-xl">{getImageIcon(container.image)}</div>
          <div
            className={`absolute bottom-0 right-0 w-2 h-2 rounded-full ${getStatusColor(
              container.status
            )}`}
            title={container.status}
          />
        </div>
      ) : null}
    </div>
  );
}
