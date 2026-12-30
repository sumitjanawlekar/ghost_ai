"use client";

import { UserButton, useAuth } from "@clerk/nextjs";
import { shallow, useOthersMapped } from "@liveblocks/react";

import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "@/components/ui/avatar";

const MAX_VISIBLE_COLLABORATORS = 5;

const userButtonAppearance = {
  elements: {
    rootBox: { display: "flex" },
    userButtonTrigger: {
      boxShadow: "0 0 0 2px var(--border-subtle)",
    },
    userButtonAvatarBox: { width: "2rem", height: "2rem" },
  },
};

function getInitials(name: string): string {
  const parts = name
    .split("@")[0]
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 0) {
    return "?";
  }

  const first = parts[0].charAt(0);
  const last = parts.length > 1 ? parts[parts.length - 1].charAt(0) : "";
  return `${first}${last}`.toUpperCase();
}

interface CollaboratorAvatarProps {
  name: string;
  avatar: string;
  color: string;
  zIndex: number;
}

function CollaboratorAvatar({
  name,
  avatar,
  color,
  zIndex,
}: CollaboratorAvatarProps) {
  return (
    <Avatar role="img" aria-label={name} style={{ zIndex }}>
      {avatar ? <AvatarImage src={avatar} alt="" draggable={false} /> : null}
      <AvatarFallback
        className="bg-subtle text-xs font-medium"
        style={{ color }}
      >
        {getInitials(name)}
      </AvatarFallback>
    </Avatar>
  );
}

export function PresenceAvatars() {
  const { userId, isLoaded } = useAuth();
  const others = useOthersMapped(
    (other) => ({ id: other.id, info: other.info }),
    shallow,
  );

  const seen = new Set<string>();
  const collaborators = isLoaded
    ? others
        .map(([, participant]) => participant)
        .filter((participant) => {
          if (participant.id === userId || seen.has(participant.id)) {
            return false;
          }
          seen.add(participant.id);
          return true;
        })
    : [];

  const visible = collaborators.slice(0, MAX_VISIBLE_COLLABORATORS);
  const overflow = collaborators.length - visible.length;

  return (
    <div
      className="absolute top-4 right-4 z-20 flex items-center gap-3"
      role="group"
      aria-label="Room participants"
    >
      {collaborators.length > 0 ? (
        <>
          <AvatarGroup className="cursor-default -space-x-1.5 *:data-[slot=avatar]:ring-border-subtle">
            {visible.map(({ id, info }, index) => (
              <CollaboratorAvatar
                key={id}
                name={info.name}
                avatar={info.avatar}
                color={info.color}
                zIndex={MAX_VISIBLE_COLLABORATORS - index}
              />
            ))}
            {overflow > 0 ? (
              <AvatarGroupCount
                className="bg-subtle text-xs font-medium text-copy-secondary ring-border-subtle"
                aria-label={`${overflow} more collaborators`}
              >
                +{overflow}
              </AvatarGroupCount>
            ) : null}
          </AvatarGroup>
          <div
            className="h-5 w-px bg-border-subtle"
            role="separator"
            aria-orientation="vertical"
          />
        </>
      ) : null}
      <UserButton appearance={userButtonAppearance} />
    </div>
  );
}
