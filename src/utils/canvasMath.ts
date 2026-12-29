/**
 * Rena och testbara matematikfunktioner för koordinat- och zoomberäkningar.
 * Separerar skärmpixlar från världskoordinater över intervallet 0.28x–2.5x.
 */

import { CanvasNode, ViewportState } from "../types";

export const MIN_SCALE = 0.28;
export const MAX_SCALE = 2.5;

/** Begränsar zoomnivån strikt till det tillåtna intervallet [0.28x, 2.5x]. */
export function clampScale(scale: number): number {
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, Number(scale.toFixed(3))));
}

/** Konverterar skärmkoordinater (px relativt canvas-ytan) till världskoordinater. */
export function screenToWorld(
  localX: number,
  localY: number,
  viewport: ViewportState
): { x: number; y: number } {
  return {
    x: (localX - viewport.panX) / viewport.scale,
    y: (localY - viewport.panY) / viewport.scale,
  };
}

/** Konverterar världskoordinater tillbaka till skärmkoordinater (px). */
export function worldToScreen(
  worldX: number,
  worldY: number,
  viewport: ViewportState
): { x: number; y: number } {
  return {
    x: worldX * viewport.scale + viewport.panX,
    y: worldY * viewport.scale + viewport.panY,
  };
}

/**
 * Zoomar in/ut samtidigt som världspunkten under pekaren (localX, localY)
 * hålls förankrad på exakt samma skärmposition.
 */
export function zoomAtPoint(
  viewport: ViewportState,
  deltaScale: number,
  localX: number,
  localY: number
): ViewportState {
  const nextScale = clampScale(viewport.scale + deltaScale);
  if (nextScale === viewport.scale) return viewport;
  const world = screenToWorld(localX, localY, viewport);
  return {
    scale: nextScale,
    panX: localX - world.x * nextScale,
    panY: localY - world.y * nextScale,
  };
}

/**
 * Räknar om pekarens förflyttning från skärmpixlar till världskoordinater
 * så att noden följer pekaren 1:1 över hela zoomintervallet.
 */
export function dragDeltaToWorld(
  rawDx: number,
  rawDy: number,
  scale: number
): { dx: number; dy: number } {
  return {
    dx: rawDx / scale,
    dy: rawDy / scale,
  };
}

/**
 * Beräknar ny vy vid tvåfingers pinch-to-zoom och håller mittpunkten
 * mellan fingrarna förankrad i samma världskoordinat.
 */
export function computePinchViewport(
  origScale: number,
  origPanX: number,
  origPanY: number,
  origDistance: number,
  origMidX: number,
  origMidY: number,
  currentDistance: number,
  currentMidX: number,
  currentMidY: number
): ViewportState {
  const safeOrigDist = origDistance || 1;
  const nextScale = clampScale(origScale * (currentDistance / safeOrigDist));
  const world = screenToWorld(origMidX, origMidY, {
    scale: origScale,
    panX: origPanX,
    panY: origPanY,
  });
  return {
    scale: nextScale,
    panX: currentMidX - world.x * nextScale,
    panY: currentMidY - world.y * nextScale,
  };
}

/** Beräknar en centrerad och inpassad vy som visar samtliga noder i behållaren. */
export function getCenteredViewport(
  nodes: CanvasNode[],
  containerWidth: number,
  containerHeight: number
): ViewportState {
  if (containerWidth <= 0 || containerHeight <= 0) {
    return { panX: 0, panY: 0, scale: 1 };
  }

  const minX = nodes.length > 0 ? Math.min(48, ...nodes.map((n) => n.x)) : 48;
  const maxX =
    nodes.length > 0
      ? Math.max(640, ...nodes.map((n) => n.x + (n.kind === "sticky" ? 224 : 256)))
      : 640;
  const minY = nodes.length > 0 ? Math.min(88, ...nodes.map((n) => n.y)) : 88;
  const maxY =
    nodes.length > 0 ? Math.max(320, ...nodes.map((n) => n.y + 140)) : 320;

  const contentW = Math.max(300, maxX - minX);
  const contentH = Math.max(220, maxY - minY);
  const padX = containerWidth < 640 ? 20 : 64;
  const topPad = 88;
  const bottomPad = 68;

  const scaleX = (containerWidth - padX * 2) / contentW;
  const scaleY = (containerHeight - topPad - bottomPad) / contentH;
  const minFit = containerWidth < 640 ? MIN_SCALE : 0.4;
  const scale = Math.min(1, Math.max(minFit, Number(Math.min(scaleX, scaleY).toFixed(3))));

  const panX = Math.round((containerWidth - contentW * scale) / 2 - minX * scale);
  const panY = Math.round(
    topPad + (containerHeight - topPad - bottomPad - contentH * scale) / 2 - minY * scale
  );

  return { panX, panY, scale };
}
