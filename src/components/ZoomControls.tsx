/**
 * Zoomkontroller nere till höger (zooma ut, visa/återställ procent, zooma in).
 * Ger fullt tangentbords- och knappalternativ till mushjul och pinch-gester.
 */

import React from "react";
import { ZoomIn, ZoomOut } from "lucide-react";

interface ZoomControlsProps {
  scale: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
}

export function ZoomControls({
  scale,
  onZoomIn,
  onZoomOut,
  onResetZoom,
}: ZoomControlsProps): React.JSX.Element {
  return (
    <div
      role="group"
      aria-label="Zoomkontroller"
      className="absolute bottom-4 right-4 z-30 flex items-center gap-1 px-2 py-1.5 rounded-xl border border-zinc-200 bg-white/95 shadow-sm backdrop-blur"
    >
      <button
        type="button"
        onClick={onZoomOut}
        aria-label="Zooma ut"
        title="Zooma ut"
        className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900"
      >
        <ZoomOut className="w-4 h-4" aria-hidden="true" />
      </button>

      {/* Fast minsta bredd och tabular-nums hindrar knappen från att hoppa när procenten ändras */}
      <button
        type="button"
        onClick={onResetZoom}
        aria-label={`Återställ zoom, nuvarande zoom ${Math.round(scale * 100)} procent`}
        title="Återställ zoom (Ctrl+0)"
        className="min-w-[52px] h-8 px-2 rounded-lg text-xs font-mono tabular-nums font-medium text-zinc-800 hover:bg-zinc-100"
      >
        {Math.round(scale * 100)}%
      </button>

      <button
        type="button"
        onClick={onZoomIn}
        aria-label="Zooma in"
        title="Zooma in"
        className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900"
      >
        <ZoomIn className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  );
}
