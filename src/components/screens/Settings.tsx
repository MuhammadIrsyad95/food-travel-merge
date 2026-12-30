"use client";

import { useState } from "react";
import { useGame } from "@/store/game";
import { Icon } from "../Icon";

function Toggle({ icon, label, on, flip }: { icon: string; label: string; on: boolean; flip: () => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={flip} className="card flex w-full items-center justify-between !py-4 font-bold">
      <span className="flex items-center gap-2">
        <Icon k={icon} size={32} />
        {label}
      </span>
      <span className={`flex h-7 w-12 rounded-full p-1 transition-colors ${on ? "justify-end bg-emerald-400" : "bg-stone-300"}`}>
        <span className="h-5 w-5 rounded-full bg-white shadow" />
      </span>
    </button>
  );
}

export default function Settings() {
  const { sound, music, quality, stats, toggleSound, toggleMusic, setQuality, reset } = useGame();
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="mx-auto h-full max-w-md space-y-3 overflow-y-auto p-4">
      <h2 className="text-lg font-extrabold">Settings</h2>
      <Toggle icon="ui:sound" label="Sound effects" on={sound} flip={toggleSound} />
      <Toggle icon="ui:music" label="Background music" on={music} flip={toggleMusic} />

      <fieldset className="card">
        <legend className="sr-only">Graphics quality</legend>
        <p className="pb-2 font-bold">Graphics</p>
        <div className="flex gap-1">
          {(["auto", "high", "low"] as const).map((q) => (
            <button type="button" key={q} aria-pressed={quality === q} onClick={() => setQuality(q)} className={`btn flex-1 capitalize ${quality === q ? "btn-primary" : "btn-soft"}`}>
              {q === "low" ? "Battery saver" : q}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="card text-sm">
        <p className="flex items-center gap-1 font-bold">
          <Icon k="ui:bolt" size={22} /> Energy: unlimited
        </p>
        <p className="text-stone-500">No timers, no purchases, no ads. Your progress saves automatically on this device.</p>
      </div>
      <div className="card grid grid-cols-2 gap-1 text-sm text-stone-600">
        <span>Items made: {stats.generated}</span>
        <span>Merges: {stats.merges}</span>
        <span>Orders served: {stats.served}</span>
        <span>Coins earned: {stats.coinsEarned}</span>
      </div>

      {confirming ? (
        <div role="alertdialog" aria-label="Confirm reset" className="card space-y-2 border-2 border-rose-300">
          <p className="font-bold">Start over from Paris?</p>
          <p className="text-sm text-stone-500">All coins, stars, cities and decorations will be erased. This cannot be undone.</p>
          <div className="flex gap-2">
            <button type="button" className="btn btn-soft flex-1" onClick={() => setConfirming(false)}>
              Keep my game
            </button>
            <button
              type="button"
              className="btn flex-1 bg-rose-500 text-white"
              onClick={() => {
                reset();
                setConfirming(false);
              }}
            >
              Erase and restart
            </button>
          </div>
        </div>
      ) : (
        <button type="button" className="btn btn-soft w-full !py-3 text-rose-500" onClick={() => setConfirming(true)}>
          Reset game
        </button>
      )}
    </div>
  );
}
