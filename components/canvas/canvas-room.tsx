"use client";

import { useState } from "react";
import {
  ClientSideSuspense,
  LiveblocksProvider,
  RoomProvider,
  useErrorListener,
} from "@liveblocks/react/suspense";
import { ErrorBoundary } from "react-error-boundary";

import { FlowCanvas } from "@/components/canvas/flow-canvas";
import { PresenceAvatars } from "@/components/canvas/presence-avatars";

interface CanvasRoomProps {
  roomId: string;
  templatesOpen?: boolean;
  onTemplatesOpenChange?: (open: boolean) => void;
}

function CanvasLoading() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-base">
      <p className="text-sm text-copy-muted">Loading canvas…</p>
    </div>
  );
}

function CanvasError() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-base px-4">
      <div className="flex max-w-sm flex-col items-center gap-2 text-center">
        <p className="text-sm font-medium text-copy-primary">
          Couldn’t connect to the canvas
        </p>
        <p className="text-sm text-copy-muted">
          Check your connection and refresh the page to try again.
        </p>
      </div>
    </div>
  );
}

function CanvasRoomContent({
  templatesOpen = false,
  onTemplatesOpenChange,
}: {
  templatesOpen?: boolean;
  onTemplatesOpenChange?: (open: boolean) => void;
}) {
  const [hasConnectionError, setHasConnectionError] = useState(false);

  useErrorListener((error) => {
    if (error.context.type === "ROOM_CONNECTION_ERROR") {
      setHasConnectionError(true);
    }
  });

  if (hasConnectionError) {
    return <CanvasError />;
  }

  return (
    <ErrorBoundary fallback={<CanvasError />}>
      <ClientSideSuspense fallback={<CanvasLoading />}>
        <FlowCanvas
          templatesOpen={templatesOpen}
          onTemplatesOpenChange={onTemplatesOpenChange}
        />
      </ClientSideSuspense>
    </ErrorBoundary>
  );
}

export function CanvasRoom({
  roomId,
  templatesOpen,
  onTemplatesOpenChange,
}: CanvasRoomProps) {
  return (
    <LiveblocksProvider authEndpoint="/api/liveblocks-auth">
      <RoomProvider
        id={roomId}
        initialPresence={{ cursor: null, thinking: false }}
      >
        <div className="relative h-full w-full">
          <CanvasRoomContent
            templatesOpen={templatesOpen}
            onTemplatesOpenChange={onTemplatesOpenChange}
          />
          <PresenceAvatars />
        </div>
      </RoomProvider>
    </LiveblocksProvider>
  );
}
