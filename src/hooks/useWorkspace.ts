/**
 * Central tillståndshook för boards, aktiv board, URL-routing (?board=<uuid>),
 * localStorage-persistens och begränsad Undo/Redo-historik (40 steg).
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BoardSession, CanvasNode, ViewportState } from "../types";
import {
  createEmptyHistory,
  HistoryState,
  pushHistory,
  redoHistory,
  undoHistory,
} from "../utils/history";
import { createCardNode, createStickyNode } from "../utils/nodeFactory";
import { createBoard, loadWorkspaceState, saveWorkspaceState } from "../utils/storage";

/**
 * Central tillståndshook för hela arbetsytan: boards, aktiv board,
 * URL-synkronisering (?board=<uuid>), localStorage-persistens och Undo/Redo-historik.
 */
export function useWorkspace() {
  const initial = useRef(loadWorkspaceState());
  const [boards, setBoards] = useState<BoardSession[]>(initial.current.boards);
  const [activeBoardId, setActiveBoardId] = useState<string>(() => {
    if (typeof window !== "undefined") {
      const urlBoardId = new URLSearchParams(window.location.search).get("board");
      if (urlBoardId && initial.current.boards.some((b) => b.id === urlBoardId)) {
        return urlBoardId;
      }
    }
    return initial.current.activeBoardId;
  });
  const [history, setHistory] = useState<HistoryState>(createEmptyHistory);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const activeBoard = useMemo(
    () => boards.find((b) => b.id === activeBoardId) ?? boards[0],
    [boards, activeBoardId]
  );

  useEffect(() => {
    saveWorkspaceState({ boards, activeBoardId: activeBoard.id });
  }, [boards, activeBoard.id]);

  // 1. Synkronisera URL-parametern ?board=<uuid> utan att lägga till extra historikposter.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    if (url.searchParams.get("board") !== activeBoard.id) {
      url.searchParams.set("board", activeBoard.id);
      window.history.replaceState({}, "", url.toString());
    }
  }, [activeBoard.id]);

  // 2. Lyssna på webbläsarens bakåt-/framåtknappar (popstate) för korrekt board-byte.
  useEffect(() => {
    const onPopState = () => {
      const urlBoardId = new URLSearchParams(window.location.search).get("board");
      if (urlBoardId && boards.some((b) => b.id === urlBoardId)) {
        setActiveBoardId(urlBoardId);
        setHistory(createEmptyHistory());
        setSelectedId(null);
      }
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [boards]);

  const setActiveNodes = useCallback(
    (updater: CanvasNode[] | ((prev: CanvasNode[]) => CanvasNode[])) => {
      setBoards((prevBoards) =>
        prevBoards.map((b) => {
          if (b.id !== activeBoard.id) return b;
          const nextNodes = typeof updater === "function" ? updater(b.nodes) : updater;
          return { ...b, nodes: nextNodes, updatedAt: new Date().toISOString() };
        })
      );
    },
    [activeBoard.id]
  );

  const setActiveViewport = useCallback(
    (updater: ViewportState | ((prev: ViewportState) => ViewportState)) => {
      setBoards((prevBoards) =>
        prevBoards.map((b) => {
          if (b.id !== activeBoard.id) return b;
          const nextViewport = typeof updater === "function" ? updater(b.viewport) : updater;
          return { ...b, viewport: nextViewport };
        })
      );
    },
    [activeBoard.id]
  );

  const commitNodes = useCallback(
    (nextNodes: CanvasNode[]) => {
      setHistory((h) => pushHistory(h, activeBoard.nodes));
      setActiveNodes(nextNodes);
    },
    [activeBoard.nodes, setActiveNodes]
  );

  const commitSnapshot = useCallback((snapshotBefore: CanvasNode[]) => {
    setHistory((h) => pushHistory(h, snapshotBefore));
  }, []);

  const handleUndo = useCallback(() => {
    const res = undoHistory(history, activeBoard.nodes);
    if (!res) return;
    setHistory(res.nextHistory);
    setActiveNodes(res.nextNodes);
  }, [history, activeBoard.nodes, setActiveNodes]);

  const handleRedo = useCallback(() => {
    const res = redoHistory(history, activeBoard.nodes);
    if (!res) return;
    setHistory(res.nextHistory);
    setActiveNodes(res.nextNodes);
  }, [history, activeBoard.nodes, setActiveNodes]);

  const selectBoard = useCallback((id: string) => {
    setActiveBoardId(id);
    setHistory(createEmptyHistory());
    setSelectedId(null);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("board", id);
      window.history.pushState({}, "", url.toString());
    }
  }, []);

  const createNewBoard = useCallback(
    (title: string) => {
      const newBoard = createBoard(title || `Board ${boards.length + 1}`);
      setBoards((prev) => [newBoard, ...prev]);
      selectBoard(newBoard.id);
    },
    [boards.length, selectBoard]
  );

  const renameBoard = useCallback((id: string, title: string) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    setBoards((prev) => prev.map((b) => (b.id === id ? { ...b, title: trimmed } : b)));
  }, []);

  const deleteBoard = useCallback(
    (id: string) => {
      if (boards.length <= 1) return;
      const remaining = boards.filter((b) => b.id !== id);
      setBoards(remaining);
      if (activeBoard.id === id) {
        selectBoard(remaining[0].id);
      }
    },
    [boards, activeBoard.id, selectBoard]
  );

  const addSticky = useCallback(() => {
    const node = createStickyNode(activeBoard.nodes);
    commitNodes([...activeBoard.nodes, node]);
    setSelectedId(node.id);
  }, [activeBoard.nodes, commitNodes]);

  const addCard = useCallback(() => {
    const node = createCardNode(activeBoard.nodes);
    commitNodes([...activeBoard.nodes, node]);
    setSelectedId(node.id);
  }, [activeBoard.nodes, commitNodes]);

  const updateNode = useCallback(
    (id: string, patch: { title?: string; text?: string; subtitle?: string }) => {
      setActiveNodes((prev) =>
        prev.map((n) => {
          if (n.id !== id) return n;
          if (n.kind === "sticky") {
            return {
              ...n,
              title: patch.title ?? n.title,
              text: patch.text ?? n.text,
            };
          }
          return {
            ...n,
            title: patch.title ?? n.title,
            subtitle: patch.subtitle ?? n.subtitle,
          };
        })
      );
    },
    [setActiveNodes]
  );

  const deleteNode = useCallback(
    (id: string) => {
      commitNodes(activeBoard.nodes.filter((n) => n.id !== id));
      if (selectedId === id) setSelectedId(null);
    },
    [activeBoard.nodes, commitNodes, selectedId]
  );

  const nudgeSelectedNode = useCallback(
    (dx: number, dy: number) => {
      if (!selectedId) return;
      setActiveNodes((prev) =>
        prev.map((n) => (n.id === selectedId ? { ...n, x: n.x + dx, y: n.y + dy } : n))
      );
    },
    [selectedId, setActiveNodes]
  );

  return {
    boards,
    activeBoard,
    nodes: activeBoard.nodes,
    viewport: activeBoard.viewport,
    selectedId,
    setSelectedId,
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
    setActiveNodes,
    setActiveViewport,
    commitSnapshot,
    handleUndo,
    handleRedo,
    selectBoard,
    createNewBoard,
    renameBoard,
    deleteBoard,
    addSticky,
    addCard,
    updateNode,
    deleteNode,
    nudgeSelectedNode,
  };
}
