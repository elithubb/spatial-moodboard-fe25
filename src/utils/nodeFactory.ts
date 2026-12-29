/**
 * Fabriksfunktioner för att skapa nya Sticky Notes och Referenskort med unika UUID:n
 * och automatisk placering i lediga kolumner så att noder inte överlappar.
 */

import { CanvasNode, ReferenceCardNode, StickyColor, StickyNoteNode } from "../types";

const STICKY_COLORS: StickyColor[] = ["amber", "emerald", "sky", "rose"];

/** Placerar Sticky Notes till vänster och Referenskort till höger i 2-kolumnsrutnät. */
export function getNextNodePosition(
  kind: CanvasNode["kind"],
  existing: CanvasNode[]
): { x: number; y: number } {
  const count = existing.filter((n) => n.kind === kind).length;
  if (kind === "sticky") {
    return {
      x: 48 + (count % 2) * 248,
      y: 120 + Math.floor(count / 2) * 156,
    };
  }
  return {
    x: 560 + (count % 2) * 280,
    y: 120 + Math.floor(count / 2) * 144,
  };
}

/** Returnerar högsta befintliga zIndex + 1 så att nya noder hamnar överst. */
function getNextZIndex(existing: CanvasNode[]): number {
  return existing.reduce((max, n) => Math.max(max, n.zIndex), 0) + 1;
}

export function createStickyNode(existing: CanvasNode[], color?: StickyColor): StickyNoteNode {
  const count = existing.filter((n) => n.kind === "sticky").length;
  const pos = getNextNodePosition("sticky", existing);
  return {
    id: crypto.randomUUID(),
    kind: "sticky",
    x: pos.x,
    y: pos.y,
    zIndex: getNextZIndex(existing),
    color: color ?? STICKY_COLORS[count % STICKY_COLORS.length],
    title: `Anteckning ${count + 1}`,
    text: "Klicka för att redigera text...",
  };
}

export function createCardNode(existing: CanvasNode[]): ReferenceCardNode {
  const count = existing.filter((n) => n.kind === "card").length;
  const pos = getNextNodePosition("card", existing);
  return {
    id: crypto.randomUUID(),
    kind: "card",
    x: pos.x,
    y: pos.y,
    zIndex: getNextZIndex(existing),
    title: `Referenskort ${count + 1}`,
    subtitle: "Klicka för att redigera beskrivning...",
  };
}
