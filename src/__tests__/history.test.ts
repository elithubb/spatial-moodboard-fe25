/**
 * Vitest-enhetstester för Undo/Redo-historikstacken.
 * Verifierar tomt läge, ångra/gör om, grenrensning och maxgränsen på 40 steg.
 */

import { describe, expect, it } from "vitest";
import {
  createEmptyHistory,
  MAX_HISTORY,
  pushHistory,
  redoHistory,
  undoHistory,
} from "../utils/history";
import { CanvasNode } from "../types";

const makeNote = (id: string, title = id): CanvasNode[] => [
  { id, kind: "sticky", x: 0, y: 0, zIndex: 1, color: "amber", title, text: "" },
];

describe("history", () => {
  // Ångra/gör om på en tom stack ska returnera null utan att krascha
  it("returns null when undoing or redoing on empty stacks", () => {
    const empty = createEmptyHistory();
    expect(undoHistory(empty, makeNote("a"))).toBeNull();
    expect(redoHistory(empty, makeNote("a"))).toBeNull();
  });

  // Verifierar att noder återställs exakt vid både ångra och gör om
  it("undoes and redoes snapshots cleanly", () => {
    let hist = createEmptyHistory();
    const s0 = makeNote("0");
    const s1 = makeNote("1");
    const s2 = makeNote("2");

    hist = pushHistory(hist, s0);
    hist = pushHistory(hist, s1);

    const undone = undoHistory(hist, s2);
    expect(undone?.nextNodes).toEqual(s1);
    expect(undone?.nextHistory.past).toHaveLength(1);
    expect(undone?.nextHistory.future).toHaveLength(1);

    const redone = redoHistory(undone!.nextHistory, undone!.nextNodes);
    expect(redone?.nextNodes).toEqual(s2);
    expect(redone?.nextHistory.past).toHaveLength(2);
    expect(redone?.nextHistory.future).toHaveLength(0);
  });

  // En ny ändring efter ångra ska rensa tidigare redo-gren så historiken förblir linjär
  it("clears redo branch when pushing a new snapshot after undo", () => {
    let hist = createEmptyHistory();
    hist = pushHistory(hist, makeNote("0"));
    const undone = undoHistory(hist, makeNote("1"))!;
    expect(undone.nextHistory.future).toHaveLength(1);

    const branched = pushHistory(undone.nextHistory, makeNote("2"));
    expect(branched.future).toHaveLength(0);
  });

  // Äldsta snapshots ska rensas när historiken passerar maxgränsen (MAX_HISTORY)
  it("caps history length at MAX_HISTORY", () => {
    let hist = createEmptyHistory();
    for (let i = 0; i < MAX_HISTORY + 15; i += 1) {
      hist = pushHistory(hist, makeNote(String(i)));
    }
    expect(hist.past).toHaveLength(MAX_HISTORY);
    expect(hist.past[0][0].id).toBe("15");
    expect(hist.past[MAX_HISTORY - 1][0].id).toBe(String(MAX_HISTORY + 14));
  });
});
