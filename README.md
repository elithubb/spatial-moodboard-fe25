# Spatial Moodboard — 2D Canvas (Examensarbete FE25)

![Spatial Moodboard förhandsvisning](demo/thumbnail.png)

Ett klientsidebaserat, responsivt 2D-canvas byggt med **React**, **TypeScript** och **Pointer Events** för att jämföra interaktionseffektivitet, tangentbordsstyrning och tillgänglighet (WCAG 2.2 AA) mot FigJam.

## Funktioner
- Oändligt 2D-canvas med **cursor-centrerad zoom** (`0.28x–2.5x`) och **1:1-dragning** över hela zoomintervallet
- **Pointer Events** (`setPointerCapture` + `touch-action: none`) för panorering och pinch-to-zoom på mobil/pekplatta
- Två nodtyper: **Sticky Notes** och **Reference Cards** med `contentEditable` och separation mellan drag (`>= 5 px`) och textklick (`< 5 px`)
- **Multi-board** med URL-routing (`?board=<uuid>` via History API `pushState` / `popstate`)
- **Undo / Redo** (`Ctrl+Z` / `Ctrl+Shift+Z`) och **omcentrering** (`Ctrl+0`)
- Full tangentbordsstyrning (`Tab`, `Enter`, piltangenter för flytt, `Delete`)
- Lokal lagring i `localStorage` med JSON-export *(obs: ingen backend eller kryptering)*

## Teknikstack
- React 18 · TypeScript (strikt läge) · Vite 5 · Tailwind CSS · Vitest · Lucide Icons

## Kom igång
```bash
npm install
npm run dev      # Starta utvecklingsserver
npm test         # Kör Vitest-enhetstester
npm run build    # Produktionsbygge
```

## Kvalitet & mätresultat (29 december 2026)
- **Vitest:** `10/10` godkända tester (`canvasMath` & `history`, fel `< 0.01 px`)
- **Lighthouse (produktionsbygge):** Performance **`100`** · Accessibility **`100`** · Best Practices **`96`** · SEO **`100`**
- **Deque `axe-core` (`4.14.1` CLI):** **`0 violations found`** (`wcag2a`, `wcag2aa`, `wcag21aa`, `wcag22aa`)
