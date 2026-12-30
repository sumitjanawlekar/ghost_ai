import { currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { getCursorColor } from "@/lib/cursor-color";
import { getLiveblocks } from "@/lib/liveblocks";
import {
  getCurrentIdentity,
  requireProjectMember,
} from "@/lib/project-access";

interface AuthBody {
  room?: unknown;
}

function parseRoomId(body: AuthBody | null): string | null {
  if (body === null || typeof body.room !== "string") {
    return null;
  }

  const roomId = body.room.trim();
  return roomId.length > 0 ? roomId : null;
}

function resolveDisplayName(
  user: NonNullable<Awaited<ReturnType<typeof currentUser>>>,
  email: string | null,
) {
  const fullName = user.fullName?.trim();
  if (fullName) {
    return fullName;
  }

  const firstName = user.firstName?.trim();
  if (firstName) {
    return firstName;
  }

  if (email) {
    return email;
  }

  return "Anonymous";
}

export async function POST(request: Request) {
  const identity = await getCurrentIdentity();
  if (!identity) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: AuthBody | null = null;
  try {
    body = (await request.json()) as AuthBody;
  } catch {
    body = null;
  }

  const roomId = parseRoomId(body);
  if (!roomId) {
    return NextResponse.json({ error: "Invalid room" }, { status: 400 });
  }

  const access = await requireProjectMember(
    roomId,
    identity.userId,
    identity.email,
  );

  if ("error" in access) {
    if (access.error === "not_found") {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const user = await currentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const liveblocks = getLiveblocks();

  await liveblocks.getOrCreateRoom(roomId, {
    defaultAccesses: [],
    metadata: {
      projectId: roomId,
      name: access.project.name,
    },
  });

  const session = liveblocks.prepareSession(identity.userId, {
    userInfo: {
      name: resolveDisplayName(user, identity.email),
      avatar: user.hasImage ? user.imageUrl : "",
      color: getCursorColor(identity.userId),
    },
  });

  session.allow(roomId, session.FULL_ACCESS);

  const { status, body: tokenBody } = await session.authorize();
  return new Response(tokenBody, {
    status,
    headers: { "Content-Type": "application/json" },
  });
}
