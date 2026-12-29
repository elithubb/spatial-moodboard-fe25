/**
 * Centrala TypeScript-typer och gränssnitt för hela arbetsytan.
 * Beskriver ViewportState, de två nodtyperna (StickyNoteNode, ReferenceCardNode) samt BoardSession.
 */

export type StickyColor = "amber" | "emerald" | "sky" | "rose";

export interface ViewportState {
  panX: number;
  panY: number;
  scale: number;
}

/** Gemensamma positionerings- och lagerfält som delas av alla nodtyper. */
interface BaseNode {
  id: string;
  x: number;
  y: number;
  zIndex: number;
}

export interface StickyNoteNode extends BaseNode {
  kind: "sticky";
  title: string;
  text: string;
  color: StickyColor;
}

export interface ReferenceCardNode extends BaseNode {
  kind: "card";
  title: string;
  subtitle: string;
}

/** Diskriminerad union som möjliggör säker typavsmalning på node.kind. */
export type CanvasNode = StickyNoteNode | ReferenceCardNode;

export interface BoardSession {
  id: string;
  title: string;
  nodes: CanvasNode[];
  viewport: ViewportState;
  updatedAt: string;
}

export interface WorkspacePersistedState {
  boards: BoardSession[];
  activeBoardId: string;
}
