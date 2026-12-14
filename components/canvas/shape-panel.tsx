"use client";

import { useEffect, useState, type DragEvent } from "react";
import { useViewport } from "@xyflow/react";
import {
  Circle,
  Cylinder,
  Diamond,
  Hexagon,
  Pill,
  RectangleHorizontal,
  type LucideIcon,
} from "lucide-react";

import { NodeShapeVisual } from "@/components/canvas/node-shape-visual";
import {
  DEFAULT_NODE_COLOR,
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

interface ShapeDragPreview {
  shape: NodeShape;
  width: number;
  height: number;
  x: number;
  y: number;
}

function clearNativeDragImage(event: DragEvent<HTMLButtonElement>) {
  const ghost = document.createElement("div");
  ghost.style.position = "absolute";
  ghost.style.top = "-9999px";
  ghost.style.width = "1px";
  ghost.style.height = "1px";
  ghost.style.opacity = "0";
  document.body.appendChild(ghost);
  event.dataTransfer.setDragImage(ghost, 0, 0);
  requestAnimationFrame(() => {
    ghost.remove();
  });
}

export function ShapePanel() {
  const { zoom } = useViewport();
  const [preview, setPreview] = useState<ShapeDragPreview | null>(null);
  const isDragging = preview !== null;
  const previewWidth = preview ? preview.width * zoom : 0;
  const previewHeight = preview ? preview.height * zoom : 0;

  useEffect(() => {
    if (!isDragging) {
      return;
    }

    function onDragOver(event: globalThis.DragEvent) {
      if (event.clientX === 0 && event.clientY === 0) {
        return;
      }

      setPreview((current) =>
        current
          ? { ...current, x: event.clientX, y: event.clientY }
          : current,
      );
    }

    function clearPreview() {
      setPreview(null);
    }

    window.addEventListener("dragover", onDragOver);
    window.addEventListener("dragend", clearPreview);
    window.addEventListener("drop", clearPreview);

    return () => {
      window.removeEventListener("dragover", onDragOver);
      window.removeEventListener("dragend", clearPreview);
      window.removeEventListener("drop", clearPreview);
    };
  }, [isDragging]);

  function onShapeDragStart(
    event: DragEvent<HTMLButtonElement>,
    shape: NodeShape,
  ) {
    const size = DEFAULT_SHAPE_SIZES[shape];
    const payload: ShapeDragPayload = {
      shape,
      width: size.width,
      height: size.height,
    };

    event.dataTransfer.setData(SHAPE_DRAG_MIME, JSON.stringify(payload));
    event.dataTransfer.effectAllowed = "move";
    clearNativeDragImage(event);

    setPreview({
      shape,
      width: size.width,
      height: size.height,
      x: event.clientX,
      y: event.clientY,
    });
  }

  return (
    <>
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

      {preview ? (
        <div
          className="pointer-events-none fixed z-50 opacity-60"
          style={{
            left: preview.x - previewWidth / 2,
            top: preview.y - previewHeight / 2,
          }}
          aria-hidden
        >
          <NodeShapeVisual
            shape={preview.shape}
            color={DEFAULT_NODE_COLOR.fill}
            width={previewWidth}
            height={previewHeight}
          />
        </div>
      ) : null}
    </>
  );
}
