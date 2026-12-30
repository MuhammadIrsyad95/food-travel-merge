"use client";

import { useState } from "react";
import { useGame } from "@/store/game";
import { applyOrientation, fullscreenSupported, isInstalled, isTouch, toggleFullscreen, useFullscreen } from "../fullscreen";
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

function Volume({ icon, label, value, muted, set }: { icon: string; label: string; value: number; muted: boolean; set: (value: number) => void }) {
  return (
    <label className={`card flex items-center gap-2 text-sm font-bold ${muted ? "opacity-50" : ""}`}>
      <Icon k={icon} size={24} />
      <span className="w-20 shrink-0">{label}</span>
      <input type="range" min={0} max={100} step={5} value={Math.round(value * 100)} onChange={(e) => set(Number(e.target.value) / 100)} className="min-w-0 flex-1 accent-rose-400" />
      <span className="w-9 text-right text-stone-500">{Math.round(value * 100)}%</span>
    </label>
  );
}

function Display() {
  const active = useFullscreen();
  const { upright, toggleUpright } = useGame();
  const supported = fullscreenSupported();
  const installed = isInstalled() && !active;

  return (
    <>
      {installed ? (
        <p className="card text-sm font-bold">Running as an app, already full screen.</p>
      ) : supported ? (
        <Toggle icon="ui:compass" label="Full screen" on={active} flip={() => void toggleFullscreen().catch(() => {})} />
      ) : (
        <p className="card text-sm">
          <span className="font-bold">Full screen is not available in this browser.</span> To hide the browser bars, use its menu to add the game to your Home Screen, then open it from that icon.
        </p>
      )}
      {isTouch() && (supported || installed) && (
        <Toggle
          icon="ui:restaurant"
          label="Keep upright in full screen"
          on={upright}
          flip={() => {
            toggleUpright();
            applyOrientation();
          }}
        />
      )}
    </>
  );
}

export default function Settings() {
  const { sound, music, musicVolume, sfxVolume, ambienceVolume, quality, stats, toggleSound, toggleMusic, setVolume, setQuality, reset } = useGame();
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="mx-auto h-full max-w-md space-y-3 overflow-y-auto p-4">
      <h2 className="text-lg font-extrabold">Settings</h2>
      <Display />
      <Toggle icon="ui:sound" label="Sound effects" on={sound} flip={toggleSound} />
      <Toggle icon="ui:music" label="Background music" on={music} flip={toggleMusic} />
      <Volume icon="ui:music" label="Music" value={musicVolume} muted={!music} set={(v) => setVolume("musicVolume", v)} />
      <Volume icon="ui:sound" label="Effects" value={sfxVolume} muted={!sound} set={(v) => setVolume("sfxVolume", v)} />
      {/* city ambience is part of the game's sounds, so it follows the sound switch */}
      <Volume icon="ui:sprout" label="Ambience" value={ambienceVolume} muted={!sound} set={(v) => setVolume("ambienceVolume", v)} />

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
