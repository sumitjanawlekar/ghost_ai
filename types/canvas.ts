import { Position, type Edge, type Node, type NodeHandle } from "@xyflow/react";

export const NODE_COLORS = [
  { fill: "#1F1F1F", text: "#EDEDED" },
  { fill: "#10233D", text: "#52A8FF" },
  { fill: "#2E1938", text: "#BF7AF0" },
  { fill: "#331B00", text: "#FF990A" },
  { fill: "#3C1618", text: "#FF6166" },
  { fill: "#3A1726", text: "#F75F8F" },
  { fill: "#0F2E18", text: "#62C073" },
  { fill: "#062822", text: "#0AC7B4" },
] as const;

export const DEFAULT_NODE_COLOR = NODE_COLORS[0];

export const NODE_SHAPES = [
  "rectangle",
  "diamond",
  "circle",
  "pill",
  "cylinder",
  "hexagon",
] as const;

export type NodeShape = (typeof NODE_SHAPES)[number];

export const DEFAULT_NODE_SHAPE: NodeShape = "rectangle";

export const DEFAULT_EDGE_COLOR = "#f8fafc";

/** Minimum node size enforced by resize handles. */
export const MIN_NODE_WIDTH = 80;
export const MIN_NODE_HEIGHT = 48;

/** Default pixel sizes used when dragging shapes onto the canvas. */
export const DEFAULT_SHAPE_SIZES: Record<
  NodeShape,
  { width: number; height: number }
> = {
  rectangle: { width: 180, height: 100 },
  diamond: { width: 160, height: 160 },
  circle: { width: 120, height: 120 },
  pill: { width: 180, height: 80 },
  cylinder: { width: 140, height: 120 },
  hexagon: { width: 140, height: 140 },
};

export const SHAPE_DRAG_MIME = "application/ghost-ai-shape";

export interface ShapeDragPayload {
  shape: NodeShape;
  width: number;
  height: number;
}

export interface CanvasNodeData extends Record<string, unknown> {
  label: string;
  color: string;
  shape: NodeShape;
}

export type CanvasNode = Node<CanvasNodeData, "canvasNode">;

export interface CanvasEdgeData extends Record<string, unknown> {
  label: string;
}

export type CanvasEdge = Edge<CanvasEdgeData, "canvasEdge">;

export function getNodeTextColor(fill: string): string {
  const match = NODE_COLORS.find((color) => color.fill === fill);
  return match?.text ?? DEFAULT_NODE_COLOR.text;
}

/** Hit target size for connection handles (matches CSS in globals.css). */
export const NODE_HANDLE_SIZE = 20;

/**
 * Explicit handle bounds so edge routing does not depend on DOM measurement.
 * New nodes otherwise start edges from the wrong corner until resized.
 */
export function createNodeHandles(
  width: number,
  height: number,
): NodeHandle[] {
  const size = NODE_HANDLE_SIZE;
  const half = size / 2;

  return [
    {
      id: "top",
      type: "source",
      position: Position.Top,
      x: width / 2 - half,
      y: -half,
      width: size,
      height: size,
    },
    {
      id: "right",
      type: "source",
      position: Position.Right,
      x: width - half,
      y: height / 2 - half,
      width: size,
      height: size,
    },
    {
      id: "bottom",
      type: "source",
      position: Position.Bottom,
      x: width / 2 - half,
      y: height - half,
      width: size,
      height: size,
    },
    {
      id: "left",
      type: "source",
      position: Position.Left,
      x: -half,
      y: height / 2 - half,
      width: size,
      height: size,
    },
  ];
}
