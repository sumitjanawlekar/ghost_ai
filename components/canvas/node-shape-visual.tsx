"use client";

import type { CSSProperties, ReactNode } from "react";

import { cn } from "@/lib/utils";
import { getNodeTextColor, type NodeShape } from "@/types/canvas";

interface NodeShapeVisualProps {
  shape: NodeShape;
  color: string;
  width: number;
  height: number;
  selected?: boolean;
  label?: string;
  className?: string;
  style?: CSSProperties;
}

function borderColor(selected: boolean): string {
  return selected ? "var(--text-muted)" : "var(--border-default)";
}

function LabelOverlay({
  label,
  textColor,
  className,
}: {
  label?: string;
  textColor: string;
  className?: string;
}) {
  if (!label) {
    return null;
  }

  return (
    <span
      className={cn(
        "pointer-events-none absolute inset-0 flex items-center justify-center px-3 text-center text-sm font-medium",
        className,
      )}
      style={{ color: textColor }}
    >
      {label}
    </span>
  );
}

function CssShape({
  shape,
  color,
  textColor,
  selected,
  label,
}: {
  shape: "rectangle" | "pill" | "circle";
  color: string;
  textColor: string;
  selected: boolean;
  label?: string;
}) {
  return (
    <div
      className={cn(
        "box-border flex h-full w-full items-center justify-center overflow-hidden border px-3 py-2 text-center text-sm font-medium",
        shape === "rectangle" && "rounded-xl",
        (shape === "pill" || shape === "circle") && "rounded-full",
      )}
      style={{
        backgroundColor: color,
        color: textColor,
        borderColor: borderColor(selected),
      }}
    >
      {label || null}
    </div>
  );
}

function SvgShapeShell({
  textColor,
  label,
  labelClassName,
  children,
}: {
  textColor: string;
  label?: string;
  labelClassName?: string;
  children: ReactNode;
}) {
  return (
    <div className="relative h-full w-full">
      <svg
        className="absolute inset-0 h-full w-full overflow-visible"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden
      >
        {children}
      </svg>
      <LabelOverlay
        label={label}
        textColor={textColor}
        className={labelClassName}
      />
    </div>
  );
}

function DiamondShape({
  color,
  textColor,
  selected,
  label,
}: {
  color: string;
  textColor: string;
  selected: boolean;
  label?: string;
}) {
  const stroke = borderColor(selected);

  return (
    <SvgShapeShell textColor={textColor} label={label} labelClassName="px-4">
      <polygon
        points="50,3 97,50 50,97 3,50"
        fill={color}
        stroke={stroke}
        strokeWidth={1.5}
        vectorEffect="non-scaling-stroke"
      />
    </SvgShapeShell>
  );
}

function HexagonShape({
  color,
  textColor,
  selected,
  label,
}: {
  color: string;
  textColor: string;
  selected: boolean;
  label?: string;
}) {
  const stroke = borderColor(selected);

  return (
    <SvgShapeShell textColor={textColor} label={label} labelClassName="px-4">
      <polygon
        points="25,4 75,4 96,50 75,96 25,96 4,50"
        fill={color}
        stroke={stroke}
        strokeWidth={1.5}
        vectorEffect="non-scaling-stroke"
      />
    </SvgShapeShell>
  );
}

function CylinderShape({
  color,
  textColor,
  selected,
  label,
}: {
  color: string;
  textColor: string;
  selected: boolean;
  label?: string;
}) {
  const stroke = borderColor(selected);

  return (
    <SvgShapeShell
      textColor={textColor}
      label={label}
      labelClassName="px-3 pt-3"
    >
      <path
        d="M 8 18 L 8 78 C 8 90 28 98 50 98 C 72 98 92 90 92 78 L 92 18"
        fill={color}
        stroke={stroke}
        strokeWidth={1.5}
        vectorEffect="non-scaling-stroke"
      />
      <ellipse
        cx="50"
        cy="18"
        rx="42"
        ry="14"
        fill={color}
        stroke={stroke}
        strokeWidth={1.5}
        vectorEffect="non-scaling-stroke"
      />
    </SvgShapeShell>
  );
}

export function NodeShapeVisual({
  shape,
  color,
  width,
  height,
  selected = false,
  label,
  className,
  style,
}: NodeShapeVisualProps) {
  const textColor = getNodeTextColor(color);

  return (
    <div className={cn("relative", className)} style={{ width, height, ...style }}>
      {shape === "rectangle" || shape === "pill" || shape === "circle" ? (
        <CssShape
          shape={shape}
          color={color}
          textColor={textColor}
          selected={selected}
          label={label}
        />
      ) : shape === "diamond" ? (
        <DiamondShape
          color={color}
          textColor={textColor}
          selected={selected}
          label={label}
        />
      ) : shape === "hexagon" ? (
        <HexagonShape
          color={color}
          textColor={textColor}
          selected={selected}
          label={label}
        />
      ) : (
        <CylinderShape
          color={color}
          textColor={textColor}
          selected={selected}
          label={label}
        />
      )}
    </div>
  );
}
