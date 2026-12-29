/**
 * Rena funktioner för begränsad Undo/Redo-historik (push, undo, redo, max 40 steg).
 * Används av useWorkspace och verifieras direkt med Vitest-enhetstester.
 */

import { CanvasNode } from "../types";

export const MAX_HISTORY = 40;

export interface HistoryState {
  past: CanvasNode[][];
  future: CanvasNode[][];
}

/** Skapar en tom Undo/Redo-historikstack. */
export function createEmptyHistory(): HistoryState {
  return { past: [], future: [] };
}

/**
 * Lägger till en ögonblicksbild i Undo-stacken (max 40 steg) och rensar Redo-grenen
 * eftersom en ny ändring skapar en ny historikgren.
 */
export function pushHistory(
  history: HistoryState,
  snapshot: CanvasNode[],
  maxSize: number = MAX_HISTORY
): HistoryState {
  return {
    past: [...history.past.slice(-(maxSize - 1)), snapshot],
    future: [],
  };
}

/** Backar ett steg i historiken och sparar nuvarande tillstånd i Redo-stacken. */
export function undoHistory(
  history: HistoryState,
  current: CanvasNode[]
): { nextNodes: CanvasNode[]; nextHistory: HistoryState } | null {
  if (history.past.length === 0) return null;
  const previous = history.past[history.past.length - 1];
  return {
    nextNodes: previous,
    nextHistory: {
      past: history.past.slice(0, -1),
      future: [current, ...history.future],
    },
  };
}

/** Återställer ett steg framåt från Redo-stacken till nuvarande vy. */
export function redoHistory(
  history: HistoryState,
  current: CanvasNode[]
): { nextNodes: CanvasNode[]; nextHistory: HistoryState } | null {
  if (history.future.length === 0) return null;
  const next = history.future[0];
  return {
    nextNodes: next,
    nextHistory: {
      past: [...history.past, current],
      future: history.future.slice(1),
    },
  };
}
