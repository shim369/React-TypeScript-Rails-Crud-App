import type { RefObject } from "react";
import { useEffect } from "react";
import { prefersReducedMotion } from "../lib/motion";

/** Moves the `[data-depth]` layers inside the element gently against the mouse. */
export function useParallax(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = ref.current;
    if (!root || prefersReducedMotion() || window.matchMedia("(hover: none)").matches) return;

    const layers = [...root.querySelectorAll<HTMLElement>("[data-depth]")];
    let targetX = 0;
    let targetY = 0;
    let x = 0;
    let y = 0;
    let frame: number | null = null;

    const tick = () => {
      x += (targetX - x) * 0.08;
      y += (targetY - y) * 0.08;
      for (const layer of layers) {
        const depth = Number(layer.dataset.depth);
        layer.style.transform = `translate3d(${x * depth}px, ${y * depth}px, 0)`;
      }
      const moving = Math.abs(targetX - x) + Math.abs(targetY - y) > 0.001;
      frame = moving ? requestAnimationFrame(tick) : null;
    };
    const onMove = (event: MouseEvent) => {
      const rect = root.getBoundingClientRect();
      targetX = 0.5 - (event.clientX - rect.left) / rect.width;
      targetY = 0.5 - (event.clientY - rect.top) / rect.height;
      frame ??= requestAnimationFrame(tick);
    };
    const onLeave = () => {
      targetX = 0;
      targetY = 0;
      frame ??= requestAnimationFrame(tick);
    };

    root.addEventListener("mousemove", onMove);
    root.addEventListener("mouseleave", onLeave);
    return () => {
      root.removeEventListener("mousemove", onMove);
      root.removeEventListener("mouseleave", onLeave);
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, [ref]);
}
