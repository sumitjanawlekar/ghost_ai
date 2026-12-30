"use client";

import { useAuth } from "@clerk/nextjs";
import { shallow, useOther, useOthers } from "@liveblocks/react/suspense";
import { useViewport } from "@xyflow/react";

import { cn } from "@/lib/utils";

function isDarkColor(color: string): boolean {
  const match = /^#?([0-9a-f]{6})$/i.exec(color);
  if (!match) {
    return false;
  }

  const value = Number.parseInt(match[1], 16);
  const red = (value >> 16) & 255;
  const green = (value >> 8) & 255;
  const blue = value & 255;
  return (red * 299 + green * 587 + blue * 114) / 1000 < 128;
}

interface LiveCursorProps {
  connectionId: number;
}

function LiveCursor({ connectionId }: LiveCursorProps) {
  const { cursor, name, color } = useOther(
    connectionId,
    (other) => ({
      cursor: other.presence.cursor,
      name: other.info.name,
      color: other.info.color,
    }),
    shallow,
  );
  const viewport = useViewport();

  if (!cursor) {
    return null;
  }

  const x = cursor.x * viewport.zoom + viewport.x;
  const y = cursor.y * viewport.zoom + viewport.y;

  return (
    <div
      className="absolute top-0 left-0 will-change-transform"
      style={{ transform: `translate(${x}px, ${y}px)` }}
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 18 18"
        className="block drop-shadow"
      >
        <path
          d="M1 1l15 6.2-6.4 2.4L7.2 16z"
          fill={color}
          stroke="var(--bg-base)"
          strokeWidth="1"
          strokeLinejoin="round"
        />
      </svg>
      <span
        className={cn(
          "absolute top-3.5 left-3 max-w-40 truncate rounded-xl px-2 py-0.5 text-xs font-medium whitespace-nowrap",
          isDarkColor(color) ? "text-copy-primary" : "text-background",
        )}
        style={{ backgroundColor: color }}
      >
        {name}
      </span>
    </div>
  );
}

export function LiveCursors() {
  const { userId, isLoaded } = useAuth();
  const connectionIds = useOthers(
    (others) =>
      others
        .filter((other) => other.id !== userId)
        .map((other) => other.connectionId),
    shallow,
  );

  if (!isLoaded) {
    return null;
  }

  return (
    <div
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
      aria-hidden="true"
    >
      {connectionIds.map((connectionId) => (
        <LiveCursor key={connectionId} connectionId={connectionId} />
      ))}
    </div>
  );
}
