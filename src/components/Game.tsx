"use client";

import { useEffect, useState } from "react";
import { audioSettings, setMusic } from "@/game/audio";
import type { Screen } from "@/game/types";
import { useGame } from "@/store/game";
import { useUi } from "@/store/ui";
import { Icon } from "./Icon";
import BoardScreen from "./screens/BoardScreen";
import Collection from "./screens/Collection";
import Home from "./screens/Home";
import Restaurant from "./screens/Restaurant";
import Settings from "./screens/Settings";
import Travel from "./screens/Travel";

const NAV: { id: Screen; label: string; icon: string }[] = [
  { id: "home", label: "Home", icon: "home" },
  { id: "board", label: "Merge", icon: "merge" },
  { id: "travel", label: "Travel", icon: "map" },
  { id: "restaurant", label: "Restaurant", icon: "restaurant" },
  { id: "collection", label: "Collection", icon: "book" },
  { id: "settings", label: "Settings", icon: "gear" },
];

const SCREENS: Record<Screen, React.ComponentType> = {
  home: Home,
  board: BoardScreen,
  travel: Travel,
  restaurant: Restaurant,
  collection: Collection,
  settings: Settings,
};

function Confetti() {
  const celebrate = useUi((s) => s.celebrate);
  if (!celebrate) return null;
  const colors = ["#ff7b93", "#ffd166", "#6fd3a8", "#7ec8ff", "#c8a2ff"];
  return (
    <div key={celebrate} aria-hidden className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
      {Array.from({ length: 36 }, (_, i) => (
        <i
          key={i}
          className="confetti"
          style={{ left: `${(i * 37) % 100}%`, background: colors[i % colors.length], animationDelay: `${(i % 9) * 0.05}s` }}
        />
      ))}
    </div>
  );
}

/** Coins that arc up to the wallet whenever something good happens. */
function CoinShower() {
  const celebrate = useUi((s) => s.celebrate);
  if (!celebrate) return null;
  return (
    <div key={celebrate} aria-hidden className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {Array.from({ length: 7 }, (_, i) => (
        <span key={i} className="coin-fly" style={{ animationDelay: `${i * 0.07}s`, "--x": `${(i - 3) * 26}px` } as React.CSSProperties}>
          <Icon k="ui:coin" size={30} />
        </span>
      ))}
    </div>
  );
}

function RewardDialog() {
  const reward = useUi((s) => s.reward);
  const close = useUi((s) => s.showReward);
  if (!reward) return null;
  return (
    <div className="fade-in fixed inset-0 z-40 flex items-center justify-center bg-[#5b3550]/45 p-6 backdrop-blur-sm" onClick={() => close(null)}>
      <div role="dialog" aria-modal="true" aria-label={reward.title} className="reward-card" onClick={(e) => e.stopPropagation()}>
        <div className="reward-rays" aria-hidden />
        <span className="reward-icon">
          <Icon k={reward.icon} size={150} />
        </span>
        <h2 className="relative text-xl font-extrabold text-rose-500">{reward.title}</h2>
        <p className="relative text-sm font-semibold text-stone-500">{reward.text}</p>
        <button type="button" autoFocus className="btn btn-primary relative mt-2 w-full !py-2.5" onClick={() => close(null)}>
          Lovely!
        </button>
      </div>
    </div>
  );
}

export default function Game() {
  const [ready, setReady] = useState(false);
  const screen = useUi((s) => s.screen);
  const go = useUi((s) => s.go);
  const toasts = useUi((s) => s.toasts);
  const coins = useGame((s) => s.coins);
  const stars = useGame((s) => s.stars);

  useEffect(() => {
    let unlisten = () => {};
    void Promise.resolve(useGame.persist.rehydrate()).then(() => {
      const { sound, music } = useGame.getState();
      audioSettings.sound = sound;
      // Browsers only allow audio after the first interaction
      if (music) {
        const start = () => setMusic(useGame.getState().music);
        window.addEventListener("pointerdown", start, { once: true });
        unlisten = () => window.removeEventListener("pointerdown", start);
      }
      setReady(true);
    });
    return () => {
      unlisten();
      setMusic(false);
    };
  }, []);

  if (!ready) {
    return (
      <main className="flex h-dvh flex-col items-center justify-center gap-2">
        <span className="bubble">
          <Icon k="food:bakery:3" size={120} />
        </span>
        <p className="font-extrabold text-rose-500">Food & Travel Merge</p>
      </main>
    );
  }

  const Current = SCREENS[screen];
  const wide = screen === "home" || screen === "restaurant" || screen === "board";

  return (
    <main className={`mx-auto flex h-dvh flex-col ${wide ? "max-w-5xl" : "max-w-2xl"}`}>
      <header className="flex shrink-0 items-center justify-between gap-2 px-3 py-2">
        <h1 className="truncate text-sm font-extrabold text-rose-500 sm:text-base">Food & Travel Merge</h1>
        <div className="flex shrink-0 gap-1 text-sm font-extrabold">
          <span className="pill" title="Coins">
            <Icon k="ui:coin" size={24} />
            <span key={coins} className="merge-pop inline-block">{coins}</span>
          </span>
          <span className="pill" title="Stars">
            <Icon k="ui:star" size={24} />
            <span key={stars} className="merge-pop inline-block">{stars}</span>
          </span>
          <span className="pill" title="Unlimited energy">
            <Icon k="ui:bolt" size={22} />∞
          </span>
        </div>
      </header>

      <div key={screen} className="screen-in min-h-0 flex-1">
        <Current />
      </div>

      <nav aria-label="Main" className="grid shrink-0 grid-cols-6 gap-1 rounded-t-3xl bg-white px-1 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] shadow-soft">
        {NAV.map((n) => (
          <button
            type="button"
            key={n.id}
            onClick={() => go(n.id)}
            aria-current={screen === n.id ? "page" : undefined}
            className={`nav-item short:py-0 ${screen === n.id ? "nav-active" : ""}`}
          >
            <Icon k={`ui:${n.icon}`} size={34} className="nav-icon short:!h-7 short:!w-7" />
            <span className="w-full truncate text-center text-[10px] font-bold">{n.label}</span>
          </button>
        ))}
      </nav>

      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 top-14 z-50 flex flex-col items-center gap-1">
        {toasts.map((t) => (
          <div key={t.id} className="toast flex items-center gap-1 rounded-full bg-white py-1 pr-4 pl-2 text-sm font-bold shadow-soft">
            <Icon k={t.icon} size={28} /> {t.text}
          </div>
        ))}
      </div>
      <Confetti />
      <CoinShower />
      <RewardDialog />
    </main>
  );
}
