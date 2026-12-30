"use client";

import { useMemo } from "react";
import { useGame } from "@/store/game";

/** "auto" drops to the light renderer on devices with little memory or few cores. */
export function useLowQuality() {
  const quality = useGame((s) => s.quality);
  return useMemo(() => {
    if (quality !== "auto") return quality === "low";
    const nav = navigator as Navigator & { deviceMemory?: number };
    return (nav.deviceMemory ?? 8) <= 3 || (nav.hardwareConcurrency ?? 8) <= 4;
  }, [quality]);
}

let webgl: boolean | undefined;

/** False on the rare device or browser that cannot draw 3D. Client only. */
export function hasWebGL() {
  if (webgl === undefined) {
    const canvas = document.createElement("canvas");
    webgl = !!(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  }
  return webgl;
}
