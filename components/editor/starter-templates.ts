import { MarkerType } from "@xyflow/react";

import {
  createNodeHandles,
  DEFAULT_EDGE_COLOR,
  DEFAULT_SHAPE_SIZES,
  NODE_COLORS,
  type CanvasEdge,
  type CanvasNode,
  type NodeShape,
} from "@/types/canvas";

export interface CanvasTemplate {
  id: string;
  name: string;
  description: string;
  nodes: CanvasNode[];
  edges: CanvasEdge[];
}

const NEUTRAL = NODE_COLORS[0].fill;
const BLUE = NODE_COLORS[1].fill;
const PURPLE = NODE_COLORS[2].fill;
const ORANGE = NODE_COLORS[3].fill;
const RED = NODE_COLORS[4].fill;
const PINK = NODE_COLORS[5].fill;
const GREEN = NODE_COLORS[6].fill;
const TEAL = NODE_COLORS[7].fill;

interface TemplateNodeInput {
  id: string;
  label: string;
  shape: NodeShape;
  color: string;
  x: number;
  y: number;
  width?: number;
  height?: number;
}

interface TemplateEdgeInput {
  id: string;
  source: string;
  target: string;
  label?: string;
}

function createTemplateNode({
  id,
  label,
  shape,
  color,
  x,
  y,
  width,
  height,
}: TemplateNodeInput): CanvasNode {
  const size = DEFAULT_SHAPE_SIZES[shape];
  const nodeWidth = width ?? size.width;
  const nodeHeight = height ?? size.height;

  return {
    id,
    type: "canvasNode",
    position: { x, y },
    width: nodeWidth,
    height: nodeHeight,
    style: {
      width: nodeWidth,
      height: nodeHeight,
    },
    handles: createNodeHandles(nodeWidth, nodeHeight),
    data: {
      label,
      color,
      shape,
    },
  };
}

function createTemplateEdge({
  id,
  source,
  target,
  label = "",
}: TemplateEdgeInput): CanvasEdge {
  return {
    id,
    type: "canvasEdge",
    source,
    target,
    data: { label },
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
}

export function cloneCanvasTemplate(template: CanvasTemplate): {
  nodes: CanvasNode[];
  edges: CanvasEdge[];
} {
  return structuredClone({
    nodes: template.nodes,
    edges: template.edges,
  });
}

export const CANVAS_TEMPLATES: CanvasTemplate[] = [
  {
    id: "microservices",
    name: "Microservices",
    description:
      "API gateway in front of independently deployed services, each with its own datastore.",
    nodes: [
      createTemplateNode({
        id: "ms-client",
        label: "Client App",
        shape: "pill",
        color: BLUE,
        x: 40,
        y: 40,
      }),
      createTemplateNode({
        id: "ms-gateway",
        label: "API Gateway",
        shape: "hexagon",
        color: TEAL,
        x: 300,
        y: 20,
      }),
      createTemplateNode({
        id: "ms-auth",
        label: "Auth Service",
        shape: "pill",
        color: PURPLE,
        x: 40,
        y: 240,
      }),
      createTemplateNode({
        id: "ms-users",
        label: "User Service",
        shape: "pill",
        color: GREEN,
        x: 260,
        y: 240,
      }),
      createTemplateNode({
        id: "ms-orders",
        label: "Order Service",
        shape: "pill",
        color: ORANGE,
        x: 480,
        y: 240,
      }),
      createTemplateNode({
        id: "ms-payments",
        label: "Payment Service",
        shape: "pill",
        color: PINK,
        x: 700,
        y: 240,
      }),
      createTemplateNode({
        id: "ms-user-db",
        label: "User DB",
        shape: "cylinder",
        color: GREEN,
        x: 280,
        y: 420,
      }),
      createTemplateNode({
        id: "ms-order-db",
        label: "Order DB",
        shape: "cylinder",
        color: ORANGE,
        x: 500,
        y: 420,
      }),
      createTemplateNode({
        id: "ms-payment-db",
        label: "Payment DB",
        shape: "cylinder",
        color: PINK,
        x: 720,
        y: 420,
      }),
      createTemplateNode({
        id: "ms-bus",
        label: "Event Bus",
        shape: "circle",
        color: RED,
        x: 70,
        y: 400,
      }),
    ],
    edges: [
      createTemplateEdge({
        id: "ms-e-client-gateway",
        source: "ms-client",
        target: "ms-gateway",
      }),
      createTemplateEdge({
        id: "ms-e-gateway-auth",
        source: "ms-gateway",
        target: "ms-auth",
      }),
      createTemplateEdge({
        id: "ms-e-gateway-users",
        source: "ms-gateway",
        target: "ms-users",
      }),
      createTemplateEdge({
        id: "ms-e-gateway-orders",
        source: "ms-gateway",
        target: "ms-orders",
      }),
      createTemplateEdge({
        id: "ms-e-gateway-payments",
        source: "ms-gateway",
        target: "ms-payments",
      }),
      createTemplateEdge({
        id: "ms-e-users-db",
        source: "ms-users",
        target: "ms-user-db",
      }),
      createTemplateEdge({
        id: "ms-e-orders-db",
        source: "ms-orders",
        target: "ms-order-db",
      }),
      createTemplateEdge({
        id: "ms-e-payments-db",
        source: "ms-payments",
        target: "ms-payment-db",
      }),
      createTemplateEdge({
        id: "ms-e-orders-bus",
        source: "ms-orders",
        target: "ms-bus",
        label: "order.created",
      }),
      createTemplateEdge({
        id: "ms-e-payments-bus",
        source: "ms-payments",
        target: "ms-bus",
        label: "payment.settled",
      }),
    ],
  },
  {
    id: "cicd-pipeline",
    name: "CI/CD Pipeline",
    description:
      "Commit, test, build, and deploy flow from source control through to production.",
    nodes: [
      createTemplateNode({
        id: "ci-dev",
        label: "Developer",
        shape: "rectangle",
        color: NEUTRAL,
        x: 40,
        y: 180,
      }),
      createTemplateNode({
        id: "ci-repo",
        label: "Git Repo",
        shape: "hexagon",
        color: BLUE,
        x: 280,
        y: 160,
      }),
      createTemplateNode({
        id: "ci-server",
        label: "CI Server",
        shape: "pill",
        color: TEAL,
        x: 500,
        y: 180,
      }),
      createTemplateNode({
        id: "ci-tests",
        label: "Tests Pass?",
        shape: "diamond",
        color: ORANGE,
        x: 740,
        y: 140,
      }),
      createTemplateNode({
        id: "ci-build",
        label: "Build Image",
        shape: "pill",
        color: PURPLE,
        x: 980,
        y: 180,
      }),
      createTemplateNode({
        id: "ci-registry",
        label: "Registry",
        shape: "cylinder",
        color: GREEN,
        x: 1220,
        y: 160,
      }),
      createTemplateNode({
        id: "ci-deploy",
        label: "Deploy",
        shape: "pill",
        color: PINK,
        x: 1440,
        y: 180,
      }),
      createTemplateNode({
        id: "ci-prod",
        label: "Production",
        shape: "hexagon",
        color: RED,
        x: 1680,
        y: 160,
      }),
    ],
    edges: [
      createTemplateEdge({
        id: "ci-e-dev-repo",
        source: "ci-dev",
        target: "ci-repo",
        label: "push",
      }),
      createTemplateEdge({
        id: "ci-e-repo-ci",
        source: "ci-repo",
        target: "ci-server",
        label: "webhook",
      }),
      createTemplateEdge({
        id: "ci-e-ci-tests",
        source: "ci-server",
        target: "ci-tests",
      }),
      createTemplateEdge({
        id: "ci-e-tests-fail",
        source: "ci-tests",
        target: "ci-server",
        label: "fail",
      }),
      createTemplateEdge({
        id: "ci-e-tests-build",
        source: "ci-tests",
        target: "ci-build",
        label: "pass",
      }),
      createTemplateEdge({
        id: "ci-e-build-registry",
        source: "ci-build",
        target: "ci-registry",
      }),
      createTemplateEdge({
        id: "ci-e-registry-deploy",
        source: "ci-registry",
        target: "ci-deploy",
      }),
      createTemplateEdge({
        id: "ci-e-deploy-prod",
        source: "ci-deploy",
        target: "ci-prod",
      }),
    ],
  },
  {
    id: "event-driven",
    name: "Event-Driven System",
    description:
      "Producers publish domain events to a bus; consumers react independently and persist their own state.",
    nodes: [
      createTemplateNode({
        id: "ed-orders",
        label: "Order API",
        shape: "pill",
        color: ORANGE,
        x: 40,
        y: 40,
      }),
      createTemplateNode({
        id: "ed-payments",
        label: "Payment API",
        shape: "pill",
        color: PINK,
        x: 40,
        y: 200,
      }),
      createTemplateNode({
        id: "ed-bus",
        label: "Event Bus",
        shape: "circle",
        color: TEAL,
        x: 320,
        y: 110,
      }),
      createTemplateNode({
        id: "ed-store",
        label: "Event Store",
        shape: "cylinder",
        color: BLUE,
        x: 310,
        y: 320,
      }),
      createTemplateNode({
        id: "ed-inventory",
        label: "Inventory",
        shape: "pill",
        color: GREEN,
        x: 560,
        y: 20,
      }),
      createTemplateNode({
        id: "ed-notify",
        label: "Notifications",
        shape: "pill",
        color: PURPLE,
        x: 560,
        y: 160,
      }),
      createTemplateNode({
        id: "ed-analytics",
        label: "Analytics",
        shape: "pill",
        color: NEUTRAL,
        x: 560,
        y: 300,
      }),
      createTemplateNode({
        id: "ed-inventory-db",
        label: "Inventory DB",
        shape: "cylinder",
        color: GREEN,
        x: 800,
        y: 10,
      }),
      createTemplateNode({
        id: "ed-warehouse",
        label: "Data Warehouse",
        shape: "hexagon",
        color: BLUE,
        x: 800,
        y: 290,
      }),
    ],
    edges: [
      createTemplateEdge({
        id: "ed-e-orders-bus",
        source: "ed-orders",
        target: "ed-bus",
        label: "order.placed",
      }),
      createTemplateEdge({
        id: "ed-e-payments-bus",
        source: "ed-payments",
        target: "ed-bus",
        label: "payment.captured",
      }),
      createTemplateEdge({
        id: "ed-e-bus-store",
        source: "ed-bus",
        target: "ed-store",
      }),
      createTemplateEdge({
        id: "ed-e-bus-inventory",
        source: "ed-bus",
        target: "ed-inventory",
      }),
      createTemplateEdge({
        id: "ed-e-bus-notify",
        source: "ed-bus",
        target: "ed-notify",
      }),
      createTemplateEdge({
        id: "ed-e-bus-analytics",
        source: "ed-bus",
        target: "ed-analytics",
      }),
      createTemplateEdge({
        id: "ed-e-inventory-db",
        source: "ed-inventory",
        target: "ed-inventory-db",
      }),
      createTemplateEdge({
        id: "ed-e-analytics-warehouse",
        source: "ed-analytics",
        target: "ed-warehouse",
      }),
    ],
  },
];
