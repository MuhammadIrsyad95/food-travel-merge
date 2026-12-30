"use client";

import { CHAINS, maxLevel } from "@/game/chains";
import { DESTINATIONS } from "@/game/destinations";
import { useGame } from "@/store/game";
import { useUi } from "@/store/ui";
import { foodKey, Icon } from "../Icon";

export default function Travel() {
  const { current, unlocked, stars, coins } = useGame();
  const { travel, unlock } = useGame.getState();
  const go = useUi((s) => s.go);
  // Cities open in order, one after the other
  const nextId = DESTINATIONS.find((d) => !unlocked.includes(d.id))?.id;

  const visit = (id: (typeof DESTINATIONS)[number]["id"]) => {
    travel(id);
    go("home");
  };

  return (
    <div className="mx-auto h-full max-w-2xl space-y-3 overflow-y-auto p-3">
      <div className="relative aspect-[16/10] overflow-hidden rounded-3xl border-4 border-white bg-[#bfe4f3] shadow-soft">
        <svg viewBox="0 0 100 62.5" className="absolute inset-0 h-full w-full" aria-hidden>
          <g fill="#c8e6b8" stroke="#a9d199" strokeWidth=".6">
            <path d="M6 12q8-8 18-4t12 6q-4 8-10 10t-6 8q-8-2-8-8T6 12z" />
            <path d="M26 36q9-1 10 6t-6 16q-7-6-6-12t2-10z" />
            <path d="M42 12q8-6 16-2t2 10q-8 4-12 2t-6-10z" />
            <path d="M44 25q12-3 14 7t-6 18q-8-4-8-12t0-13z" />
            <path d="M59 9q18-6 32 4t-3 18q-6 8-14 4t-13-9q-6-8-2-17z" />
            <path d="M79 45q10-3 13 4t-7 8q-8-2-6-12z" />
          </g>
          <polyline
            points={DESTINATIONS.map((d) => `${d.map.x},${d.map.y * 0.625}`).join(" ")}
            fill="none"
            stroke="#e8788f"
            strokeWidth=".45"
            strokeDasharray="1.4 1.2"
          />
        </svg>
        {DESTINATIONS.map((d) => {
          const open = unlocked.includes(d.id);
          return (
            <button
              type="button"
              key={d.id}
              disabled={!open}
              onClick={() => visit(d.id)}
              aria-label={`${d.city}${open ? "" : " (locked)"}`}
              style={{ left: `${d.map.x}%`, top: `${d.map.y}%` }}
              className={`absolute flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white shadow-md ${
                current === d.id ? "pulse bg-rose-400" : open ? "bg-white" : "bg-stone-100"
              }`}
            >
              <Icon k={open ? `city:${d.id}` : "ui:lock"} size={30} />
            </button>
          );
        })}
      </div>

      {DESTINATIONS.map((d) => {
        const open = unlocked.includes(d.id);
        const affordable = d.id === nextId && stars >= d.stars && coins >= d.cost;
        return (
          <article key={d.id} className="card flex items-center gap-3" style={{ borderLeft: `8px solid ${d.colors.accent}` }}>
            <span className="flex shrink-0 items-center justify-center rounded-2xl p-1" style={{ background: d.colors.sky }}>
              <Icon k={`city:${d.id}`} size={68} alt={`${d.city} landmark`} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-extrabold">
                {d.city}, {d.country}
              </p>
              <p className="text-xs text-stone-500">{d.blurb}</p>
              <p className="flex items-center gap-1 text-xs font-semibold text-stone-500">
                <Icon k={foodKey(`${d.id}-dish`, maxLevel(`${d.id}-dish`))} size={30} />
                <Icon k={foodKey(`${d.id}-drink`, maxLevel(`${d.id}-drink`))} size={30} />
                {CHAINS[`${d.id}-dish`].name} · {CHAINS[`${d.id}-drink`].name}
              </p>
              {!open && (
                <p className="flex items-center gap-1 text-xs font-bold text-amber-600">
                  <Icon k="ui:star" size={15} /> {Math.min(stars, d.stars)}/{d.stars} · <Icon k="ui:coin" size={15} /> {d.cost}
                </p>
              )}
            </div>
            {open ? (
              <button type="button" className={`btn ${current === d.id ? "btn-soft" : "btn-go"}`} onClick={() => visit(d.id)}>
                {current === d.id ? "Here" : "Visit"}
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary"
                disabled={!affordable}
                onClick={() => {
                  unlock(d.id);
                  go("home");
                }}
              >
                {d.id === nextId ? "Unlock" : "Later"}
              </button>
            )}
          </article>
        );
      })}
    </div>
  );
}
