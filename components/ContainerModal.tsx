"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { X, Play, Square, Trash2, FileText } from "lucide-react";

interface ContainerModalProps {
  container: {
    id: string;
    name: string;
    image: string;
    status: string;
    dockerId?: string;
  } | null;
  onClose: () => void;
}

export function ContainerModal({ container, onClose }: ContainerModalProps) {
  const [showLogs, setShowLogs] = useState(false);
  const queryClient = useQueryClient();

  // Fetch logs
  const { data: logsData } = useQuery({
    queryKey: ["container-logs", container?.id],
    queryFn: async () => {
      if (!container?.id) return null;
      const res = await fetch(`/api/container/logs/${container.id}`);
      if (!res.ok) throw new Error("Failed to fetch logs");
      return res.json();
    },
    enabled: showLogs && !!container?.id,
  });

  // Start container
  const startMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/container/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ containerId: container?.id }),
      });
      if (!res.ok) throw new Error("Failed to start container");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["containers"] });
    },
  });

  // Stop container
  const stopMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/container/stop", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ containerId: container?.id }),
      });
      if (!res.ok) throw new Error("Failed to stop container");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["containers"] });
    },
  });

  // Delete container
  const deleteMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(`/api/container/${container?.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete container");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["containers"] });
      onClose();
    },
  });

  if (!container) return null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "running":
        return "text-green-600 bg-green-100";
      case "stopped":
        return "text-gray-600 bg-gray-100";
      case "starting":
      case "creating":
        return "text-yellow-600 bg-yellow-100";
      case "error":
        return "text-red-600 bg-red-100";
      default:
        return "text-blue-600 bg-blue-100";
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {container.name}
            </h2>
            <p className="text-sm text-gray-600 mt-1">{container.image}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {/* Status */}
          <div className="mb-6">
            <label className="text-sm font-medium text-gray-700 mb-2 block">
              Status
            </label>
            <span
              className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
                container.status
              )}`}
            >
              {container.status.toUpperCase()}
            </span>
          </div>

          {/* Actions */}
          <div className="mb-6">
            <label className="text-sm font-medium text-gray-700 mb-3 block">
              Actions
            </label>
            <div className="flex gap-3">
              <button
                onClick={() => startMutation.mutate()}
                disabled={
                  container.status === "running" || startMutation.isPending
                }
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
              >
                <Play className="w-4 h-4" />
                Start
              </button>

              <button
                onClick={() => stopMutation.mutate()}
                disabled={
                  container.status !== "running" || stopMutation.isPending
                }
                className="flex items-center gap-2 px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
              >
                <Square className="w-4 h-4" />
                Stop
              </button>

              <button
                onClick={() => setShowLogs(!showLogs)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <FileText className="w-4 h-4" />
                {showLogs ? "Hide Logs" : "Show Logs"}
              </button>

              <button
                onClick={() => {
                  if (
                    confirm(
                      "Are you sure you want to delete this container?"
                    )
                  ) {
                    deleteMutation.mutate();
                  }
                }}
                disabled={deleteMutation.isPending}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors ml-auto"
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </button>
            </div>
          </div>

          {/* Logs */}
          {showLogs && (
            <div className="mb-4">
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                Container Logs
              </label>
              <div className="bg-gray-900 text-green-400 p-4 rounded-lg font-mono text-xs overflow-x-auto max-h-64 overflow-y-auto">
                {logsData?.logs || "Loading logs..."}
              </div>
            </div>
          )}

          {/* Error Messages */}
          {(startMutation.isError ||
            stopMutation.isError ||
            deleteMutation.isError) && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-700 text-sm">
                {String(
                  startMutation.error ||
                    stopMutation.error ||
                    deleteMutation.error
                )}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
