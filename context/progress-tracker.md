# Progress Tracker

Update this file whenever the current phase, active feature, or implementation state changes.

## Current Phase

- AI sidebar shell complete

## Current Goal

- Feature `20-ai-sidebar-shell` is complete; the workspace AI sidebar has header, Architect/Spec tabs, chat UI, and a demo spec card.

## Completed

- Next.js boilerplate cleanup (minimal page, Tailwind-only globals, public SVGs removed)
- Feature: `01-design-system`
  - Installed and configured shadcn/ui (`components.json`, base-nova style)
  - Added UI primitives: Button, Card, Dialog, Input, Tabs, Textarea, ScrollArea
  - Installed `lucide-react`
  - `lib/utils.ts` exports reusable `cn()` helper
  - Dark theme tokens from `ui-context.md` wired in `globals.css` and mapped to shadcn semantic vars
  - Root layout forced to dark mode (`class="dark"`); no light defaults
- Feature: `02-editor`
  - `components/editor/editor-navbar.tsx` — fixed-height top navbar with left/center/right sections; sidebar toggle with `PanelLeftOpen` / `PanelLeftClose`
  - `components/editor/project-sidebar.tsx` — floating overlay sidebar (does not push content); slides from left; Projects header + close; My Projects / Shared tabs with empty placeholders; full-width New Project button
  - `components/editor/editor-shell.tsx` — wires navbar/sidebar open state over a full-viewport canvas placeholder
  - Dialog pattern deferred: existing shadcn Dialog (title / description / footer) already token-themed; no dialogs built in this unit
- Feature: `03-auth`
  - Installed `@clerk/ui`; `ClerkProvider` wraps root layout with Clerk `dark` theme
  - Appearance variables mapped to app CSS tokens in `lib/clerk-appearance.ts` (no hardcoded colors)
  - `proxy.ts` at project root — public routes from `NEXT_PUBLIC_CLERK_SIGN_IN_URL` / `NEXT_PUBLIC_CLERK_SIGN_UP_URL`; all other routes protected by default
  - Sign-in / sign-up pages with minimal two-panel `AuthShell` (form-only on small screens)
  - `/` redirects authenticated users to `/editor`, unauthenticated to `/sign-in`
  - Editor moved to `/editor`; Clerk `UserButton` in navbar right section
- Feature: `04-project-dialogs`
  - `/editor` home empty state: heading, description, `New Project` button (no cards)
  - `hooks/use-project-dialogs.ts` — dialog/form/loading state with mock projects and live slug preview
  - `components/editor/project-dialogs.tsx` — Create / Rename / Delete dialogs
  - Sidebar lists owned vs shared mock projects; rename/delete actions only on owned items
  - Sidebar create + home `New Project` open Create dialog
  - Mobile backdrop scrim closes sidebar on outside tap
  - No API calls or persistence
- Feature: `05-prisma`
  - Multi-file schema: `prisma/schema.prisma` + `prisma/models/project.prisma`
  - `Project` model with `ownerId`, name, optional description, `ProjectStatus` (`DRAFT`/`ARCHIVED`), `canvasJsonPath`, timestamps, indexes on `ownerId` and `createdAt`
  - `ProjectCollaborator` with cascade delete to `Project`, email, `createdAt`, unique `(projectId, email)`, indexes on `email` and `(projectId, createdAt)`
  - `lib/prisma.ts` cached singleton: Accelerate for `prisma+postgres://`, else `@prisma/adapter-pg`
  - Migrations `init_project` and `add_project_collaborator` applied; client generated to `app/generated/prisma`
  - `prisma7.config.ts` schema path set to `prisma/` for multi-file support
- Feature: `06-project-apis`
  - `GET /api/projects` — lists projects owned by the authenticated Clerk user
  - `POST /api/projects` — creates project with Clerk `ownerId`; defaults name to `Untitled Project`; uses schema `cuid()` IDs
  - `PATCH /api/projects/[projectId]` — rename; owner-only (`403` for non-owners)
  - `DELETE /api/projects/[projectId]` — delete; owner-only (`403` for non-owners)
  - `lib/auth.ts` — `requireUserId()` returns `401` when unauthenticated
  - `lib/project-access.ts` — `requireProjectOwner()` for rename/delete ownership checks
  - Backend-only; UI not wired
- Feature: `07-wire-editor-home`
  - `lib/projects.ts` — `getEditorProjects()` loads owned projects and shared projects (collaborator email match) for the signed-in user
  - `/editor` stays a server component and passes both lists into the sidebar; no client fetch on first load
  - `hooks/use-project-actions.ts` — create, rename, and delete dialog state plus API mutations
  - Create slugifies the name, appends a short unique suffix, sends that room ID as the project ID, then navigates to `/editor/[projectId]`
  - Rename calls `PATCH` and refreshes; delete calls `DELETE`, redirects to `/editor` when the open workspace is removed, otherwise refreshes
  - Create dialog shows the room ID preview; rename prefills the current name; delete shows the project name
  - `POST /api/projects` accepts an optional room ID so the project ID and Liveblocks room ID stay aligned
- Feature: `08-editor-workspace-shell`
  - Workspace route renamed to `/editor/[roomId]` (param `roomId`; project ID remains the room ID)
  - Server component access checks: unauthenticated → `/sign-in`; missing/unauthorized → `AccessDenied`
  - `components/editor/access-denied.tsx` — centered lock state with link back to `/editor`
  - `lib/project-access.ts` — `getCurrentIdentity()` (Clerk `userId` + primary email) and `getAccessibleProject()` (owner or collaborator); keeps `requireProjectOwner()` for APIs
  - Workspace layout: navbar shows project name with share + AI sidebar toggles (no real share/AI behavior yet)
  - Left `ProjectSidebar` highlights the current room; center canvas placeholder; right `AiSidebar` placeholder
  - No canvas logic, Liveblocks, AI chat, or sharing behavior
- Feature: `09-share-dialog`
  - Workspace navbar Share opens `components/editor/share-dialog.tsx`
  - `GET/POST/DELETE /api/projects/[projectId]/collaborators` — members can list; invite/remove are owner-only
  - Collaborators stored by email only (no local user table); `lib/clerk-users.ts` enriches name/avatar via Clerk Backend API, falling back to email
  - Owners: invite by email, remove, copy project link with temporary `Copied!` feedback
  - Collaborators: read-only collaborator list (no invite/remove/copy controls)
- Feature: `10-liveblocks-setup`
  - `liveblocks.config.ts` — Presence (`cursor`, `isThinking`) and UserMeta (`id`, `name`, `avatar`, `color`)
  - `lib/liveblocks.ts` — cached `@liveblocks/node` client via `getLiveblocks()` (lazy, requires `LIVEBLOCKS_SECRET_KEY`)
  - `lib/cursor-color.ts` — deterministic user ID → fixed palette color
  - `POST /api/liveblocks-auth` — Clerk auth, `requireProjectMember`, `getOrCreateRoom`, access-token session with name/avatar/color; `403` when forbidden
  - Installed `@liveblocks/node`
- Feature: `11-base-canvas`
  - `types/canvas.ts` — `CanvasNodeData` (label/color/shape), `canvasNode` / `canvasEdge` types, `NODE_COLORS`, `NODE_SHAPES`
  - `components/canvas/canvas-room.tsx` — client wrapper with `LiveblocksProvider` (`/api/liveblocks-auth`), `RoomProvider` (initial presence `cursor: null`), `ClientSideSuspense`, and connection error fallback
  - `components/canvas/flow-canvas.tsx` — React Flow via `useLiveblocksFlow` (suspense, empty nodes/edges), loose connections, `fitView`, `MiniMap`, dot `Background`
  - Workspace page stays a server component; `EditorShell` renders `CanvasRoom` in place of the canvas placeholder
  - Installed `react-error-boundary`
- Feature: `12-shape-panel`
  - `components/canvas/shape-panel.tsx` — floating bottom-center pill toolbar; draggable icons for all 6 shapes
  - Drag payload (`SHAPE_DRAG_MIME`) includes shape name and default size (`DEFAULT_SHAPE_SIZES`)
  - `flow-canvas.tsx` — canvas wrapper `dragover`/`drop`; screen→flow position; creates `canvasNode` via `onNodesChange` add
  - New nodes: empty label, `DEFAULT_NODE_COLOR`, dragged shape, ID `{shape}-{timestamp}-{counter}`
  - `components/canvas/canvas-node.tsx` — basic bordered rectangle with centered label (all shapes for now)
  - `types/canvas.ts` — `DEFAULT_SHAPE_SIZES`, `ShapeDragPayload`, `getNodeTextColor`
- Feature: `13-node-shape`
  - `components/canvas/node-shape-visual.tsx` — shared shape renderer for nodes and drag preview
  - CSS shapes: rectangle (`rounded-xl`), pill/circle (`rounded-full`); subtle border at rest, brighter when selected
  - SVG shapes: diamond, hexagon, cylinder; `preserveAspectRatio="none"` + `vectorEffect="non-scaling-stroke"` so fill scales with node size
  - `canvas-node.tsx` — uses `NodeShapeVisual` with shape/color/selected from collaborative node data
  - `shape-panel.tsx` — cursor-attached ghost preview at default drop size; native drag image cleared; preview cleared on drop/cancel
  - `canvas-node.tsx` — double-click to add/edit label; commits via `updateNodeData` (Liveblocks replace sync); Enter saves, Escape cancels
  - Label input double-clicks no longer reset the in-progress draft; node double-click still starts editing
  - Unchanged label blur compares against the label captured at edit start and skips the write
  - Shape drag preview size and centering scale with the current canvas zoom
- Feature: `14-node-editing`
  - `canvas-node.tsx` — selected nodes show subtle `NodeResizer` handles; minimum size `80×48`
  - Resize updates flow through React Flow dimension changes and Liveblocks `onNodesChange`
  - Inline label editing uses a centered textarea overlay; empty labels stay blank
  - Resize handles keep a small visual size with a larger hit area; edge lines use a wider grab target
  - Double-click the center/label area to edit; draft stays local until commit via `updateNodeData`
  - Editing closes on blur (commit) or Escape (cancel); textarea uses `nodrag nopan` so typing does not drag or pan
- Feature: `15-nodes-color-toolbar`
  - Reused the existing `NODE_COLORS` background/text pairs from `types/canvas.ts`
  - `components/canvas/node-color-toolbar.tsx` — floating toolbar above a selected node with one swatch per color pair
  - Active swatch shows a ring in the pair’s text color; hover uses a tight glow based on that text color
  - Toolbar uses `nodrag nopan nowheel` and stops pointer events so swatch clicks do not drag nodes or pan the canvas
  - Swatch selection writes the fill through `updateNodeData`; text color is derived from the matching pair so the node updates immediately in collaborative state
  - Toolbar appears only while the node is selected and sits slightly above the node
- Feature: `16-node-edges`
  - `canvas-node.tsx` — four source handles (top/right/bottom/left); Loose connection mode allows any-to-any links
  - Handle visuals: small white dots with dark border; hidden by default, fade in on node hover / while connecting
  - `components/canvas/canvas-edge.tsx` — custom edge using `getSmoothStepPath` + `BaseEdge` with rounded light stroke, arrowhead, and wider `interactionWidth`
  - Edges dim when idle and brighten on hover/selection (CSS on `.react-flow__edge`)
  - Double-click opens inline label editing via `EdgeLabelRenderer` at the smooth-step midpoint; input grows with text; Enter/blur save, Escape cancel; `nodrag nopan` prevents canvas drag
  - `flow-canvas.tsx` — registers `edgeTypes.canvasEdge`, `defaultEdgeOptions` (type, stroke, arrow marker, empty label data), and smooth-step connection line
  - `types/canvas.ts` — `CanvasEdgeData` with `label` string
- Feature: `17-canvas-ergonomics`
  - `components/canvas/canvas-controls.tsx` — pill-shaped bottom-left control bar above the shape panel, with zoom out / fit view / zoom in, a divider, and undo / redo
  - Zoom actions call the React Flow instance (`zoomIn`, `zoomOut`, `fitView`) with a short 200ms animation
  - Undo and redo use Liveblocks `useUndo` / `useRedo`; buttons disable via `useCanUndo` / `useCanRedo` and stay visually dimmed
  - `hooks/useKeyboardShortcuts.ts` — window shortcuts for `+`/`=` zoom in, `-` zoom out, `Cmd/Ctrl+Z` undo, `Cmd/Ctrl+Shift+Z` and `Cmd/Ctrl+Y` redo
  - Shortcut handling ignores inputs, textareas, and content-editable fields
  - `flow-canvas.tsx` wires the React Flow instance, Liveblocks history, control bar, and keyboard hook
- Feature: `18-starter-template`
  - `components/editor/starter-templates.ts` — `CanvasTemplate`, `CANVAS_TEMPLATES` (microservices, CI/CD pipeline, event-driven system), and helpers that build canvas nodes/edges from the shared schema and `NODE_COLORS`
  - `components/editor/starter-templates-modal.tsx` — dialog with a scrollable card grid, lightweight SVG previews fitted to node bounds, names, descriptions, and Import actions
  - Workspace navbar **Templates** button sits before Share and AI; modal stays closed by default and closes after import
  - Import clones the selected template, clears the current room graph through Liveblocks `onDelete`, then writes the template nodes and edges through `onNodesChange` / `onEdgesChange`

- Feature: `19-presence-avatars-cursor`
  - `liveblocks.config.ts` — Presence is `cursor` and `thinking` (renamed from `isThinking`)
  - `components/canvas/presence-avatars.tsx` — top-right canvas group with up to five display-only collaborator avatars, a `+N` overflow chip, and the Clerk `UserButton`
  - Collaborators exclude the current Clerk user ID; a divider appears only when collaborators are present
  - Avatars use the shadcn `Avatar` primitive with profile photos or initials and a subtle ring
  - `POST /api/liveblocks-auth` sends an empty avatar when the Clerk user has no profile photo
  - `editor-navbar.tsx` — optional `showUserButton`; the workspace hides its navbar `UserButton` because it lives in the canvas group, and the editor home navbar is unchanged
  - `components/canvas/live-cursors.tsx` — colored pointer and name badge for other participants only
  - `flow-canvas.tsx` — React Flow `onMouseMove` broadcasts the cursor in flow coordinates and `onMouseLeave` clears it to `null`

- Feature: `20-ai-sidebar-shell`
  - `components/editor/ai-sidebar.tsx` — right-side overlay with `AI Workspace` header, subtitle, bot icon, and close button; parent still owns open/close
  - Soft pill tabs for **AI Architect** and **Spec**; only the selected tab content is shown and highlighted
  - Architect tab: scrollable chat, empty state with bot icon, help text, and starter prompt pills, right-aligned user bubbles, left-aligned assistant bubble styles, auto-resizing composer (`40–128px`), Submit button, Enter to send, Shift+Enter for a newline
  - Chat bubbles preserve submitted line breaks and wrap long unbroken tokens; Enter during IME composition does not submit
  - Spec tab: `Generate Spec` button and a demo spec card with file icon, title, snippet, and disabled Download
  - Local UI-only chat state; no Liveblocks or backend wiring

## In Progress

- None yet.

## Next Up

- Next feature unit from the feature-spec sequence.

## Open Questions

- None yet.

## Architecture Decisions

- shadcn/ui style: `base-nova` with CSS variables
- Generated `components/ui/*` left unmodified after install; theming via CSS tokens only
- Editor sidebars are floating overlays — opening them must not push page content
- Auth uses Clerk with root `proxy.ts` (not `middleware.ts`); public routes from `NEXT_PUBLIC_CLERK_SIGN_IN_URL` / `NEXT_PUBLIC_CLERK_SIGN_UP_URL`
- Prisma 7 multi-file schema under `prisma/`; client singleton branches Accelerate vs `adapter-pg` by `DATABASE_URL` prefix
- Project rename/delete mutations are owner-only in the API layer (`403` for non-owners)
- Editor project lists are loaded on the server. The project ID is the Liveblocks room ID (`slug` plus a short suffix)
- Workspace route is `/editor/[roomId]`; only an owner or collaborator can open it; missing/unauthorized rooms render `AccessDenied` (not a redirect)
- Workspace access helpers live in `lib/project-access.ts` outside the page component
- Collaborator invite/remove are owner-only at the API layer; listing requires project membership
- Collaborator profile enrichment uses Clerk Backend API by email; missing Clerk users show email only
- Liveblocks auth uses access tokens (`prepareSession`); room access is granted only after DB membership check; rooms are created on demand with private `defaultAccesses`
- Starter templates stay in the static `CANVAS_TEMPLATES` list; import replaces the active room graph rather than persisting template records
- The presence avatar group is mounted in `CanvasRoom` outside the canvas suspense boundary so the relocated `UserButton` stays available while loading or on connection errors
- Collaborator avatars are deduplicated by user ID; live cursors are drawn per connection
- AI sidebar open/close stays in `EditorShell`; the sidebar itself is UI-only until chat and spec generation are wired

## Session Notes

- Spec: `context/feature-specs/20-ai-sidebar-shell.md`
- Verified: `npm run build` passes
- Browser verified: AI sidebar header, pill tabs, empty chat starters, composer resize, Enter submit, right-aligned user message, Spec demo card, and close from the sidebar header
- Follow-up: message bubbles wrap long tokens and keep Shift+Enter line breaks; composing Enter is ignored
- Canvas, navbar, and editor home unchanged; no Liveblocks or backend logic added
