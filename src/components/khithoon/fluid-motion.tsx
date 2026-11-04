import { useEffect } from "react";
import { springEasing } from "@/lib/khithoon/motion";

export function FluidMotion() {
  useEffect(() => {
    document.documentElement.style.setProperty("--motion-spring", springEasing);
    return () => { document.documentElement.style.removeProperty("--motion-spring"); };
  }, []);
  return null;
}