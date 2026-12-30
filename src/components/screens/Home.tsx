"use client";

import { destById } from "@/game/destinations";
import { DAILY_REWARDS, dayKey, MISSIONS, todaysEvent } from "@/game/economy";
import { useGame, usePlace } from "@/store/game";
import { useUi } from "@/store/ui";
import { Icon } from "../Icon";
import { SceneView } from "../SceneView";

export function MissionList() {
  const place = usePlace();
  const claim = useGame((s) => s.claimMission);
  return (
    <ul className="space-y-2">
      {MISSIONS.map((m) => {
        const value = Math.min(m.goal, m.value(place));
        const claimed = place.claimedMissions.includes(m.id);
        return (
          <li key={m.id} className="flex items-center gap-2 rounded-2xl bg-white/90 p-2 shadow-soft">
            <Icon k={`ui:${m.icon}`} size={40} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold">{m.text}</p>
              <div className="bar">
                <i style={{ width: `${(value / m.goal) * 100}%` }} />
              </div>
              <p className="flex items-center gap-1 text-xs font-semibold text-stone-500">
                {value}/{m.goal} · <Icon k="ui:coin" size={14} />
                {m.coins} <Icon k="ui:star" size={14} />
                {m.stars}
              </p>
            </div>
            <button type="button" className="btn btn-go" disabled={claimed || value < m.goal} onClick={() => claim(m.id)}>
              {claimed ? <Icon k="ui:check" size={22} /> : "Claim"}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/** The rest of the restaurant business, reached from here rather than from the tab bar */
const PLACES = [
  { id: "travel", label: "Travel", icon: "ui:map" },
  { id: "restaurant", label: "Restaurant & decor", icon: "ui:restaurant" },
  { id: "collection", label: "Collection book", icon: "ui:book" },
] as const;

export default function Home() {
  const dest = destById(useGame((s) => s.current));
  const place = usePlace();
  const lastDaily = useGame((s) => s.lastDaily);
  const dailyCount = useGame((s) => s.dailyCount);
  const claimDaily = useGame((s) => s.claimDaily);
  const go = useUi((s) => s.go);
  const event = todaysEvent();
  const dailyReady = lastDaily !== dayKey();

  return (
    <div className="h-full overflow-y-auto">
      <div className="relative h-[52%] min-h-64">
        <SceneView />
        <div className="pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 rounded-full bg-white/90 px-4 py-1 text-center shadow-soft">
          <p className="flex items-center justify-center gap-1 text-sm font-extrabold whitespace-nowrap">
            <Icon k={`city:${dest.id}`} size={26} />
            {dest.restaurant}
          </p>
          <p className="text-[11px] whitespace-nowrap text-stone-500">
            {dest.city}, {dest.country}
          </p>
        </div>
      </div>
      <div className="mx-auto max-w-xl space-y-2 p-3">
        <button type="button" className="btn btn-primary w-full !py-3 text-lg" onClick={() => go("board")}>
          <span className="flex items-center justify-center gap-2">
            <Icon k="ui:kitchen" size={34} /> Open the kitchen
          </span>
        </button>
        <div className="grid grid-cols-3 gap-2">
          {PLACES.map((p) => (
            <button type="button" key={p.id} className="card flex min-w-0 flex-col items-center text-center" onClick={() => go(p.id)}>
              <Icon k={p.icon} size={48} />
              <span className="text-xs leading-tight font-bold">{p.label}</span>
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className="card text-left disabled:opacity-60" disabled={!dailyReady} onClick={claimDaily}>
            <p className="flex items-center gap-1 font-bold">
              <Icon k="ui:gift" size={30} /> Daily gift
            </p>
            <p className="text-xs text-stone-500">
              {dailyReady ? `Tap for ${DAILY_REWARDS[dailyCount % DAILY_REWARDS.length]} coins` : "Collected. See you next time!"}
            </p>
          </button>
          <button type="button" className="card text-left" onClick={() => go("board")}>
            <p className="flex items-center gap-1 font-bold">
              <Icon k={event.icon} size={30} /> Today
            </p>
            <p className="text-xs text-stone-500">{event.name}: +50% coins</p>
          </button>
        </div>
        <h2 className="pt-1 font-extrabold">
          {dest.city} missions <span className="text-xs font-semibold text-stone-500">· {place.served} orders served</span>
        </h2>
        <MissionList />
      </div>
    </div>
  );
}
