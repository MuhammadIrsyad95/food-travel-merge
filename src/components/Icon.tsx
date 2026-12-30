"use client";

import { memo, useEffect, useState } from "react";
import { cachedThumbnail, requestThumbnail } from "@/assets/thumbnails";
import { getItem } from "@/game/chains";
import { destById } from "@/game/destinations";
import type { DestinationId } from "@/game/types";

interface Props {
  /** model key, see src/assets/registry.ts */
  k: string;
  size?: number;
  className?: string;
  alt?: string;
}

/** A rendered 3D model used as an image. */
export const Icon = memo(function Icon({ k, size = 24, className = "", alt = "" }: Props) {
  const [loaded, setLoaded] = useState<{ key: string; url: string }>();
  const url = cachedThumbnail(k) ?? (loaded?.key === k ? loaded.url : undefined);

  useEffect(() => {
    if (cachedThumbnail(k) !== undefined) return;
    return requestThumbnail(k, (next) => setLoaded({ key: k, url: next }));
  }, [k]);

  const style = { width: size, height: size };
  if (url === "") {
    return (
      <span style={{ ...style, fontSize: size * 0.45 }} className={`inline-flex shrink-0 items-center justify-center rounded-full bg-rose-200 font-bold ${className}`}>
        {fallbackText(k)}
      </span>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return url ? <img src={url} alt={alt} draggable={false} style={style} className={`inline-block shrink-0 ${className}`} /> : <span style={style} className={`inline-block shrink-0 ${className}`} />;
});

/** One letter standing in for a model that cannot be drawn. */
function fallbackText(k: string) {
  const [kind, a, b] = k.split(":");
  const name = kind === "food" ? getItem(a, Number(b)).name : kind === "person" ? destById(a as DestinationId).customers[Number(b)].name : a;
  return name.charAt(0).toUpperCase();
}

export const foodKey = (chain: string, level: number) => `food:${chain}:${level}`;
