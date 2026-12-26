Add a small starter template library so users can start a canvas from a pre-built diagram instead of building from scratch.

## Implementation

1. Create `components/editor/starter-templates.ts`.

   Include:
   - a `CanvasTemplate` type
   - a `CANVAS_TEMPLATES` array
   - at least three templates, such as microservices, CI/CD pipeline, and event-driven system

   Each template should include:
   - `id`
   - `name`
   - `description`
   - nodes
   - edges

   Use the shared canvas types and existing node color palette. Add small helper functions if needed to keep the template data readable.

2. Create `components/editor/starter-templates-modal.tsx`.

   The modal should:
   - open as a dialog
   - show template cards in a scrollable grid
   - show the template name and description
   - include an import button for each template
   - call `onImport` with the selected template, then close

3. Add a simple diagram preview to each template card.
   - fit the preview to a fixed-size viewport
   - calculate the preview bounds from the template node positions
   - draw edges as simple lines between node centers
   - draw nodes using their shape and color data
   - keep the preview lightweight, no React Flow instance needed

4. Wire the starter templates modal into the editor.
   - add a **Templates** trigger button in the top-right editor navbar (before the **Share** and **AI** buttons)
   - when a template is imported via `onImport`, add/replace the canvas nodes and edges through the existing Liveblocks collaborative canvas state
   - keep the modal closed by default and close it immediately after import

## Scope Limits

- don't change node shape rendering or the color toolbar
- don't change edge routing or inline edge labels
- don't change drag-and-drop creation from the shape panel
- don't persist custom user-created templates to the database (use the static `CANVAS_TEMPLATES` list only)

## Check When Done

- `components/editor/starter-templates.ts` exports `CanvasTemplate` and `CANVAS_TEMPLATES` with at least three templates.
- `components/editor/starter-templates-modal.tsx` renders a scrollable grid of cards with lightweight SVG previews, names, descriptions, and import buttons.
- Clicking **Import** loads the selected template's nodes and edges into the collaborative canvas and closes the modal.
- `npm run build` passes without type errors.