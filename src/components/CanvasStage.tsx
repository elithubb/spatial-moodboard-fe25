/**
 * Själva 2D-arbetsytan med rutnätsbakgrund och GPU-accelererad CSS-transformation.
 * Registrerar icke-passiv wheel-lyssnare så att mushjul zoomar istället för att skrolla sidan.
 */

import React, { useEffect, useRef } from "react";
import { CanvasNode, ViewportState } from "../types";
import { CanvasNodeItem } from "./CanvasNodeItem";

interface CanvasStageProps {
  stageRef: React.RefObject<HTMLDivElement>;
  nodes: CanvasNode[];
  viewport: ViewportState;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onUpdateNode: (id: string, patch: Partial<CanvasNode>) => void;
  onDeleteNode: (id: string) => void;
  onWheelZoom: (deltaScale: number, clientX: number, clientY: number) => void;
  onStagePointerDown: (e: React.PointerEvent<HTMLDivElement>) => void;
  onStagePointerMove: (e: React.PointerEvent<HTMLDivElement>) => void;
  onStagePointerUpOrCancel: (e: React.PointerEvent<HTMLDivElement>) => void;
  getNodeDragHandler: (node: CanvasNode) => (e: React.PointerEvent<HTMLDivElement>) => void;
}

export function CanvasStage({
  stageRef,
  nodes,
  viewport,
  selectedId,
  onSelect,
  onUpdateNode,
  onDeleteNode,
  onWheelZoom,
  onStagePointerDown,
  onStagePointerMove,
  onStagePointerUpOrCancel,
  getNodeDragHandler,
}: CanvasStageProps): React.JSX.Element {
  // Ref håller senaste zoom-callbacken så att wheel-lyssnaren inte behöver kopplas om
  const onWheelZoomRef = useRef(onWheelZoom);
  onWheelZoomRef.current = onWheelZoom;

  // Icke-passiv lyssnare krävs för att preventDefault() ska stoppa sidscrollning
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      onWheelZoomRef.current(e.deltaY < 0 ? 0.1 : -0.1, e.clientX, e.clientY);
    };
    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => el.removeEventListener("wheel", handleWheel);
  }, [stageRef]);

  // Skalbart prickmönster följer pan/zoom för tydlig rumslig orientering
  return (
    <div
      ref={stageRef}
      role="main"
      aria-label="Oändligt 2D-canvas"
      onPointerDown={onStagePointerDown}
      onPointerMove={onStagePointerMove}
      onPointerUp={onStagePointerUpOrCancel}
      onPointerCancel={onStagePointerUpOrCancel}
      className="w-full h-full relative touch-none cursor-grab active:cursor-grabbing canvas-dots bg-zinc-50"
      style={{
        backgroundSize: `${24 * viewport.scale}px ${24 * viewport.scale}px`,
        backgroundPosition: `${viewport.panX}px ${viewport.panY}px`,
      }}
    >
      <div
        className="absolute inset-0 origin-top-left pointer-events-none"
        style={{
          transform: `translate(${viewport.panX}px, ${viewport.panY}px) scale(${viewport.scale})`,
        }}
      >
        {nodes.map((node) => (
          <CanvasNodeItem
            key={node.id}
            node={node}
            isSelected={node.id === selectedId}
            onPointerDown={getNodeDragHandler(node)}
            onSelect={() => onSelect(node.id)}
            onUpdate={(patch) => onUpdateNode(node.id, patch)}
            onDelete={() => onDeleteNode(node.id)}
          />
        ))}
      </div>
    </div>
  );
}
