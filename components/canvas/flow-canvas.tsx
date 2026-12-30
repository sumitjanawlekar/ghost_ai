"use client";

import type { DragEvent, MouseEvent } from "react";
import {
  useCanRedo,
  useCanUndo,
  useRedo,
  useUndo,
  useUpdateMyPresence,
} from "@liveblocks/react/suspense";
import { useLiveblocksFlow } from "@liveblocks/react-flow";
import {
  Background,
  BackgroundVariant,
  ConnectionLineType,
  ConnectionMode,
  MarkerType,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type DefaultEdgeOptions,
  type EdgeTypes,
  type NodeTypes,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import "@liveblocks/react-ui/styles.css";
import "@liveblocks/react-flow/styles.css";

import { CanvasControls } from "@/components/canvas/canvas-controls";
import { CanvasEdgeView } from "@/components/canvas/canvas-edge";
import { CanvasNodeView } from "@/components/canvas/canvas-node";
import { LiveCursors } from "@/components/canvas/live-cursors";
import { ShapePanel } from "@/components/canvas/shape-panel";
import {
  cloneCanvasTemplate,
  type CanvasTemplate,
} from "@/components/editor/starter-templates";
import { StarterTemplatesModal } from "@/components/editor/starter-templates-modal";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import {
  createNodeHandles,
  DEFAULT_EDGE_COLOR,
  DEFAULT_NODE_COLOR,
  NODE_SHAPES,
  SHAPE_DRAG_MIME,
  type CanvasEdge,
  type CanvasNode,
  type NodeShape,
  type ShapeDragPayload,
} from "@/types/canvas";

const nodeTypes: NodeTypes = {
  canvasNode: CanvasNodeView,
};

const edgeTypes: EdgeTypes = {
  canvasEdge: CanvasEdgeView,
};

const defaultEdgeOptions: DefaultEdgeOptions = {
  type: "canvasEdge",
  data: { label: "" },
  style: {
    stroke: DEFAULT_EDGE_COLOR,
    strokeWidth: 1.5,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  },
  markerEnd: {
    type: MarkerType.ArrowClosed,
    color: DEFAULT_EDGE_COLOR,
    width: 16,
    height: 16,
  },
};

let nodeIdCounter = 0;

function createNodeId(shape: NodeShape): string {
  nodeIdCounter += 1;
  return `${shape}-${Date.now()}-${nodeIdCounter}`;
}

function parseShapeDragPayload(raw: string): ShapeDragPayload | null {
  try {
    const parsed = JSON.parse(raw) as Partial<ShapeDragPayload>;
    if (
      typeof parsed.shape !== "string" ||
      !NODE_SHAPES.includes(parsed.shape as NodeShape) ||
      typeof parsed.width !== "number" ||
      !Number.isFinite(parsed.width) ||
      parsed.width <= 0 ||
      typeof parsed.height !== "number" ||
      !Number.isFinite(parsed.height) ||
      parsed.height <= 0
    ) {
      return null;
    }

    return {
      shape: parsed.shape as NodeShape,
      width: parsed.width,
      height: parsed.height,
    };
  } catch {
    return null;
  }
}

interface FlowCanvasInnerProps {
  templatesOpen?: boolean;
  onTemplatesOpenChange?: (open: boolean) => void;
}

function FlowCanvasInner({
  templatesOpen = false,
  onTemplatesOpenChange,
}: FlowCanvasInnerProps) {
  const { nodes, edges, onNodesChange, onEdgesChange, onConnect, onDelete } =
    useLiveblocksFlow<CanvasNode, CanvasEdge>({
      suspense: true,
      nodes: { initial: [] },
      edges: { initial: [] },
    });

  const reactFlow = useReactFlow<CanvasNode, CanvasEdge>();
  const { screenToFlowPosition } = reactFlow;
  const undo = useUndo();
  const redo = useRedo();
  const canUndo = useCanUndo();
  const canRedo = useCanRedo();
  const updateMyPresence = useUpdateMyPresence();

  useKeyboardShortcuts({ reactFlow, undo, redo });

  function onMouseMove(event: MouseEvent<HTMLDivElement>) {
    const cursor = screenToFlowPosition(
      { x: event.clientX, y: event.clientY },
      { snapToGrid: false },
    );
    updateMyPresence({ cursor: { x: cursor.x, y: cursor.y } });
  }

  function onMouseLeave() {
    updateMyPresence({ cursor: null });
  }

  function onDragOver(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();

    const raw = event.dataTransfer.getData(SHAPE_DRAG_MIME);
    const payload = parseShapeDragPayload(raw);
    if (!payload) {
      return;
    }

    const position = screenToFlowPosition({
      x: event.clientX,
      y: event.clientY,
    });

    const newNode: CanvasNode = {
      id: createNodeId(payload.shape),
      type: "canvasNode",
      position: {
        x: position.x - payload.width / 2,
        y: position.y - payload.height / 2,
      },
      width: payload.width,
      height: payload.height,
      style: {
        width: payload.width,
        height: payload.height,
      },
      handles: createNodeHandles(payload.width, payload.height),
      data: {
        label: "",
        color: DEFAULT_NODE_COLOR.fill,
        shape: payload.shape,
      },
    };

    onNodesChange([{ type: "add", item: newNode }]);
  }

  function handleImportTemplate(template: CanvasTemplate) {
    const snapshot = cloneCanvasTemplate(template);

    if (nodes.length > 0 || edges.length > 0) {
      onDelete({ nodes, edges });
    }

    onNodesChange(
      snapshot.nodes.map((item) => ({ type: "add" as const, item })),
    );
    onEdgesChange(
      snapshot.edges.map((item) => ({ type: "add" as const, item })),
    );
  }

  return (
    <div
      className="relative h-full w-full"
      onDragOver={onDragOver}
      onDrop={onDrop}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onDelete={onDelete}
        onMouseMove={onMouseMove}
        onMouseLeave={onMouseLeave}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        defaultEdgeOptions={defaultEdgeOptions}
        connectionMode={ConnectionMode.Loose}
        connectionLineType={ConnectionLineType.SmoothStep}
        defaultMarkerColor={DEFAULT_EDGE_COLOR}
        fitView
        proOptions={{ hideAttribution: true }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1}
          color="var(--border-default)"
        />
        <MiniMap
          pannable
          zoomable
          bgColor="var(--bg-surface)"
          maskColor="rgba(8, 8, 9, 0.7)"
          nodeColor="var(--bg-subtle)"
        />
      </ReactFlow>
      <LiveCursors />
      <CanvasControls
        reactFlow={reactFlow}
        undo={undo}
        redo={redo}
        canUndo={canUndo}
        canRedo={canRedo}
      />
      <ShapePanel />
      {onTemplatesOpenChange ? (
        <StarterTemplatesModal
          open={templatesOpen}
          onOpenChange={onTemplatesOpenChange}
          onImport={handleImportTemplate}
        />
      ) : null}
    </div>
  );
}

interface FlowCanvasProps {
  templatesOpen?: boolean;
  onTemplatesOpenChange?: (open: boolean) => void;
}

export function FlowCanvas({
  templatesOpen,
  onTemplatesOpenChange,
}: FlowCanvasProps) {
  return (
    <ReactFlowProvider>
      <FlowCanvasInner
        templatesOpen={templatesOpen}
        onTemplatesOpenChange={onTemplatesOpenChange}
      />
    </ReactFlowProvider>
  );
}
