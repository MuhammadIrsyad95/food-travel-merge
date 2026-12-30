/**
 * Full screen and upright orientation, wherever the browser offers them. Client only.
 * Older iPad Safari knows the Fullscreen API only by its webkit names.
 */
import { useEffect, useState } from "react";
import { useGame } from "@/store/game";

type Doc = Document & { webkitFullscreenEnabled?: boolean; webkitFullscreenElement?: Element; webkitExitFullscreen?: () => void };
type Root = HTMLElement & { webkitRequestFullscreen?: () => void };

const EVENTS = ["fullscreenchange", "webkitfullscreenchange"];

export function fullscreenSupported() {
  const doc = document as Doc;
  const root = document.documentElement as Root;
  return !!(doc.fullscreenEnabled ?? doc.webkitFullscreenEnabled) && !!(root.requestFullscreen || root.webkitRequestFullscreen);
}

const isFullscreen = () => !!(document.fullscreenElement ?? (document as Doc).webkitFullscreenElement);

/** Opened from the home screen icon, so there is no browser chrome to begin with. */
export const isInstalled = () =>
  window.matchMedia("(display-mode: fullscreen), (display-mode: standalone)").matches || !!(navigator as Navigator & { standalone?: boolean }).standalone;

export const isTouch = () => window.matchMedia("(pointer: coarse)").matches;

/** Must be called straight from a tap or click, or the browser refuses. */
export async function toggleFullscreen() {
  const doc = document as Doc;
  const root = document.documentElement as Root;
  if (isFullscreen()) {
    if (doc.exitFullscreen) await doc.exitFullscreen();
    else doc.webkitExitFullscreen?.();
  } else if (root.requestFullscreen) await root.requestFullscreen({ navigationUI: "hide" });
  else root.webkitRequestFullscreen?.();
}

/** Holds a touch device upright if asked to. Browsers only allow this in full screen or as an app. */
export function applyOrientation() {
  const orientation = window.screen.orientation as (ScreenOrientation & { lock?: (to: string) => Promise<void> }) | undefined;
  if (!orientation || !isTouch()) return;
  const immersive = isFullscreen() || isInstalled();
  // isInstalled() also matches the full screen display mode, so this covers both
  if (immersive && useGame.getState().upright) orientation.lock?.("portrait").catch(() => {});
  else if (immersive) orientation.unlock?.();
}

/** Re-applies the orientation whenever full screen starts. Returns a cleanup. */
export function initImmersive() {
  applyOrientation();
  EVENTS.forEach((type) => document.addEventListener(type, applyOrientation));
  return () => EVENTS.forEach((type) => document.removeEventListener(type, applyOrientation));
}

export function useFullscreen() {
  const [active, setActive] = useState(isFullscreen);
  useEffect(() => {
    const changed = () => setActive(isFullscreen());
    EVENTS.forEach((type) => document.addEventListener(type, changed));
    return () => EVENTS.forEach((type) => document.removeEventListener(type, changed));
  }, []);
  return active;
}
