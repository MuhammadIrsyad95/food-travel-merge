"use client";

import { useState } from "react";
import { CHAINS, itemKey, TOTAL_ITEMS } from "@/game/chains";
import { DESTINATIONS } from "@/game/destinations";
import { ACHIEVEMENTS } from "@/game/economy";
import { snapshot, useGame } from "@/store/game";
import { foodKey, Icon } from "../Icon";

const TABS = ["Food book", "Friends", "Awards"] as const;

export default function Collection() {
  const state = useGame();
  const [tab, setTab] = useState<(typeof TABS)[number]>("Food book");
  const progress = snapshot(state);

  return (
    <div className="mx-auto h-full max-w-2xl space-y-2 overflow-y-auto p-3">
      <div className="flex gap-1 rounded-full bg-white/70 p-1">
        {TABS.map((t) => (
          <button type="button" key={t} onClick={() => setTab(t)} className={`flex-1 rounded-full py-2 text-sm font-bold ${tab === t ? "bg-rose-400 text-white" : "text-stone-500"}`}>
            {t}
          </button>
        ))}
      </div>

      {tab === "Food book" && (
        <>
          <p className="text-center text-sm font-bold text-stone-500">
            {state.discovered.length} / {TOTAL_ITEMS} discovered
          </p>
          <div className="bar">
            <i style={{ width: `${(state.discovered.length / TOTAL_ITEMS) * 100}%` }} />
          </div>
          {Object.values(CHAINS).map((chain) => (
            <section key={chain.id} className="card">
              <h3 className="text-sm font-extrabold">{chain.name}</h3>
              <div className="grid grid-cols-6 gap-1 pt-1">
                {chain.items.map((item, i) => {
                  const known = state.discovered.includes(itemKey(chain.id, i + 1));
                  return (
                    <div key={item.name} className="rounded-xl p-1 text-center" style={{ background: known ? chain.color : "#eee9e4" }}>
                      <div className="flex justify-center">
                        {known ? <Icon k={foodKey(chain.id, i + 1)} size={52} alt={item.name} /> : <Icon k={foodKey(chain.id, i + 1)} size={52} className="unknown" />}
                      </div>
                      <div className="text-[9px] leading-tight font-semibold text-stone-600">{known ? item.name : `Level ${i + 1}`}</div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </>
      )}

      {tab === "Friends" &&
        DESTINATIONS.map((d) => (
          <section key={d.id} className="card">
            <h3 className="flex items-center gap-1 text-sm font-extrabold">
              <Icon k={`city:${d.id}`} size={28} /> {d.city}
            </h3>
            {state.unlocked.includes(d.id) ? (
              <div className="grid grid-cols-3 gap-2 pt-1">
                {d.customers.map((c, i) => (
                  <figure key={c.name} className="flex flex-col items-center text-center">
                    <span className="portrait">
                      <Icon k={`person:${d.id}:${i}:happy`} size={92} className="portrait-img" alt={c.name} />
                    </span>
                    <figcaption className="text-xs font-bold">{c.name}</figcaption>
                    <p className="text-[10px] text-stone-500">“{c.line}”</p>
                  </figure>
                ))}
              </div>
            ) : (
              <p className="text-xs text-stone-500">Travel here to meet the locals.</p>
            )}
          </section>
        ))}

      {tab === "Awards" &&
        ACHIEVEMENTS.map((a) => {
          const value = Math.min(a.goal, a.value(progress));
          const claimed = state.claimedAchievements.includes(a.id);
          return (
            <div key={a.id} className="card flex items-center gap-2">
              <Icon k={`ui:${a.icon}`} size={44} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold">{a.name}</p>
                <div className="bar">
                  <i style={{ width: `${(value / a.goal) * 100}%` }} />
                </div>
                <p className="flex items-center gap-1 text-xs font-semibold text-stone-500">
                  {value}/{a.goal} · <Icon k="ui:coin" size={14} />
                  {a.coins}
                </p>
              </div>
              <button type="button" className="btn btn-go" disabled={claimed || value < a.goal} onClick={() => state.claimAchievement(a.id)}>
                {claimed ? <Icon k="ui:check" size={22} /> : "Claim"}
              </button>
            </div>
          );
        })}
    </div>
  );
}
