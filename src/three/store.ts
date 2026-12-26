// The one bridge between the DOM and the 3D canvas: labels the scene positions,
// and live values the minigames share. No React state, so nothing re-renders per frame.
export const labelEls = new Map<string, HTMLElement>();
export const live = {
  /** Where the driver is steering in the dodge game: -1 (left lane) to 1 (right). */
  steer: 0,
  /** Pixels of the screen covered by the bottom sheet (portrait) or side panel (wide). */
  insetBottom: 0,
  insetLeft: 0,
  insetTop: 0,
  /** How close the beagle is in the stash game, 0 to 1. */
  beagle: 0.5,
  /** Drag rotation for dioramas and the map. */
  spin: 0,
  /** Returns a JPEG of the current scene, for postcards. */
  capture: null as null | (() => string)
};
