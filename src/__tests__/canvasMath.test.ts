/**
 * Vitest-enhetstester för koordinat-, zoom-, pinch- och dragmatematik.
 * Verifierar att koordinatavvikelsen håller sig under 0.01 px över hela intervallet.
 */

import { describe, expect, it } from "vitest";
import {
  clampScale,
  computePinchViewport,
  dragDeltaToWorld,
  getCenteredViewport,
  MAX_SCALE,
  MIN_SCALE,
  screenToWorld,
  worldToScreen,
  zoomAtPoint,
} from "../utils/canvasMath";
import { CanvasNode } from "../types";

/** Tillåten avrundningsmarginal i pixlar för flyttalsberäkningar. */
const EPSILON = 0.01;

describe("canvasMath", () => {
  // Säkerställer att zoomskalan aldrig lämnar det stödda intervallet [0.28, 2.5]
  it("clamps zoom scale strictly within [0.28, 2.5]", () => {
    expect(clampScale(0.05)).toBe(MIN_SCALE);
    expect(clampScale(0.28)).toBe(0.28);
    expect(clampScale(1.23456)).toBe(1.235);
    expect(clampScale(2.5)).toBe(2.5);
    expect(clampScale(4.2)).toBe(MAX_SCALE);
  });

  // Kontrollerar att skärm->värld->skärm inte tappar precision vid olika zoomnivåer
  it("round-trips screen <-> world coordinates with < 0.01 px error", () => {
    const scales = [0.28, 0.5, 0.75, 1, 1.5, 2, 2.5];
    for (const scale of scales) {
      const vp = { panX: -143.5, panY: 87.25, scale };
      const world = screenToWorld(412, 289, vp);
      const back = worldToScreen(world.x, world.y, vp);
      expect(Math.abs(back.x - 412)).toBeLessThan(EPSILON);
      expect(Math.abs(back.y - 289)).toBeLessThan(EPSILON);
    }
  });

  // Punkten under muspekaren ska ligga kvar på samma världskoordinat vid upprepad zoom
  it("keeps cursor world point anchored (< 0.01 px) across cursor-centered zoom", () => {
    let vp = { panX: 40, panY: -20, scale: 1 };
    const cursorX = 520;
    const cursorY = 310;
    const anchorBefore = screenToWorld(cursorX, cursorY, vp);

    for (const delta of [0.2, 0.3, 0.5, 0.5, -0.4, -0.6, -0.8, -0.5]) {
      vp = zoomAtPoint(vp, delta, cursorX, cursorY);
      const anchorAfter = screenToWorld(cursorX, cursorY, vp);
      expect(Math.abs(anchorAfter.x - anchorBefore.x)).toBeLessThan(EPSILON);
      expect(Math.abs(anchorAfter.y - anchorBefore.y)).toBeLessThan(EPSILON);
    }
  });

  // En nod ska följa pekaren 1:1 i skärmpixlar oavsett aktuell zoomnivå
  it("maps pointer drag deltas 1:1 in world space across [0.28, 2.5]", () => {
    const rawDx = 120;
    const rawDy = -64;
    for (const scale of [0.28, 0.6, 1, 1.75, 2.5]) {
      const { dx, dy } = dragDeltaToWorld(rawDx, rawDy, scale);
      expect(Math.abs(dx * scale - rawDx)).toBeLessThan(EPSILON);
      expect(Math.abs(dy * scale - rawDy)).toBeLessThan(EPSILON);
    }
  });

  // Tvåfingers pinch-to-zoom ska hålla mittpunkten mellan fingrarna förankrad
  it("computes pinch-to-zoom keeping the midpoint world coordinate anchored", () => {
    const orig = { scale: 1, panX: 10, panY: 20 };
    const worldBefore = screenToWorld(300, 200, orig);
    const next = computePinchViewport(1, 10, 20, 100, 300, 200, 180, 320, 210);
    const worldAfter = screenToWorld(320, 210, next);
    expect(next.scale).toBe(1.8);
    expect(Math.abs(worldAfter.x - worldBefore.x)).toBeLessThan(EPSILON);
    expect(Math.abs(worldAfter.y - worldBefore.y)).toBeLessThan(EPSILON);
  });

  // Omcentrering ska alltid ge en ändlig viewport inom giltigt zoomintervall
  it("centers viewport within container bounds", () => {
    const nodes: CanvasNode[] = [
      { id: "1", kind: "sticky", x: 48, y: 120, zIndex: 1, color: "amber", title: "A", text: "B" },
    ];
    const vp = getCenteredViewport(nodes, 1280, 720);
    expect(vp.scale).toBeGreaterThanOrEqual(MIN_SCALE);
    expect(vp.scale).toBeLessThanOrEqual(1);
    expect(Number.isFinite(vp.panX)).toBe(true);
    expect(Number.isFinite(vp.panY)).toBe(true);
  });
});
