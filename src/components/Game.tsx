"use client";

import { useEffect, useState } from "react";
import { todaysEvent } from "@/game/economy";
import { configureAudio, initAudio, setScene } from "@/game/audio";
import type { Screen } from "@/game/types";
import { useGame } from "@/store/game";
import { useUi } from "@/store/ui";
import { initImmersive } from "./fullscreen";
import { Icon } from "./Icon";
import { goBack, PARENT, TABS, TITLES } from "./nav";
import { needs } from "@/tamagotchi/sim";
import { usePet } from "@/tamagotchi/store";
import Arcade from "./screens/Arcade";
import BoardScreen from "./screens/BoardScreen";
import Collection from "./screens/Collection";
import GameCollection from "./screens/GameCollection";
import Home from "./screens/Home";
import Nostalgia from "./screens/Nostalgia";
import Pet from "./screens/Pet";
import Restaurant from "./screens/Restaurant";
import Rollick from "./screens/Rollick";
import Settings from "./screens/Settings";
import Travel from "./screens/Travel";

const SCREENS: Record<Screen, React.ComponentType> = {
  home: Home,
  board: BoardScreen,
  travel: Travel,
  restaurant: Restaurant,
  collection: Collection,
  games: GameCollection,
  arcade: Arcade,
  pet: Pet,
  nostalgia: Nostalgia,
  rollick: Rollick,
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
  const petCalling = usePet((s) => needs(s.pet, s.pet.lastTick).length > 0);

  useEffect(() => {
    const stopAudio = initAudio();
    let stopImmersive = () => {};
    const follow = () => {
      const game = useGame.getState();
      configureAudio(game);
      setScene(useUi.getState().screen, game.current);
    };
    const unsubscribe: (() => void)[] = [];
    let petClock: ReturnType<typeof setInterval>;
    void Promise.resolve(useGame.persist.rehydrate()).then(async () => {
      // after the merge save, so that milestone rewards land in it
      await usePet.persist.rehydrate();
      usePet.getState().tick();
      petClock = setInterval(() => usePet.getState().tick(), 30_000);
      follow();
      unsubscribe.push(useGame.subscribe(follow), useUi.subscribe(follow));
      stopImmersive = initImmersive();

      // the phone's back button returns to the previous screen instead of leaving the game
      window.history.replaceState({ ...window.history.state, ftm: useUi.getState().screen }, "");
      const record = useUi.subscribe(({ screen }) => {
        const from = window.history.state?.ftm;
        if (from !== screen) window.history.pushState({ ftm: screen, from }, "");
      });
      const back = () => {
        const screen: Screen | undefined = window.history.state?.ftm;
        if (screen && screen !== useUi.getState().screen) useUi.getState().go(screen);
      };
      window.addEventListener("popstate", back);
      unsubscribe.push(record, () => window.removeEventListener("popstate", back));
      setReady(true);
    });
    return () => {
      unsubscribe.forEach((stop) => stop());
      stopAudio();
      stopImmersive();
      clearInterval(petClock);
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

  // a full screen game: no header and no tabs around it
  if (screen === "rollick") {
    return (
      <main className="h-dvh w-full" onContextMenu={(e) => e.preventDefault()}>
        <Rollick />
      </main>
    );
  }

  const Current = SCREENS[screen];
  const play = screen === "board";
  const event = todaysEvent();
  const settings = screen === "settings";
  // the tab a sub-screen sits under stays lit; Settings belongs to none
  const tab = PARENT[screen] ?? screen;
  const sub = settings || screen in PARENT;

  return (
    <main className={`immersive flex h-dvh w-full flex-col ${play ? "play" : ""}`} onContextMenu={(e) => e.preventDefault()}>
      <header className={`flex shrink-0 items-center justify-between gap-2 px-3 ${play ? "py-1" : "py-2"}`}>
        <h1 className={play || sub ? "sr-only" : "min-w-0 text-xs leading-tight font-extrabold text-rose-500 min-[400px]:text-sm sm:text-base"}>Food & Travel Merge</h1>
        {sub && (
          <button type="button" className="back-button" onClick={goBack} aria-label={`Back from ${TITLES[screen]}`}>
            <span aria-hidden>‹</span>
            <span className="truncate">{TITLES[screen]}</span>
          </button>
        )}
        {play && (
          <p className="flex min-w-0 items-center gap-1 text-xs font-bold text-rose-500 wide:flex-col wide:text-center wide:text-[10px]" title={`${event.name}: matching orders pay +50% coins`}>
            <Icon k={event.icon} size={20} />
            <span className="truncate wide:hidden">{event.name}: +50% coins</span>
            <span className="hidden wide:block">+50%</span>
          </p>
        )}
        <div className="flex shrink-0 items-center gap-1 text-sm font-extrabold">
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
          <button type="button" className="gear-button" aria-label="Settings" aria-pressed={settings} onClick={() => (settings ? goBack() : go("settings"))}>
            <Icon k="ui:gear" size={22} />
          </button>
        </div>
      </header>

      <div key={screen} className={`screen-in min-h-0 w-full flex-1 ${screen === "home" ? "mx-auto max-w-5xl" : ""}`}>
        <Current />
      </div>

      <nav aria-label="Main" className={`grid shrink-0 grid-cols-[repeat(3,minmax(0,11rem))] justify-center gap-2 bg-white px-2 pb-[max(0.25rem,env(safe-area-inset-bottom))] shadow-soft ${play ? "rounded-t-2xl pt-0.5" : "rounded-t-3xl pt-1"}`}>
        {TABS.map((n) => (
          <button
            type="button"
            key={n.id}
            onClick={() => go(n.id)}
            aria-current={tab === n.id ? "page" : undefined}
            className={`nav-item relative short:py-0 ${tab === n.id ? "nav-active" : ""}`}
          >
            <Icon k={`ui:${n.icon}`} size={34} className={`nav-icon ${play ? "!h-6 !w-6" : "short:!h-7 short:!w-7"}`} />
            <span className={`w-full truncate text-center text-[10px] font-bold ${play ? "" : "sm:text-xs"}`}>{n.label}</span>
            {n.id === "games" && petCalling && <span className="absolute top-0.5 right-1 h-2.5 w-2.5 animate-pulse rounded-full bg-rose-500" title="Your pet is calling" />}
          </button>
        ))}
      </nav>

      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 top-[calc(3.5rem+env(safe-area-inset-top))] z-50 flex flex-col items-center gap-1">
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
