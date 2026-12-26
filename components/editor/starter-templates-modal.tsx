"use client";

import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  CANVAS_TEMPLATES,
  type CanvasTemplate,
} from "@/components/editor/starter-templates";
import {
  DEFAULT_SHAPE_SIZES,
  type CanvasNode,
  type NodeShape,
} from "@/types/canvas";

const PREVIEW_PADDING = 24;

interface StarterTemplatesModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImport: (template: CanvasTemplate) => void;
}

interface PreviewBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

function getNodeSize(node: CanvasNode): { width: number; height: number } {
  const fallback = DEFAULT_SHAPE_SIZES[node.data.shape];
  return {
    width: node.width ?? fallback.width,
    height: node.height ?? fallback.height,
  };
}

function getTemplateBounds(template: CanvasTemplate): PreviewBounds {
  if (template.nodes.length === 0) {
    return { x: 0, y: 0, width: 1, height: 1 };
  }

  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;

  for (const node of template.nodes) {
    const { width, height } = getNodeSize(node);
    minX = Math.min(minX, node.position.x);
    minY = Math.min(minY, node.position.y);
    maxX = Math.max(maxX, node.position.x + width);
    maxY = Math.max(maxY, node.position.y + height);
  }

  return {
    x: minX - PREVIEW_PADDING,
    y: minY - PREVIEW_PADDING,
    width: Math.max(maxX - minX + PREVIEW_PADDING * 2, 1),
    height: Math.max(maxY - minY + PREVIEW_PADDING * 2, 1),
  };
}

function PreviewNodeShape({
  shape,
  color,
  x,
  y,
  width,
  height,
}: {
  shape: NodeShape;
  color: string;
  x: number;
  y: number;
  width: number;
  height: number;
}) {
  const stroke = "var(--border-subtle)";

  if (shape === "circle") {
    return (
      <ellipse
        cx={x + width / 2}
        cy={y + height / 2}
        rx={width / 2}
        ry={height / 2}
        fill={color}
        stroke={stroke}
        strokeWidth={1.5}
      />
    );
  }

  if (shape === "pill") {
    return (
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={height / 2}
        ry={height / 2}
        fill={color}
        stroke={stroke}
        strokeWidth={1.5}
      />
    );
  }

  if (shape === "diamond") {
    const points = [
      `${x + width / 2},${y}`,
      `${x + width},${y + height / 2}`,
      `${x + width / 2},${y + height}`,
      `${x},${y + height / 2}`,
    ].join(" ");

    return (
      <polygon
        points={points}
        fill={color}
        stroke={stroke}
        strokeWidth={1.5}
      />
    );
  }

  if (shape === "hexagon") {
    const inset = width * 0.22;
    const points = [
      `${x + inset},${y}`,
      `${x + width - inset},${y}`,
      `${x + width},${y + height / 2}`,
      `${x + width - inset},${y + height}`,
      `${x + inset},${y + height}`,
      `${x},${y + height / 2}`,
    ].join(" ");

    return (
      <polygon
        points={points}
        fill={color}
        stroke={stroke}
        strokeWidth={1.5}
      />
    );
  }

  if (shape === "cylinder") {
    const rx = width / 2;
    const ry = Math.min(height * 0.16, 18);
    const top = y + ry;
    const bottom = y + height - ry;

    return (
      <g>
        <path
          d={`M ${x} ${top} L ${x} ${bottom} C ${x} ${bottom + ry} ${x + width} ${bottom + ry} ${x + width} ${bottom} L ${x + width} ${top}`}
          fill={color}
          stroke={stroke}
          strokeWidth={1.5}
        />
        <ellipse
          cx={x + rx}
          cy={top}
          rx={rx}
          ry={ry}
          fill={color}
          stroke={stroke}
          strokeWidth={1.5}
        />
      </g>
    );
  }

  return (
    <rect
      x={x}
      y={y}
      width={width}
      height={height}
      rx={12}
      ry={12}
      fill={color}
      stroke={stroke}
      strokeWidth={1.5}
    />
  );
}

function TemplatePreview({ template }: { template: CanvasTemplate }) {
  const bounds = getTemplateBounds(template);
  const nodesById = new Map(template.nodes.map((node) => [node.id, node]));

  return (
    <div className="h-36 w-full overflow-hidden rounded-xl border border-surface-border bg-base">
      <svg
        viewBox={`${bounds.x} ${bounds.y} ${bounds.width} ${bounds.height}`}
        preserveAspectRatio="xMidYMid meet"
        className="h-full w-full"
        aria-hidden="true"
      >
        {template.edges.map((edge) => {
          const source = nodesById.get(edge.source);
          const target = nodesById.get(edge.target);
          if (!source || !target) {
            return null;
          }

          const sourceSize = getNodeSize(source);
          const targetSize = getNodeSize(target);

          return (
            <line
              key={edge.id}
              x1={source.position.x + sourceSize.width / 2}
              y1={source.position.y + sourceSize.height / 2}
              x2={target.position.x + targetSize.width / 2}
              y2={target.position.y + targetSize.height / 2}
              stroke="var(--text-muted)"
              strokeWidth={2}
            />
          );
        })}
        {template.nodes.map((node) => {
          const { width, height } = getNodeSize(node);
          return (
            <PreviewNodeShape
              key={node.id}
              shape={node.data.shape}
              color={node.data.color}
              x={node.position.x}
              y={node.position.y}
              width={width}
              height={height}
            />
          );
        })}
      </svg>
    </div>
  );
}

export function StarterTemplatesModal({
  open,
  onOpenChange,
  onImport,
}: StarterTemplatesModalProps) {
  function handleImport(template: CanvasTemplate) {
    onImport(template);
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton
        className="rounded-3xl sm:max-w-4xl"
      >
        <DialogHeader>
          <DialogTitle>Starter templates</DialogTitle>
          <DialogDescription>
            Import a prebuilt system design into the collaborative canvas.
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-[min(70vh,36rem)] overflow-y-auto">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CANVAS_TEMPLATES.map((template) => (
              <Card
                key={template.id}
                className="rounded-2xl bg-surface ring-surface-border"
              >
                <CardHeader>
                  <CardTitle className="text-copy-primary">
                    {template.name}
                  </CardTitle>
                  <CardDescription className="text-copy-muted">
                    {template.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <TemplatePreview template={template} />
                </CardContent>
                <CardFooter className="border-surface-border bg-elevated">
                  <Button
                    type="button"
                    className="w-full"
                    onClick={() => handleImport(template)}
                  >
                    <Download className="h-4 w-4" data-icon="inline-start" />
                    Import
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
