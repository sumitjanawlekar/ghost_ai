"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from "react";
import {
  Handle,
  NodeResizer,
  Position,
  useReactFlow,
  type NodeProps,
} from "@xyflow/react";

import { NodeColorToolbar } from "@/components/canvas/node-color-toolbar";
import { NodeShapeVisual } from "@/components/canvas/node-shape-visual";
import {
  createNodeHandles,
  DEFAULT_SHAPE_SIZES,
  getNodeTextColor,
  MIN_NODE_HEIGHT,
  MIN_NODE_WIDTH,
  type CanvasNode,
} from "@/types/canvas";

const NODE_HANDLES = [
  { id: "top", position: Position.Top },
  { id: "right", position: Position.Right },
  { id: "bottom", position: Position.Bottom },
  { id: "left", position: Position.Left },
] as const;

function handlesMatchSize(
  handles: CanvasNode["handles"] | undefined,
  width: number,
  height: number,
): boolean {
  const expected = createNodeHandles(width, height);
  if (!handles || handles.length !== expected.length) {
    return false;
  }

  return expected.every((handle, index) => {
    const current = handles[index];
    return (
      current?.id === handle.id &&
      current.type === handle.type &&
      current.position === handle.position &&
      current.x === handle.x &&
      current.y === handle.y &&
      current.width === handle.width &&
      current.height === handle.height
    );
  });
}

export function CanvasNodeView({
  id,
  data,
  width,
  height,
  selected,
}: NodeProps<CanvasNode>) {
  const { updateNodeData, updateNode, getNode } = useReactFlow<CanvasNode>();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(data.label);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const editingStartLabelRef = useRef(data.label);
  const cancelledRef = useRef(false);

  const defaults = DEFAULT_SHAPE_SIZES[data.shape];
  const nodeWidth = width ?? defaults.width;
  const nodeHeight = height ?? defaults.height;
  const textColor = getNodeTextColor(data.color);
  const isEmpty = data.label.trim().length === 0;

  // Keep explicit handle bounds in sync with node size so edges always start
  // from the clicked handle (DOM measurement alone is unreliable for new nodes).
  useEffect(() => {
    const node = getNode(id);
    if (handlesMatchSize(node?.handles, nodeWidth, nodeHeight)) {
      return;
    }

    updateNode(id, {
      handles: createNodeHandles(nodeWidth, nodeHeight),
    });
  }, [id, nodeWidth, nodeHeight, getNode, updateNode]);

  useEffect(() => {
    if (!editing) {
      setDraft(data.label);
    }
  }, [data.label, editing]);

  useEffect(() => {
    if (!editing) {
      return;
    }

    const textarea = textareaRef.current;
    if (!textarea) {
      return;
    }

    textarea.focus();
    textarea.select();
  }, [editing]);

  function startEditing(event: MouseEvent<HTMLDivElement>) {
    event.stopPropagation();
    if (editing) {
      return;
    }

    const target = event.target as HTMLElement;
    if (target.closest(".react-flow__resize-control")) {
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    if (x < 0.18 || x > 0.82 || y < 0.18 || y > 0.82) {
      return;
    }

    editingStartLabelRef.current = data.label;
    cancelledRef.current = false;
    setDraft(data.label);
    setEditing(true);
  }

  function commitLabel() {
    if (cancelledRef.current) {
      cancelledRef.current = false;
      return;
    }

    const nextLabel = draft.trim();
    setEditing(false);

    if (nextLabel === editingStartLabelRef.current) {
      setDraft(data.label);
      return;
    }

    updateNodeData(id, { label: nextLabel });
  }

  function cancelEdit() {
    cancelledRef.current = true;
    setDraft(data.label);
    setEditing(false);
  }

  function onTextareaKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      cancelEdit();
    }
  }

  function stopCanvasGesture(event: PointerEvent<HTMLTextAreaElement>) {
    event.stopPropagation();
  }

  function applyColor(fill: string) {
    if (fill.toLowerCase() === data.color.toLowerCase()) {
      return;
    }

    updateNodeData(id, { color: fill });
  }

  return (
    <div
      className="relative h-full w-full"
      style={{ width: nodeWidth, height: nodeHeight }}
      onDoubleClick={startEditing}
    >
      <NodeColorToolbar
        selected={Boolean(selected)}
        color={data.color}
        onSelect={applyColor}
      />

      <NodeResizer
        isVisible={Boolean(selected)}
        minWidth={MIN_NODE_WIDTH}
        minHeight={MIN_NODE_HEIGHT}
        handleStyle={{
          width: 20,
          height: 20,
          border: "none",
          backgroundColor: "transparent",
        }}
        lineStyle={{
          borderColor: "var(--border-subtle)",
        }}
      />

      <NodeShapeVisual
        shape={data.shape}
        color={data.color}
        width={nodeWidth}
        height={nodeHeight}
        selected={selected}
        label={editing || isEmpty ? undefined : data.label}
        className="h-full w-full"
        style={{ width: "100%", height: "100%" }}
      />

      {NODE_HANDLES.map((handle) => (
        <Handle
          key={handle.id}
          id={handle.id}
          type="source"
          position={handle.position}
          className="canvas-node-handle"
        />
      ))}

      <div
        className={`absolute left-1/2 top-1/2 z-10 flex h-[72%] w-[72%] -translate-x-1/2 -translate-y-1/2 items-center justify-center ${
          editing ? "nodrag nopan" : "pointer-events-none"
        }`}
      >
        {editing ? (
          <textarea
            ref={textareaRef}
            className="nodrag nopan nowheel max-h-full w-full resize-none overflow-hidden bg-transparent text-center text-sm font-medium leading-5 outline-none"
            style={{ color: textColor }}
            value={draft}
            aria-label="Node label"
            rows={Math.max(1, draft.split("\n").length)}
            onChange={(event) => setDraft(event.target.value)}
            onBlur={commitLabel}
            onKeyDown={onTextareaKeyDown}
            onPointerDown={stopCanvasGesture}
            onMouseDown={(event) => event.stopPropagation()}
            onClick={(event) => event.stopPropagation()}
            onDoubleClick={(event) => event.stopPropagation()}
          />
        ) : null}
      </div>
    </div>
  );
}
