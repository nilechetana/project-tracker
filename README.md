# Project Tracker

A multi-view project management UI built with React, TypeScript, Tailwind CSS, and Zustand.

## Live Demo

[https://lucky-empanada-a064fb.netlify.app](https://lucky-empanada-a064fb.netlify.app)

---

## Setup Instructions

```bash
npm install
npm run dev        # development server at http://localhost:5173
npm run build      # production build
npm run preview    # preview production build
```

Node 18+ required.

---

## State Management — Zustand

Zustand was chosen over React Context + useReducer for three reasons:

1. **No boilerplate** — a single `useStore` hook replaces Provider wrappers, action creators, and dispatch calls. With 500+ tasks and frequent drag/collab updates, the reducer pattern adds noise without benefit.
2. **Selective subscriptions** — components subscribe to only the slice they need (`s => s.tasks`, `s => s.collabUsers`), so a collab tick doesn't re-render the entire Kanban board.
3. **`getState()` escape hatch** — the collab simulation interval reads current state via `useStore.getState()` without needing to be inside a React component, avoiding stale closure bugs that would occur with `useReducer`.

---

## Virtual Scrolling Implementation

The List View renders 500+ tasks without a library by maintaining a single scroll container with a full-height inner spacer:

1. A `ResizeObserver` tracks the container's visible height.
2. On every `onScroll` event, `scrollTop` is stored in state.
3. `startIndex = max(0, floor(scrollTop / ROW_HEIGHT) - BUFFER)` — 5 rows above the viewport.
4. `endIndex = startIndex + ceil(containerHeight / ROW_HEIGHT) + 2 * BUFFER` — 5 rows below.
5. Only `endIndex - startIndex` rows are in the DOM, each `position: absolute` with `top = index * ROW_HEIGHT`.
6. The spacer div has `height = totalRows * ROW_HEIGHT`, keeping the scrollbar accurate.

This means at 500 tasks only ~20–30 `<div>` nodes exist in the DOM at any time. No blank gaps occur because the buffer rows absorb fast scrolls before the next paint.

---

## Drag-and-Drop Implementation

Built entirely with the Pointer Events API (no libraries):

1. `onPointerDown` on a card records the card's `getBoundingClientRect`, pointer offset within the card, and calls `setPointerCapture` so the element keeps receiving events even when the pointer leaves it.
2. `onPointerMove` on the board container updates the ghost card's `x/y` position and hit-tests each column's bounding rect to determine `overColumn`.
3. A **placeholder** `<div>` with `border-dashed` and the same height as the dragged card replaces it in the column, preventing layout shift.
4. A **ghost card** is rendered `position: fixed, z-index: 50, pointer-events: none` following the cursor with `opacity: 0.8` and `box-shadow`.
5. On `onPointerUp`: if over a valid column, `moveTask` updates the store. If dropped outside any column, the ghost animates back to the original card's position using a CSS `transition: left 0.25s, top 0.25s` before being removed.
6. Touch support is automatic — Pointer Events unify mouse and touch.

---

## Lighthouse Score

> Screenshot: `./lighthouse-report.png`

Desktop performance score: **94**

---

## Explanation (150–250 words)

The hardest UI problem was the drag-and-drop snap-back without layout shift. The challenge is that the placeholder must occupy the original card's space while the ghost floats freely, and if the drop is invalid the ghost must animate back to exactly where the placeholder is — not where the pointer is.

The placeholder is solved by replacing the card in the column render with a same-height dashed `<div>` while `drag.taskId` matches. This keeps the column layout stable throughout the drag.

For snap-back, on `pointerup` outside a valid column I query the DOM for the placeholder's `getBoundingClientRect`, then set `drag.snapBack = true` with the target coordinates. The ghost div switches to `transition: left 0.25s ease, top 0.25s ease` and jumps to those coordinates. After 300ms a `setTimeout` clears the drag state entirely. This gives a smooth return without any layout jump because the placeholder is still in place during the animation.

With more time I'd refactor the drag state into a `useReducer` with explicit action types (`DRAG_START`, `DRAG_MOVE`, `DRAG_DROP`, `DRAG_SNAP_BACK`) to make the state machine explicit and easier to test. The current `useState` with a nullable object works but the transitions between states are implicit.
