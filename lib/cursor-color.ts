const CURSOR_COLORS = [
  "#00c8d4",
  "#6457f9",
  "#34d399",
  "#fbbf24",
  "#ff4d4f",
  "#f472b6",
  "#60a5fa",
  "#a78bfa",
  "#fb923c",
  "#2dd4bf",
] as const;

function hashUserId(userId: string): number {
  let hash = 0;

  for (let index = 0; index < userId.length; index += 1) {
    hash = (hash * 31 + userId.charCodeAt(index)) >>> 0;
  }

  return hash;
}

export function getCursorColor(userId: string): string {
  const index = hashUserId(userId) % CURSOR_COLORS.length;
  return CURSOR_COLORS[index];
}
