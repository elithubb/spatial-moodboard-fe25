/**
 * Hanterar localStorage-lagring (läs/spara med strikt typvakt) samt JSON-export.
 * Obs: localStorage är inget säkerhetsskydd — data lagras lokalt i webbläsaren.
 */

import { BoardSession, CanvasNode, WorkspacePersistedState } from "../types";

const STORAGE_KEY = "fe25_spatial_moodboard_school_v1";

export const DEFAULT_NODES: CanvasNode[] = [
  {
    id: "starter-note-1",
    kind: "sticky",
    x: 48,
    y: 120,
    zIndex: 1,
    color: "amber",
    title: "Tillgänglighet",
    text: "Testa tangentbordsnavigering (Tab, Piltangenter, Delete, Ctrl+Z).",
  },
  {
    id: "starter-note-2",
    kind: "sticky",
    x: 296,
    y: 120,
    zIndex: 2,
    color: "emerald",
    title: "Pekgester",
    text: "Dra i bakgrunden för att panorera. Skrolla eller nyp för att zooma.",
  },
  {
    id: "starter-card-1",
    kind: "card",
    x: 560,
    y: 120,
    zIndex: 3,
    title: "Koordinat- och zoommatematik",
    subtitle: "Världs- och skärmkoordinater separeras via translate(panX, panY) scale(scale).",
  },
  {
    id: "starter-card-2",
    kind: "card",
    x: 560,
    y: 264,
    zIndex: 4,
    title: "Lokal lagring (localStorage)",
    subtitle: "Obs: ingen kryptering — data sparas lokalt i webbläsaren och kan exporteras som JSON.",
  },
];

export function createBoard(title: string, nodes: CanvasNode[] = []): BoardSession {
  return {
    id: crypto.randomUUID(),
    title: title.trim() || "Ny board",
    nodes: nodes.map((n) => ({ ...n })),
    viewport: { panX: 0, panY: 0, scale: 1 },
    updatedAt: new Date().toISOString(),
  };
}

export function createDefaultWorkspace(): WorkspacePersistedState {
  const starter = createBoard("Startboard", DEFAULT_NODES);
  return {
    boards: [starter],
    activeBoardId: starter.id,
  };
}

type JsonObject = { [key: string]: string | number | boolean | null | JsonObject | JsonObject[] };

/** Typvakt som verifierar att data från localStorage har giltig struktur utan typomvandling. */
function isWorkspacePersistedState(value: JsonObject | null): value is WorkspacePersistedState & JsonObject {
  if (value === null || typeof value !== "object") return false;
  if (!("boards" in value) || !Array.isArray(value.boards) || value.boards.length === 0) {
    return false;
  }
  return "activeBoardId" in value && typeof value.activeBoardId === "string";
}

/**
 * Läser in sparade boards från localStorage.
 * Obs: localStorage är inget säkerhetsskydd — data lagras okrypterat lokalt i webbläsaren.
 */
export function loadWorkspaceState(): WorkspacePersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultWorkspace();
    const parsed: JsonObject | null = JSON.parse(raw);
    if (!isWorkspacePersistedState(parsed)) {
      return createDefaultWorkspace();
    }
    return {
      boards: parsed.boards,
      activeBoardId: parsed.boards.some((b) => b.id === parsed.activeBoardId)
        ? parsed.activeBoardId
        : parsed.boards[0].id,
    };
  } catch (err) {
    console.warn("Could not load workspace from localStorage; using default board.", err);
    return createDefaultWorkspace();
  }
}

/** Sparar hela arbetsytan till localStorage och loggar eventuella kvotfel. */
export function saveWorkspaceState(state: WorkspacePersistedState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn("Could not save workspace to localStorage.", err);
  }
}

/** Exporterar aktiv board som nedladdningsbar JSON-fil för manuell flytt eller backup. */
export function exportBoardAsJson(board: BoardSession): void {
  const blob = new Blob([JSON.stringify(board, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${board.title.toLowerCase().replace(/[^a-z0-9åäö]+/g, "-") || "board"}.json`;
  link.click();
  URL.revokeObjectURL(url);
}
