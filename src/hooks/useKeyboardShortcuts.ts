/**
 * Hook för globala tangentbordsgenvägar (Ctrl+Z, Ctrl+Shift+Z, Ctrl+0, Delete, piltangenter).
 * Hoppar automatiskt över flytt/radering när användaren skriver i ett textfält.
 */

import { useEffect } from "react";

interface UseKeyboardShortcutsOptions {
  selectedId: string | null;
  onUndo: () => void;
  onRedo: () => void;
  onRecenter: () => void;
  onDeleteSelected: () => void;
  onNudge: (dx: number, dy: number) => void;
}

/**
 * Registrerar globala kortkommandon för Undo/Redo (Ctrl+Z / Ctrl+Shift+Z),
 * omcentrering (Ctrl+0), radering (Delete/Backspace) och nodflytt med piltangenter.
 */
export function useKeyboardShortcuts({
  selectedId,
  onUndo,
  onRedo,
  onRecenter,
  onDeleteSelected,
  onNudge,
}: UseKeyboardShortcutsOptions): void {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target instanceof HTMLElement ? e.target : null;
      const isEditingText =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) onRedo();
        else onUndo();
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key === "0") {
        e.preventDefault();
        onRecenter();
        return;
      }

      if (isEditingText || !selectedId) return;

      if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        onDeleteSelected();
        return;
      }

      const step = e.shiftKey ? 24 : 8;
      const deltaMap: Record<string, [number, number]> = {
        ArrowUp: [0, -step],
        ArrowDown: [0, step],
        ArrowLeft: [-step, 0],
        ArrowRight: [step, 0],
      };
      const delta = deltaMap[e.key];
      if (delta) {
        e.preventDefault();
        onNudge(delta[0], delta[1]);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedId, onUndo, onRedo, onRecenter, onDeleteSelected, onNudge]);
}
