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
  BaseEdge,
  EdgeLabelRenderer,
  getSmoothStepPath,
  useReactFlow,
  type EdgeProps,
} from "@xyflow/react";

import { DEFAULT_EDGE_COLOR, type CanvasEdge } from "@/types/canvas";

const EDGE_STROKE_WIDTH = 1.5;
const EDGE_HIT_WIDTH = 28;

export function CanvasEdgeView({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  markerEnd,
  data,
  style,
}: EdgeProps<CanvasEdge>) {
  const { updateEdgeData } = useReactFlow();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(data?.label ?? "");
  const inputRef = useRef<HTMLInputElement>(null);
  const editingStartLabelRef = useRef(data?.label ?? "");
  const cancelledRef = useRef(false);

  const label = data?.label ?? "";
  const [edgePath, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
  });

  useEffect(() => {
    if (!editing) {
      setDraft(label);
    }
  }, [label, editing]);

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

  function startEditing(event: MouseEvent) {
    event.stopPropagation();
    event.preventDefault();

    if (editing) {
      return;
    }

    editingStartLabelRef.current = label;
    cancelledRef.current = false;
    setDraft(label);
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
      setDraft(label);
      return;
    }

    updateEdgeData(id, { label: nextLabel });
  }

  function cancelEdit() {
    cancelledRef.current = true;
    setDraft(label);
    setEditing(false);
  }

  function onInputKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      event.stopPropagation();
      commitLabel();
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      cancelEdit();
    }
  }

  function stopCanvasGesture(event: PointerEvent | MouseEvent) {
    event.stopPropagation();
  }

  const showLabel = editing || label.length > 0;

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        markerEnd={markerEnd}
        // BaseEdge puts event handlers on the visible stroke only; clicks hit the
        // wider interaction path. We render that path ourselves so double-click works.
        interactionWidth={0}
        style={{
          ...style,
          stroke: DEFAULT_EDGE_COLOR,
          strokeWidth: EDGE_STROKE_WIDTH,
          strokeLinecap: "round",
          strokeLinejoin: "round",
        }}
      />
      <path
        d={edgePath}
        fill="none"
        strokeOpacity={0}
        strokeWidth={EDGE_HIT_WIDTH}
        className="react-flow__edge-interaction"
        onDoubleClick={startEditing}
      />

      {showLabel ? (
        <EdgeLabelRenderer>
          <div
            className="nodrag nopan nowheel pointer-events-auto absolute"
            style={{
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
            }}
            onPointerDown={stopCanvasGesture}
            onMouseDown={stopCanvasGesture}
            onClick={stopCanvasGesture}
            onDoubleClick={startEditing}
          >
            {editing ? (
              <div className="inline-grid max-w-48 bg-base px-1">
                <span
                  className="invisible col-start-1 row-start-1 whitespace-pre text-center text-sm font-medium leading-5"
                  aria-hidden
                >
                  {draft || " "}
                </span>
                <input
                  ref={inputRef}
                  size={1}
                  className="nodrag nopan nowheel col-start-1 row-start-1 w-full min-w-[1ch] bg-transparent text-center text-sm font-medium leading-5 text-copy-primary outline-none"
                  value={draft}
                  aria-label="Edge label"
                  onChange={(event) => setDraft(event.target.value)}
                  onBlur={commitLabel}
                  // onKeyDown={onInputKeyDown}
                  // onPointerDown={stopCanvasGesture}
                  // onMouseDown={stopCanvasGesture}
                  // onClick={stopCanvasGesture}
                  // onDoubleClick={stopCanvasGesture}
                />
              </div>
            ) : (
              <span className="max-w-48 truncate bg-base px-1 text-center text-sm font-medium leading-5 text-copy-primary">
                {label}
              </span>
            )}
          </div>
        </EdgeLabelRenderer>
      ) : null}
    </>
  );
}
