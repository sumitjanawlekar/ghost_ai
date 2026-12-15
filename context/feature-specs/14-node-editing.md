## Implementation

1. Add resizing.
   - selected nodes should show resize handles
   - prevent nodes from being resized below a minimum size
   - keep resize handles subtle and consistent with the dark canvas UI

2. Add inline label editing.
   - keep the node label centered inside the node
   - double-click the center/label area of a node to edit its label
   - show placeholder text in the same centered position when the label is empty
   - keep editing smooth without causing layout shifts
   - show a textarea directly over the label while editing
   - update the label as users type
   - close editing on blur or `Escape`
   - prevent text editing interactions from dragging or panning the canvas

3. Keep all node mutations connected to the existing Liveblocks collaborative canvas state.

## Scope Limits

- keep shape rendering from the previous unit as is
- keep the shape panel and drag preview as is
- keep dropped-node creation logic as is
- limit this unit strictly to node resizing and inline label editing

## Check When Done

- Selecting a node reveals working resize handles.
- Double-clicking a node opens inline label editing smoothly without shifting layout.
- Resize and label updates sync across the collaborative canvas state.
- `npm run build` succeeds without errors.