/**
 * Sidopanel för multi-board-hantering (skapa, byt, byt namn, ta bort).
 * Använder fast breddmask och transparent pass-through i kollapsat mobilläge (§1.24).
 */

import React, { useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { BoardSession } from "../types";

interface BoardsSidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  boards: BoardSession[];
  activeBoardId: string;
  onSelectBoard: (id: string) => void;
  onCreateBoard: (title: string) => void;
  onRenameBoard: (id: string, title: string) => void;
  onDeleteBoard: (id: string) => void;
}

const iconBtn =
  "inline-flex shrink-0 items-center justify-center select-none border border-transparent rounded-lg transition-colors touch-manipulation";

export function BoardsSidebar({
  isOpen,
  onToggle,
  boards,
  activeBoardId,
  onSelectBoard,
  onCreateBoard,
  onRenameBoard,
  onDeleteBoard,
}: BoardsSidebarProps): React.JSX.Element {
  const [newTitle, setNewTitle] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    onCreateBoard(newTitle);
    setNewTitle("");
  };

  const commitRename = (id: string) => {
    onRenameBoard(id, editingTitle);
    setEditingId(null);
  };

  return (
    <aside
      aria-label="Mina boards"
      data-collapsed={!isOpen}
      data-dock-collapsed={!isOpen}
      className={`fixed left-0 max-lg:top-1/2 max-lg:-translate-y-1/2 max-lg:h-[min(85vh,660px)] max-lg:max-h-[calc(100dvh-2rem)] max-lg:rounded-r-2xl lg:relative lg:top-0 lg:translate-y-0 lg:h-full lg:rounded-none flex flex-row overflow-hidden shrink-0 z-40 border border-l-0 lg:border-y-0 transition-[width] duration-300 ease-out ${
        isOpen
          ? "w-[calc(100vw-1rem)] max-w-[304px] lg:w-[304px] border-zinc-200 bg-white shadow-2xl lg:shadow-none pointer-events-auto"
          : "w-12 border-transparent lg:border-zinc-200 max-lg:!bg-transparent max-lg:!shadow-none max-lg:!backdrop-blur-none max-lg:[backdrop-filter:none] max-lg:[-webkit-backdrop-filter:none] max-lg:pointer-events-none lg:bg-white pointer-events-auto"
      }`}
    >
      {/* Left Fixed Rail (48px) — persistent mount, transparent pass-through when collapsed on mobile */}
      <div
        className={`w-12 shrink-0 h-full flex flex-col items-center justify-between py-2 select-none overflow-hidden border-r transition-colors ${
          isOpen
            ? "border-zinc-200 bg-zinc-50 pointer-events-auto"
            : "max-lg:!bg-transparent max-lg:!border-transparent max-lg:pointer-events-none lg:border-zinc-200 lg:bg-zinc-50 pointer-events-auto"
        }`}
      >
        {/* Top section: opacity cross-fade only (never display:none) */}
        <div
          aria-hidden="true"
          className={`flex-1 w-full flex flex-col items-center gap-1.5 overflow-y-auto py-1 min-h-0 transition-opacity duration-200 ${
            isOpen ? "opacity-100 pointer-events-auto" : "max-lg:opacity-0 max-lg:pointer-events-none opacity-100"
          }`}
        >
          <LayoutGrid className="w-4 h-4 text-teal-700" />
          <span className="text-[10px] font-mono text-zinc-500">{boards.length}</span>
        </div>

        {/* Bottom pinned toggle: ONLY interactive element when collapsed on mobile (0px shift) */}
        <div
          className={`w-full shrink-0 flex flex-col items-center gap-1.5 pt-2 pb-1 z-10 border-t transition-colors ${
            isOpen
              ? "border-zinc-200"
              : "max-lg:!border-transparent max-lg:!bg-transparent max-lg:pointer-events-none lg:border-zinc-200"
          }`}
        >
          <div className="pointer-events-auto">
            <button
              type="button"
              onClick={onToggle}
              aria-label={isOpen ? "Stäng sidopanel" : "Öppna sidopanel för boards"}
              aria-expanded={isOpen}
              title={isOpen ? "Stäng sidopanel" : "Öppna boards"}
              className="inline-flex shrink-0 items-center justify-center select-none w-9 h-9 rounded-xl border border-zinc-200 bg-white shadow-sm lg:shadow-none text-teal-700 hover:bg-zinc-100 touch-manipulation transition-colors"
            >
              {isOpen ? (
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              ) : (
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Inner Content Panel: locked fixed width, persistent mount, opacity cross-fade */}
      <div
        aria-hidden={!isOpen}
        className={`w-64 shrink-0 h-full flex flex-col overflow-hidden bg-white transition-opacity duration-200 ${
          isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      >
        <div className="flex items-center gap-2 px-4 py-3 border-b border-zinc-200 shrink-0">
          <LayoutGrid className="w-4 h-4 text-teal-700 shrink-0" aria-hidden="true" />
          <span className="text-zinc-900 font-semibold text-sm truncate">
            Boards ({boards.length})
          </span>
        </div>

        <form onSubmit={handleCreate} className="p-3 border-b border-zinc-200 flex gap-2 shrink-0">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Ny board..."
            aria-label="Namn på ny board"
            tabIndex={isOpen ? 0 : -1}
            className="flex-1 min-w-0 h-9 px-2.5 rounded-lg border border-zinc-300 bg-zinc-50 text-sm text-zinc-900 placeholder:text-zinc-500"
          />
          <button
            type="submit"
            aria-label="Skapa ny board"
            title="Skapa ny board"
            tabIndex={isOpen ? 0 : -1}
            className="inline-flex shrink-0 items-center justify-center select-none w-9 h-9 rounded-lg border border-transparent bg-teal-700 hover:bg-teal-800 text-white touch-manipulation transition-colors"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
          </button>
        </form>

        <nav aria-label="Lista över boards" className="flex-1 overflow-y-auto p-2 space-y-1 min-h-0">
          {boards.map((board) => {
            const isActive = board.id === activeBoardId;
            const isEditing = editingId === board.id;

            return (
              <div
                key={board.id}
                className={`flex items-center gap-1 px-2 py-1.5 rounded-lg border transition-colors ${
                  isActive
                    ? "bg-teal-50 text-teal-900 border-teal-200"
                    : "hover:bg-zinc-100 text-zinc-800 border-transparent"
                }`}
              >
                {isEditing ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      commitRename(board.id);
                    }}
                    className="flex-1 flex items-center gap-1 min-w-0"
                  >
                    <input
                      autoFocus
                      type="text"
                      value={editingTitle}
                      onChange={(e) => setEditingTitle(e.target.value)}
                      aria-label="Byt namn på board"
                      className="flex-1 min-w-0 h-7 px-2 rounded border border-teal-600 bg-white text-xs text-zinc-900"
                    />
                    <button
                      type="submit"
                      aria-label="Spara nytt namn"
                      className={`${iconBtn} w-7 h-7 text-teal-700 hover:bg-teal-100`}
                    >
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </form>
                ) : (
                  <>
                    <button
                      type="button"
                      tabIndex={isOpen ? 0 : -1}
                      onClick={() => {
                        onSelectBoard(board.id);
                        if (window.innerWidth < 1024) onToggle();
                      }}
                      aria-current={isActive ? "page" : undefined}
                      className="flex-1 min-w-0 text-left text-sm font-medium truncate py-1 select-none"
                    >
                      {board.title}
                    </button>
                    <button
                      type="button"
                      tabIndex={isOpen ? 0 : -1}
                      onClick={() => {
                        setEditingId(board.id);
                        setEditingTitle(board.title);
                      }}
                      aria-label={`Byt namn på ${board.title}`}
                      title="Byt namn"
                      className={`${iconBtn} w-7 h-7 text-zinc-500 hover:bg-zinc-200 hover:text-zinc-900`}
                    >
                      <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      tabIndex={isOpen ? 0 : -1}
                      disabled={boards.length <= 1}
                      onClick={() => onDeleteBoard(board.id)}
                      aria-label={
                        boards.length <= 1
                          ? "Kan inte ta bort den sista boarden"
                          : `Ta bort ${board.title}`
                      }
                      title={
                        boards.length <= 1
                          ? "Minst en board måste finnas kvar"
                          : "Ta bort"
                      }
                      className={`${iconBtn} w-7 h-7 text-zinc-500 hover:bg-red-100 hover:text-red-700 disabled:opacity-35 disabled:pointer-events-none`}
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </>
                )}
              </div>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
