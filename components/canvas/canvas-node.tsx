"use client";

import type { NodeProps } from "@xyflow/react";

import { NodeShapeVisual } from "@/components/canvas/node-shape-visual";
import {
  DEFAULT_SHAPE_SIZES,
  type CanvasNode,
} from "@/types/canvas";

export function CanvasNodeView({
  data,
  width,
  height,
  selected,
}: NodeProps<CanvasNode>) {
  const defaults = DEFAULT_SHAPE_SIZES[data.shape];
  const nodeWidth = width ?? defaults.width;
  const nodeHeight = height ?? defaults.height;

  return (
    <NodeShapeVisual
      shape={data.shape}
      color={data.color}
      width={nodeWidth}
      height={nodeHeight}
      selected={selected}
      label={data.label || undefined}
    />
  );
}
