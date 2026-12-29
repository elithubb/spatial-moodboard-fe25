/**
 * Renderar en enskild nod på canvasen (Sticky Note eller Referenskort).
 * Stöder inline-redigering med contentEditable, exakt markörplacering, dragning och radering.
 */

import React from "react";
import { Trash2 } from "lucide-react";
import { CanvasNode, StickyColor } from "../types";

interface CanvasNodeItemProps {
  node: CanvasNode;
  isSelected: boolean;
  onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => void;
  onSelect: () => void;
  onUpdate: (patch: Partial<CanvasNode>) => void;
  onDelete: () => void;
}

// Färgteman för Sticky Notes med god kontrast för WCAG 2.2 AA
const STICKY_STYLES: Record<StickyColor, { header: string; body: string; border: string }> = {
  amber: { header: "bg-amber-200 text-amber-950", body: "bg-amber-50", border: "border-amber-300" },
  emerald: { header: "bg-emerald-200 text-emerald-950", body: "bg-emerald-50", border: "border-emerald-300" },
  sky: { header: "bg-sky-200 text-sky-950", body: "bg-sky-50", border: "border-sky-300" },
  rose: { header: "bg-rose-200 text-rose-950", body: "bg-rose-50", border: "border-rose-300" },
};

export function CanvasNodeItem({
  node,
  isSelected,
  onPointerDown,
  onSelect,
  onUpdate,
  onDelete,
}: CanvasNodeItemProps): React.JSX.Element {
  const ringClass = isSelected ? "ring-2 ring-teal-700 shadow-md" : "shadow-sm";

  // Sticky Note-variant: header + editerbar brödtext via contentEditable
  if (node.kind === "sticky") {
    const theme = STICKY_STYLES[node.color];
    return (
      <article
        tabIndex={0}
        aria-label={`Sticky Note: ${node.title}`}
        onFocus={onSelect}
        onPointerDown={onPointerDown}
        style={{ left: node.x, top: node.y, zIndex: node.zIndex, width: 224 }}
        className={`pointer-events-auto touch-none absolute rounded-xl border overflow-hidden cursor-move transition-shadow ${theme.border} ${theme.body} ${ringClass}`}
      >
        <div className={`flex items-center justify-between gap-2 px-3 py-1.5 ${theme.header}`}>
          <p
            contentEditable
            suppressContentEditableWarning
            role="textbox"
            aria-label="Rubrik för Sticky Note"
            onBlur={(e) => onUpdate({ title: e.currentTarget.textContent ?? "" })}
            className="flex-1 min-w-0 text-xs font-semibold outline-none cursor-move focus:cursor-text select-none focus:select-text truncate"
          >
            {node.title}
          </p>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            aria-label={`Ta bort ${node.title}`}
            title="Ta bort"
            className="inline-flex shrink-0 items-center justify-center w-6 h-6 rounded hover:bg-black/10 select-none"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
        <p
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="true"
          aria-label="Text i Sticky Note"
          onBlur={(e) => onUpdate({ text: e.currentTarget.textContent ?? "" })}
          className="w-full min-h-[72px] p-3 text-xs leading-relaxed text-zinc-900 outline-none cursor-move focus:cursor-text select-none focus:select-text whitespace-pre-wrap break-words"
        >
          {node.text}
        </p>
      </article>
    );
  }

  // Referenskort-variant med neutral bakgrund och separat rubrik/beskrivning
  return (
    <article
      tabIndex={0}
      aria-label={`Referenskort: ${node.title}`}
      onFocus={onSelect}
      onPointerDown={onPointerDown}
      style={{ left: node.x, top: node.y, zIndex: node.zIndex, width: 256 }}
      className={`pointer-events-auto touch-none absolute rounded-xl border border-zinc-300 bg-white overflow-hidden cursor-move transition-shadow ${ringClass}`}
    >
      <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-zinc-200 bg-zinc-100">
        <p
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-label="Rubrik för referenskort"
          onBlur={(e) => onUpdate({ title: e.currentTarget.textContent ?? "" })}
          className="flex-1 min-w-0 text-xs font-semibold text-zinc-900 outline-none cursor-move focus:cursor-text select-none focus:select-text truncate"
        >
          {node.title}
        </p>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          aria-label={`Ta bort ${node.title}`}
          title="Ta bort"
          className="inline-flex shrink-0 items-center justify-center w-6 h-6 rounded text-zinc-600 hover:bg-red-100 hover:text-red-700 select-none"
        >
          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
      <p
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label="Beskrivning i referenskort"
        onBlur={(e) => onUpdate({ subtitle: e.currentTarget.textContent ?? "" })}
        className="w-full min-h-[72px] p-3 text-xs leading-relaxed text-zinc-700 outline-none cursor-move focus:cursor-text select-none focus:select-text whitespace-pre-wrap break-words"
      >
        {node.subtitle}
      </p>
    </article>
  );
}
