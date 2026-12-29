/**
 * Huvudkomponent som kopplar ihop hooks (useWorkspace, useCanvasGestures, useKeyboardShortcuts)
 * med gränssnittskomponenterna (BoardsSidebar, Toolbar, CanvasStage, ZoomControls).
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BoardsSidebar } from "./components/BoardsSidebar";
import { CanvasStage } from "./components/CanvasStage";
import { Toolbar } from "./components/Toolbar";
import { ZoomControls } from "./components/ZoomControls";
import { useCanvasGestures } from "./hooks/useCanvasGestures";
import { useKeyboardShortcuts } from "./hooks/useKeyboardShortcuts";
import { useWorkspace } from "./hooks/useWorkspace";
import { getCenteredViewport } from "./utils/canvasMath";
import { exportBoardAsJson } from "./utils/storage";

export default function App(): React.JSX.Element {
  const stageRef = useRef<HTMLDivElement>(null);
  const [stageSize, setStageSize] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(() =>
    typeof window !== "undefined" ? window.innerWidth >= 1024 : true
  );

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      setStageSize({ width: rect.width, height: rect.height });
    };
    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const ws = useWorkspace();

  const recenterView = useCallback(() => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (rect && rect.width > 0 && rect.height > 0) {
      ws.setActiveViewport(getCenteredViewport(ws.nodes, rect.width, rect.height));
    } else {
      ws.setActiveViewport({ panX: 0, panY: 0, scale: 1 });
    }
  }, [ws]);

  useEffect(() => {
    recenterView();
    // Center scene once on initial mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const gestures = useCanvasGestures({
    viewport: ws.viewport,
    setViewport: ws.setActiveViewport,
    stageRef,
    onStageTap: () => ws.setSelectedId(null),
  });

  useKeyboardShortcuts({
    selectedId: ws.selectedId,
    onUndo: ws.handleUndo,
    onRedo: ws.handleRedo,
    onRecenter: recenterView,
    onDeleteSelected: () => {
      if (ws.selectedId) ws.deleteNode(ws.selectedId);
    },
    onNudge: ws.nudgeSelectedNode,
  });

  const isCentered = useMemo(() => {
    if (stageSize.width <= 0 || stageSize.height <= 0) return true;
    const target = getCenteredViewport(ws.nodes, stageSize.width, stageSize.height);
    return (
      Math.abs(ws.viewport.panX - target.panX) <= 1 &&
      Math.abs(ws.viewport.panY - target.panY) <= 1 &&
      Math.abs(ws.viewport.scale - target.scale) <= 0.005
    );
  }, [ws.nodes, ws.viewport, stageSize]);

  return (
    <div className="flex flex-row w-screen h-screen overflow-hidden bg-zinc-50 text-zinc-900">
      <BoardsSidebar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen((open) => !open)}
        boards={ws.boards}
        activeBoardId={ws.activeBoard.id}
        onSelectBoard={ws.selectBoard}
        onCreateBoard={ws.createNewBoard}
        onRenameBoard={ws.renameBoard}
        onDeleteBoard={ws.deleteBoard}
      />

      <div className="flex-1 h-full min-w-0 relative overflow-hidden">
        <Toolbar
          boardTitle={ws.activeBoard.title}
          canUndo={ws.canUndo}
          canRedo={ws.canRedo}
          canRecenter={!isCentered}
          onAddSticky={ws.addSticky}
          onAddCard={ws.addCard}
          onUndo={ws.handleUndo}
          onRedo={ws.handleRedo}
          onRecenter={recenterView}
          onExportJson={() => exportBoardAsJson(ws.activeBoard)}
        />

        <CanvasStage
          stageRef={stageRef}
          nodes={ws.nodes}
          viewport={ws.viewport}
          selectedId={ws.selectedId}
          onSelect={ws.setSelectedId}
          onUpdateNode={ws.updateNode}
          onDeleteNode={ws.deleteNode}
          onWheelZoom={gestures.zoomAt}
          onStagePointerDown={gestures.onStagePointerDown}
          onStagePointerMove={gestures.onStagePointerMove}
          onStagePointerUpOrCancel={gestures.onStagePointerUpOrCancel}
          getNodeDragHandler={(node) =>
            gestures.createNodeDragHandler(
              node,
              ws.nodes,
              ws.setSelectedId,
              ws.setActiveNodes,
              ws.commitSnapshot
            )
          }
        />

        <ZoomControls
          scale={ws.viewport.scale}
          onZoomIn={() => gestures.zoomAt(0.15)}
          onZoomOut={() => gestures.zoomAt(-0.15)}
          onResetZoom={recenterView}
        />
      </div>
    </div>
  );
}
