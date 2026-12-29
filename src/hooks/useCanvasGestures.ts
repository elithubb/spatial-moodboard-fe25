/**
 * Hook för pekar- och pekgester via Pointer Events (panorering, pinch-to-zoom, 1:1 noddragning).
 * Använder de rena matematikfunktionerna i utils/canvasMath.ts.
 */

import { useCallback, useRef } from "react";
import { CanvasNode, ViewportState } from "../types";
import {
  computePinchViewport,
  dragDeltaToWorld,
  zoomAtPoint,
} from "../utils/canvasMath";

interface ActivePan {
  pointerId: number;
  startX: number;
  startY: number;
  origPanX: number;
  origPanY: number;
}

interface PinchState {
  distance: number;
  midX: number;
  midY: number;
  origScale: number;
  origPanX: number;
  origPanY: number;
}

export interface UseCanvasGesturesOptions {
  viewport: ViewportState;
  setViewport: (updater: ViewportState | ((prev: ViewportState) => ViewportState)) => void;
  stageRef: React.RefObject<HTMLDivElement>;
  onStageTap?: () => void;
}

/**
 * Hanterar pekgester via Pointer Events: panorering (1 pekare), pinch-to-zoom (2 pekare),
 * pekarcentrerad zoom samt 1:1 noddragning skalad mot aktuell zoomnivå.
 */
export function useCanvasGestures({
  viewport,
  setViewport,
  stageRef,
  onStageTap,
}: UseCanvasGesturesOptions) {
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const panRef = useRef<ActivePan | null>(null);
  const pinchRef = useRef<PinchState | null>(null);

  const zoomAt = useCallback(
    (deltaScale: number, clientX?: number, clientY?: number) => {
      setViewport((prev) => {
        const rect = stageRef.current?.getBoundingClientRect();
        const localX = clientX !== undefined ? clientX - (rect?.left ?? 0) : (rect?.width ?? 0) / 2;
        const localY = clientY !== undefined ? clientY - (rect?.top ?? 0) : (rect?.height ?? 0) / 2;
        return zoomAtPoint(prev, deltaScale, localX, localY);
      });
    },
    [setViewport, stageRef]
  );

  const onStagePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.target !== stageRef.current) return;
      onStageTap?.();
      activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch (err) {
        console.warn("Pointer capture failed:", err);
      }

      // 1. Första pekaren startar panorering; andra pekaren övergår till pinch-to-zoom.
      if (activePointersRef.current.size === 1) {
        pinchRef.current = null;
        panRef.current = {
          pointerId: e.pointerId,
          startX: e.clientX,
          startY: e.clientY,
          origPanX: viewport.panX,
          origPanY: viewport.panY,
        };
      } else if (activePointersRef.current.size === 2) {
        panRef.current = null;
        const pts = Array.from(activePointersRef.current.values());
        const rect = stageRef.current?.getBoundingClientRect();
        pinchRef.current = {
          distance: Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1,
          midX: (pts[0].x + pts[1].x) / 2 - (rect?.left ?? 0),
          midY: (pts[0].y + pts[1].y) / 2 - (rect?.top ?? 0),
          origScale: viewport.scale,
          origPanX: viewport.panX,
          origPanY: viewport.panY,
        };
      }
    },
    [viewport, stageRef, onStageTap]
  );

  const onStagePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!activePointersRef.current.has(e.pointerId)) return;
      activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (activePointersRef.current.size === 2 && pinchRef.current) {
        const pts = Array.from(activePointersRef.current.values());
        const rect = stageRef.current?.getBoundingClientRect();
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
        const midX = (pts[0].x + pts[1].x) / 2 - (rect?.left ?? 0);
        const midY = (pts[0].y + pts[1].y) / 2 - (rect?.top ?? 0);
        const pinch = pinchRef.current;
        setViewport(
          computePinchViewport(
            pinch.origScale,
            pinch.origPanX,
            pinch.origPanY,
            pinch.distance,
            pinch.midX,
            pinch.midY,
            dist,
            midX,
            midY
          )
        );
        return;
      }

      const pan = panRef.current;
      if (pan && pan.pointerId === e.pointerId) {
        setViewport((prev) => ({
          ...prev,
          panX: pan.origPanX + (e.clientX - pan.startX),
          panY: pan.origPanY + (e.clientY - pan.startY),
        }));
      }
    },
    [setViewport, stageRef]
  );

  const onStagePointerUpOrCancel = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    activePointersRef.current.delete(e.pointerId);
    if (panRef.current?.pointerId === e.pointerId) panRef.current = null;
    if (activePointersRef.current.size < 2) pinchRef.current = null;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch (err) {
      console.warn("Pointer capture release failed:", err);
    }
  }, []);

  const createNodeDragHandler = useCallback(
    (
      node: CanvasNode,
      allNodes: CanvasNode[],
      onSelect: (id: string) => void,
      onMoveNodes: (updater: (prev: CanvasNode[]) => CanvasNode[]) => void,
      onCommitDrag: (snapshotBefore: CanvasNode[]) => void
    ) =>
      (e: React.PointerEvent<HTMLDivElement>) => {
        const target = e.target instanceof HTMLElement ? e.target : null;
        if (!target) return;
        // 2. Ignorera klick på knappar (t.ex. papperskorgsikonen) eller i redan fokuserat textfält.
        if (target.closest("button")) return;
        const isEditableField =
          target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable;
        if (isEditableField && document.activeElement === target) return;

        // Förhindra att webbläsaren direkt tar över med textmarkering/scroll så dragning fungerar över hela kortet.
        if (isEditableField) {
          e.preventDefault();
        }

        e.stopPropagation();
        onSelect(node.id);

        const pointerId = e.pointerId;
        const startX = e.clientX;
        const startY = e.clientY;
        const origX = node.x;
        const origY = node.y;
        const snapshotBefore = allNodes;
        let moved = false;

        const onMove = (ev: PointerEvent) => {
          if (ev.pointerId !== pointerId) return;
          const rawDx = ev.clientX - startX;
          const rawDy = ev.clientY - startY;
          if (!moved && Math.hypot(rawDx, rawDy) < 5) return;
          moved = true;
          const { dx, dy } = dragDeltaToWorld(rawDx, rawDy, viewport.scale);
          onMoveNodes((prev) =>
            prev.map((n) =>
              n.id === node.id ? { ...n, x: Math.round(origX + dx), y: Math.round(origY + dy) } : n
            )
          );
        };

        const cleanup = (ev: PointerEvent) => {
          if (ev.pointerId !== pointerId) return;
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", cleanup);
          window.removeEventListener("pointercancel", cleanup);
          if (moved) {
            onCommitDrag(snapshotBefore);
          } else if (isEditableField) {
            // Kort klick utan dragning: fokusera fältet och placera markören i slutet av texten
            // (eller vid klickad position via caretRangeFromPoint för contentEditable).
            target.focus();
            if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
              const len = target.value.length;
              target.setSelectionRange(len, len);
            } else if (document.caretRangeFromPoint) {
              const range = document.caretRangeFromPoint(ev.clientX, ev.clientY);
              const sel = window.getSelection();
              if (range && sel) {
                sel.removeAllRanges();
                sel.addRange(range);
              }
            }
          }
        };

        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", cleanup);
        window.addEventListener("pointercancel", cleanup);
      },
    [viewport.scale]
  );

  return {
    zoomAt,
    onStagePointerDown,
    onStagePointerMove,
    onStagePointerUpOrCancel,
    createNodeDragHandler,
  };
}
