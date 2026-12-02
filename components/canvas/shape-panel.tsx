"use client";

import type { DragEvent } from "react";
import {
  Circle,
  Cylinder,
  Diamond,
  Hexagon,
  Pill,
  RectangleHorizontal,
  type LucideIcon,
} from "lucide-react";

import {
  DEFAULT_SHAPE_SIZES,
  NODE_SHAPES,
  SHAPE_DRAG_MIME,
  type NodeShape,
  type ShapeDragPayload,
} from "@/types/canvas";

const SHAPE_ICONS: Record<NodeShape, LucideIcon> = {
  rectangle: RectangleHorizontal,
  diamond: Diamond,
  circle: Circle,
  pill: Pill,
  cylinder: Cylinder,
  hexagon: Hexagon,
};

function onShapeDragStart(event: DragEvent<HTMLButtonElement>, shape: NodeShape) {
  const size = DEFAULT_SHAPE_SIZES[shape];
  const payload: ShapeDragPayload = {
    shape,
    width: size.width,
    height: size.height,
  };

  event.dataTransfer.setData(SHAPE_DRAG_MIME, JSON.stringify(payload));
  event.dataTransfer.effectAllowed = "move";
}

export function ShapePanel() {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-6 z-10 flex justify-center">
      <div
        className="pointer-events-auto flex items-center gap-1 rounded-full border border-surface-border bg-elevated/90 px-2 py-1.5 shadow-lg backdrop-blur-sm"
        role="toolbar"
        aria-label="Shape tools"
      >
        {NODE_SHAPES.map((shape) => {
          const Icon = SHAPE_ICONS[shape];

          return (
            <button
              key={shape}
              type="button"
              draggable
              onDragStart={(event) => onShapeDragStart(event, shape)}
              aria-label={`Drag ${shape}`}
              title={shape}
              className="flex h-9 w-9 items-center justify-center rounded-full text-copy-secondary transition-colors hover:bg-subtle hover:text-copy-primary"
            >
              <Icon className="h-5 w-5" />
            </button>
          );
        })}
      </div>
    </div>
  );
}
