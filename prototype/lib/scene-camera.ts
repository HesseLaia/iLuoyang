export type CameraPose = { x: number; y: number; zoom: number };
export type CameraViewport = { w: number; h: number };

/** Keep a 2:1 scene covering its viewport, including after resize or zoom. */
export function boundCamera(pose: CameraPose, viewport: CameraViewport, minZoom: number, maxZoom: number): CameraPose {
  const w = Math.max(1, viewport.w), h = Math.max(1, viewport.h);
  const zoom = Math.min(maxZoom, Math.max(minZoom, pose.zoom));
  const imageWidth = Math.max(w, h * 2) * zoom;
  const imageHeight = imageWidth / 2;
  const halfWidth = w / (2 * imageWidth), halfHeight = h / (2 * imageHeight);
  return {
    zoom,
    x: Math.min(1 - halfWidth, Math.max(halfWidth, pose.x)),
    y: Math.min(1 - halfHeight, Math.max(halfHeight, pose.y)),
  };
}
