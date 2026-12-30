"use client";

import { destById } from "@/game/destinations";
import { UPGRADES } from "@/game/economy";
import { useGame, usePlace } from "@/store/game";
import { Icon } from "../Icon";
import { SceneView } from "../SceneView";

export default function Restaurant() {
  const dest = destById(useGame((s) => s.current));
  const coins = useGame((s) => s.coins);
  const place = usePlace();
  const { buyUpgrade, buyDecoration } = useGame.getState();

  return (
    <div className="flex h-full flex-col lg:flex-row">
      <div className="h-[42%] shrink-0 lg:h-full lg:flex-1">
        <SceneView />
      </div>
      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-3 lg:w-96 lg:flex-none">
        <h2 className="font-extrabold">Upgrades · {dest.restaurant}</h2>
        {UPGRADES.map((u) => {
          const level = place.upgrades[u.id] ?? 0;
          const cost = u.costs[level];
          return (
            <div key={u.id} className="card flex items-center gap-2">
              <Icon k={`ui:${u.icon}`} size={44} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold">
                  {u.name} <span className="text-amber-500">{"●".repeat(level)}</span>
                  <span className="text-stone-300">{"●".repeat(u.costs.length - level)}</span>
                </p>
                <p className="text-xs text-stone-500">{u.text}</p>
              </div>
              <button type="button" className="btn btn-primary" disabled={cost === undefined || coins < cost} onClick={() => buyUpgrade(u.id)}>
                {cost === undefined ? (
                  "Max"
                ) : (
                  <span className="flex items-center gap-1">
                    <Icon k="ui:coin" size={18} />
                    {cost}
                  </span>
                )}
              </button>
            </div>
          );
        })}
        <h2 className="pt-2 font-extrabold">Decorations · {dest.theme}</h2>
        <div className="grid grid-cols-2 gap-2">
          {dest.decorations.map((d) => {
            const owned = place.decorations.includes(d.id);
            return (
              <div key={d.id} className="card flex flex-col items-center gap-1 text-center">
                <Icon k={`deco:${d.model}`} size={88} />
                <p className="text-sm font-bold">{d.name}</p>
                <button type="button" className={`btn w-full ${owned ? "btn-soft" : "btn-primary"}`} disabled={owned || coins < d.cost} onClick={() => buyDecoration(d.id)}>
                  <span className="flex items-center justify-center gap-1">
                    <Icon k={owned ? "ui:check" : "ui:coin"} size={18} />
                    {owned ? "Placed" : d.cost}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
