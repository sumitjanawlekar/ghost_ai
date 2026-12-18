"use client";

import type { MouseEvent, PointerEvent } from "react";
import { NodeToolbar, Position } from "@xyflow/react";

import { cn } from "@/lib/utils";
import { NODE_COLORS } from "@/types/canvas";

const COLOR_LABELS = [
  "Neutral",
  "Blue",
  "Purple",
  "Orange",
  "Red",
  "Pink",
  "Green",
  "Teal",
] as const;

interface NodeColorToolbarProps {
  selected: boolean;
  color: string;
  onSelect: (fill: string) => void;
}

function stopCanvasGesture(event: PointerEvent<HTMLElement> | MouseEvent<HTMLElement>) {
  event.stopPropagation();
}

export function NodeColorToolbar({
  selected,
  color,
  onSelect,
}: NodeColorToolbarProps) {
  return (
    <NodeToolbar
      isVisible={selected}
      position={Position.Top}
      offset={12}
      className="nodrag nopan nowheel"
    >
      <div
        className="nodrag nopan nowheel flex items-center gap-1.5 rounded-xl border border-surface-border bg-elevated px-2 py-1.5 shadow-md"
        role="toolbar"
        aria-label="Node colors"
        onPointerDown={stopCanvasGesture}
        onMouseDown={stopCanvasGesture}
        onClick={stopCanvasGesture}
      >
        {NODE_COLORS.map((pair, index) => {
          const active = pair.fill.toLowerCase() === color.toLowerCase();
          const label = COLOR_LABELS[index] ?? pair.fill;

          return (
            <button
              key={pair.fill}
              type="button"
              title={label}
              aria-label={`${label} node color`}
              aria-pressed={active}
              className={cn(
                "node-color-swatch nodrag nopan relative flex h-5 w-5 items-center justify-center rounded-full border",
                active && "node-color-swatch-active",
              )}
              style={{
                backgroundColor: pair.fill,
                borderColor: pair.text,
                ["--swatch-glow" as string]: pair.text,
              }}
              onPointerDown={stopCanvasGesture}
              onMouseDown={stopCanvasGesture}
              onClick={(event) => {
                event.stopPropagation();
                onSelect(pair.fill);
              }}
            >
              <span
                className="block h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: pair.text }}
                aria-hidden
              />
            </button>
          );
        })}
      </div>
    </NodeToolbar>
  );
}
