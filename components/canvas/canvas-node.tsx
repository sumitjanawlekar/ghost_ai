"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { useReactFlow, type NodeProps } from "@xyflow/react";

import { NodeShapeVisual } from "@/components/canvas/node-shape-visual";
import {
  DEFAULT_SHAPE_SIZES,
  getNodeTextColor,
  type CanvasNode,
} from "@/types/canvas";

export function CanvasNodeView({
  id,
  data,
  width,
  height,
  selected,
}: NodeProps<CanvasNode>) {
  const { updateNodeData } = useReactFlow();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(data.label);
  const inputRef = useRef<HTMLInputElement>(null);
  const editingStartLabelRef = useRef(data.label);

  const defaults = DEFAULT_SHAPE_SIZES[data.shape];
  const nodeWidth = width ?? defaults.width;
  const nodeHeight = height ?? defaults.height;
  const textColor = getNodeTextColor(data.color);

  useEffect(() => {
    if (!editing) {
      setDraft(data.label);
    }
  }, [data.label, editing]);

  useEffect(() => {
    if (!editing) {
      return;
    }

    const input = inputRef.current;
    if (!input) {
      return;
    }

    input.focus();
    input.select();
  }, [editing]);

  function commitLabel() {
    const nextLabel = draft.trim();
    setEditing(false);

    if (nextLabel === editingStartLabelRef.current) {
      setDraft(data.label);
      return;
    }

    updateNodeData(id, { label: nextLabel });
  }

  function cancelEdit() {
    setDraft(data.label);
    setEditing(false);
  }

  function onDoubleClick(event: MouseEvent<HTMLDivElement>) {
    event.stopPropagation();
    if (editing) {
      return;
    }
    editingStartLabelRef.current = data.label;
    setDraft(data.label);
    setEditing(true);
  }

  function onInputKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      commitLabel();
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      cancelEdit();
    }
  }

  return (
    <div
      className="relative"
      style={{ width: nodeWidth, height: nodeHeight }}
      onDoubleClick={onDoubleClick}
    >
      <NodeShapeVisual
        shape={data.shape}
        color={data.color}
        width={nodeWidth}
        height={nodeHeight}
        selected={selected}
        label={editing ? undefined : data.label || undefined}
      />

      {editing ? (
        <input
          ref={inputRef}
          className="nodrag nopan absolute inset-x-3 top-1/2 z-10 h-8 -translate-y-1/2 rounded-md border border-surface-border bg-elevated/95 px-2 text-center text-sm font-medium outline-none"
          style={{ color: textColor }}
          value={draft}
          aria-label="Node label"
          onChange={(event) => setDraft(event.target.value)}
          onBlur={commitLabel}
          onKeyDown={onInputKeyDown}
          onClick={(event) => event.stopPropagation()}
          onMouseDown={(event) => event.stopPropagation()}
          onDoubleClick={(event) => event.stopPropagation()}
        />
      ) : null}
    </div>
  );
}
