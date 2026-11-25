/*
 * The one poster surface in the app. The artwork is the card; the radius,
 * elevation and focus ring are shared by the grid, the log stream and the
 * backlog/favorites grids so the loading and loaded states cannot drift.
 */
export const posterCardClassName = [
  "relative block overflow-hidden rounded-control shadow-xs",
  "transition-shadow hover:shadow-md",
  "focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
].join(" ");
