import { useEffect, useState, type ComponentType, type HTMLAttributes } from "react";
import { createPortal } from "react-dom";
import { useKhit } from "./provider";

const selector = '.topbar, .bottom-nav, .dock-lens, .stock-card, .hub-hero, .hub-tile, .hub-cta, .preset-chip, .active-chip, .segment, .social-segment, .ai-periods, .sentiment-control, [data-fluid-surface]';
/** Glisse is loaded only after hydration; routing and text remain ordinary app markup. */
export function GlassMaterial() {
  const { glass } = useKhit();
  const [Material, setMaterial] = useState<ComponentType<HTMLAttributes<HTMLDivElement>> | null>(null);
  const [surfaces, setSurfaces] = useState<Element[]>([]);
  useEffect(() => {
    if (!glass) { setSurfaces([]); return; }
    let cancelled = false;
    void import("glisse").then(module => { if (!cancelled) setMaterial(() => module.Glass); });
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const nodes = Array.from(document.querySelectorAll(selector));
        setSurfaces(previous => previous.length === nodes.length && previous.every((n, i) => n === nodes[i]) ? previous : nodes);
      });
    };
    update();
    const observer = new MutationObserver(update);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => { cancelled = true; observer.disconnect(); cancelAnimationFrame(frame); };
  }, [glass]);
  if (!glass || !Material) return null;
  return <>{surfaces.map((surface, i) => createPortal(<Material className="glass-material-layer" aria-hidden="true"/>, surface, `material-${i}`))}</>;
}