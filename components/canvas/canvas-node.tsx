"use client";

import type { NodeProps } from "@xyflow/react";

import { getNodeTextColor, type CanvasNode } from "@/types/canvas";

export function CanvasNodeView({ data, width, height }: NodeProps<CanvasNode>) {
  const textColor = getNodeTextColor(data.color);

  return (
    <div
      className="box-border flex items-center justify-center overflow-hidden rounded-xl border border-surface-border px-3 py-2 text-center text-sm font-medium"
      style={{
        width: width ?? undefined,
        height: height ?? undefined,
        backgroundColor: data.color,
        color: textColor,
      }}
    >
      {data.label || null}
    </div>
  );
}
