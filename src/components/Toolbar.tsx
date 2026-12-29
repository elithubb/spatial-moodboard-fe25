/**
 * Flytande verktygsfält längst upp med aktiv board-titel och primära åtgärder.
 * Visar kompakta ikoner på mobil för att undvika klippning på smala skärmar.
 */

import React from "react";
import { Download, Plus, Redo2, RotateCcw, StickyNote, Undo2 } from "lucide-react";

interface ToolbarProps {
  boardTitle: string;
  canUndo: boolean;
  canRedo: boolean;
  canRecenter: boolean;
  onAddSticky: () => void;
  onAddCard: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onRecenter: () => void;
  onExportJson: () => void;
}

// Gemensam knappstil med fast 1 px transparent ram så hovring/disabled inte orsakar layoutskift
const iconBtn =
  "inline-flex items-center justify-center w-8 h-8 rounded-lg border border-transparent text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-40 disabled:pointer-events-none transition-colors";

export function Toolbar({
  boardTitle,
  canUndo,
  canRedo,
  canRecenter,
  onAddSticky,
  onAddCard,
  onUndo,
  onRedo,
  onRecenter,
  onExportJson,
}: ToolbarProps): React.JSX.Element {
  return (
    <header
      aria-label="Verktygsfält"
      className="absolute top-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 px-3 py-2 rounded-2xl border border-zinc-200 bg-white/95 shadow-sm backdrop-blur max-w-[calc(100%-2rem)] overflow-x-auto"
    >
      {/* Board-titel döljs på små skärmar så att alla ikonknappar får plats utan klippning */}
      <span className="hidden md:inline max-w-[160px] truncate px-2 text-xs font-semibold text-zinc-800">
        {boardTitle}
      </span>

      <div className="hidden md:block h-5 w-px bg-zinc-200 mx-0.5" aria-hidden="true" />

      <button
        type="button"
        onClick={onAddSticky}
        className="inline-flex items-center gap-1.5 px-3 h-8 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-medium transition-colors shrink-0"
      >
        <StickyNote className="w-3.5 h-3.5" aria-hidden="true" />
        <span className="hidden sm:inline">Sticky Note</span>
      </button>

      <button
        type="button"
        onClick={onAddCard}
        className="inline-flex items-center gap-1.5 px-3 h-8 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-100 text-zinc-800 text-xs font-medium transition-colors shrink-0"
      >
        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
        <span className="hidden sm:inline">Referenskort</span>
      </button>

      <div className="h-5 w-px bg-zinc-200 mx-0.5 shrink-0" aria-hidden="true" />

      <button
        type="button"
        onClick={onUndo}
        disabled={!canUndo}
        aria-label="Ångra (Ctrl+Z)"
        title="Ångra (Ctrl+Z)"
        className={iconBtn}
      >
        <Undo2 className="w-4 h-4" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={onRedo}
        disabled={!canRedo}
        aria-label="Gör om (Ctrl+Shift+Z)"
        title="Gör om (Ctrl+Shift+Z)"
        className={iconBtn}
      >
        <Redo2 className="w-4 h-4" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={onRecenter}
        disabled={!canRecenter}
        aria-label="Centrera vy (Ctrl+0)"
        title="Centrera vy (Ctrl+0)"
        className={iconBtn}
      >
        <RotateCcw className="w-4 h-4" aria-hidden="true" />
      </button>

      <div className="h-5 w-px bg-zinc-200 mx-0.5 shrink-0" aria-hidden="true" />

      <button
        type="button"
        onClick={onExportJson}
        aria-label="Exportera board som JSON"
        title="Exportera board som JSON"
        className={iconBtn}
      >
        <Download className="w-4 h-4" aria-hidden="true" />
      </button>
    </header>
  );
}
