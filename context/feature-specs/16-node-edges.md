Add the canvas edges with custom edges that feel easier to follow, easier to click, and support inline labels.

## Implementation

1. Add connection handles to every node.
   - place handles on the top, right, bottom, and left sides
   - users should be able to connect from any handle to any other handle
   - keep the handles subtle: small white dots with a dark border
   - hide them by default and fade them in when hovering the node

2. Add a default style for new edges.
   - use a light stroke with rounded ends
   - add an arrowhead at the end of each edge
   - make new connections use the custom canvas edge renderer

3. Build the custom edge renderer.
   - route paths with clean right-angle bends
   - render edges slightly dimmed when idle
   - brighten edges on hover or when selected
   - increase the invisible hit target area so edges are easy to hover and click without thickening the visible stroke

4. Add inline edge label editing.
   - open label editing on double-click
   - position the label using React Flow's `EdgeLabelRenderer` and the midpoint returned by `getSmoothStepPath` (avoid manual midpoint math)
   - use an input element that dynamically resizes with the label text
   - save label changes on Enter or blur, cancel on Escape, and stop pointer/drag propagation so editing an edge label doesn't drag the canvas
   - keep edge updates connected to the existing Liveblocks collaborative canvas state

## Scope Limits
- don't change node shape rendering or the color toolbar
- don't change drag-and-drop creation from the shape panel
- keep this focused on connection handles, custom edges, and inline edge labels only

## Check When Done
- All 4 connection handles fade in on node hover and allow connecting any handle to any other handle.
- New edges render with right-angle routing, light rounded strokes, arrowheads, and wider invisible hit targets.
- Double-clicking an edge opens a growing inline label input positioned via `EdgeLabelRenderer` + `getSmoothStepPath`.
- Edge creation, selection, and label edits sync across the collaborative canvas state.
- `npm run build` passes without type errors.