import { useEffect, useState } from "react";
import { surfaceSpringEasing } from "@/lib/khithoon/motion";

/** Retarget from the visible position, including an open/close reversal mid-flight. */
export function useFluidSurface() {
  const [element, setElement] = useState<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!element) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let animation: Animation | undefined;
    const update = () => {
      const current = getComputedStyle(element);
      const from = { opacity: current.opacity, scale: current.scale, translate: current.translate };
      const open = element.dataset["state"] === "open";
      const to = {
        opacity: open ? "1" : "0",
        scale: open ? "1" : current.getPropertyValue("--fluid-hidden-scale").trim() || "0.97",
        translate: open ? "0px 0px" : `${current.getPropertyValue("--fluid-hidden-x").trim() || "0px"} ${current.getPropertyValue("--fluid-hidden-y").trim() || "8px"}`,
      };
      animation?.cancel();
      if (reduced.matches) {
        Object.assign(element.style, to);
        return;
      }
      animation = element.animate([from, to], {
        duration: open ? 460 : 220,
        easing: open ? surfaceSpringEasing : "cubic-bezier(0.16, 1, 0.3, 1)",
        fill: "forwards",
      });
    };
    update();
    const observer = new MutationObserver(update);
    observer.observe(element, { attributes: true, attributeFilter: ["data-state"] });
    reduced.addEventListener("change", update);
    return () => {
      observer.disconnect();
      reduced.removeEventListener("change", update);
      animation?.cancel();
    };
  }, [element]);
  return setElement;
}