"use client";

import type { ReactNode } from "react";
import type { ReactFlowInstance } from "@xyflow/react";
import {
  Maximize2,
  Redo2,
  Undo2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

import type { CanvasEdge, CanvasNode } from "@/types/canvas";

const VIEWPORT_ANIMATION_MS = 200;

interface CanvasControlsProps {
  reactFlow: ReactFlowInstance<CanvasNode, CanvasEdge>;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

interface ControlButtonProps {
  label: string;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}

function ControlButton({
  label,
  disabled = false,
  onClick,
  children,
}: ControlButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="flex h-9 w-9 items-center justify-center rounded-full text-copy-secondary transition-colors hover:bg-subtle hover:text-copy-primary disabled:pointer-events-none disabled:opacity-40"
    >
      {children}
    </button>
  );
}

export function CanvasControls({
  reactFlow,
  undo,
  redo,
  canUndo,
  canRedo,
}: CanvasControlsProps) {
  return (
    <div className="pointer-events-none absolute bottom-20 left-6 z-10">
      <div
        className="pointer-events-auto flex items-center gap-1 rounded-full border border-surface-border bg-elevated/90 px-2 py-1.5 shadow-lg backdrop-blur-sm"
        role="toolbar"
        aria-label="Canvas controls"
      >
        <ControlButton
          label="Zoom out"
          onClick={() => {
            void reactFlow.zoomOut({ duration: VIEWPORT_ANIMATION_MS });
          }}
        >
          <ZoomOut className="h-5 w-5" />
        </ControlButton>
        <ControlButton
          label="Fit view"
          onClick={() => {
            void reactFlow.fitView({ duration: VIEWPORT_ANIMATION_MS });
          }}
        >
          <Maximize2 className="h-5 w-5" />
        </ControlButton>
        <ControlButton
          label="Zoom in"
          onClick={() => {
            void reactFlow.zoomIn({ duration: VIEWPORT_ANIMATION_MS });
          }}
        >
          <ZoomIn className="h-5 w-5" />
        </ControlButton>

        <div
          className="mx-1 h-5 w-px bg-surface-border"
          role="separator"
          aria-orientation="vertical"
        />

        <ControlButton label="Undo" disabled={!canUndo} onClick={undo}>
          <Undo2 className="h-5 w-5" />
        </ControlButton>
        <ControlButton label="Redo" disabled={!canRedo} onClick={redo}>
          <Redo2 className="h-5 w-5" />
        </ControlButton>
      </div>
    </div>
  );
}
