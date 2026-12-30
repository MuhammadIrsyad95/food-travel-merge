"use client";

import { CHAINS, getItem, maxLevel } from "@/game/chains";
import { generatorChain, GENERATORS } from "@/game/destinations";
import type { GeneratorId } from "@/game/types";
import { bubbleCost, inventorySize, sellValue, useGame, usePlace } from "@/store/game";
import { useUi } from "@/store/ui";
import { foodKey, Icon } from "../Icon";

export function InfoBar() {
  const place = usePlace();
  const dest = useGame((s) => s.current);
  const { stash, retrieve, sell, openBubble, popBubble } = useGame.getState();
  const selected = useUi((s) => s.selected);
  const select = useUi((s) => s.select);
  const piece = selected !== null ? place.cells[selected]?.piece : null;
  const slots = inventorySize(place);

  const act = (fn: (i: number) => void) => () => {
    fn(selected!);
    select(null);
  };

  let body: React.ReactNode = (
    <p className="text-sm text-stone-500">Tap a glowing generator, then drag two matching items together.</p>
  );

  if (piece) {
    const chainId = piece.kind === "generator" ? generatorChain(piece.id as GeneratorId, dest) : piece.id;
    const chain = CHAINS[chainId];
    const title =
      piece.kind === "generator" ? GENERATORS[piece.id as GeneratorId].name : getItem(piece.id, piece.level).name;
    body = (
      <>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold">
            {title}
            <span className="ml-1 font-semibold text-stone-400">
              {piece.kind === "generator" ? "unlimited energy" : `Lv ${piece.level}/${maxLevel(chainId)}`}
              {piece.kind === "bubble" && " · bonus bubble"}
            </span>
          </p>
          <p className="flex gap-0.5 overflow-hidden leading-7" aria-label={`${chain.name} chain`}>
            {chain.items.map((item, i) => (
              <span key={item.name} title={item.name} className={`rounded-md px-0.5 ${piece.kind !== "generator" && i + 1 === piece.level ? "bg-rose-200" : ""}`}>
                <Icon k={foodKey(chainId, i + 1)} size={28} alt={item.name} />
              </span>
            ))}
          </p>
        </div>
        {piece.kind === "item" && (
          <>
            <button type="button" className="btn btn-soft" onClick={act(stash)}>
              <Icon k="ui:shelves" size={20} /> Store
            </button>
            <button type="button" className="btn btn-soft" onClick={act(sell)}>
              <Icon k="ui:coin" size={20} /> {sellValue(piece.level)}
            </button>
          </>
        )}
        {piece.kind === "bubble" && (
          <>
            <button type="button" className="btn btn-go" onClick={act(openBubble)}>
              Keep <Icon k="ui:coin" size={18} />{bubbleCost(piece.level)}
            </button>
            <button type="button" className="btn btn-soft" onClick={act(popBubble)}>
              Pop +5
            </button>
          </>
        )}
      </>
    );
  }

  return (
    <div className="shrink-0 space-y-1 px-2 pb-1 land:w-56 land:self-center">
      <div className="flex h-16 items-center gap-2 short:h-13 land:h-auto land:flex-wrap land:py-1 rounded-2xl bg-white/90 px-3 shadow-soft">{body}</div>
      <div className="flex items-center gap-1 overflow-x-auto rounded-2xl bg-white/60 p-1 land:flex-wrap" aria-label="Storage">
        <Icon k="ui:crate" size={22} />
        {Array.from({ length: slots }, (_, i) => {
          const ref = place.inventory[i];
          return (
            <button
              type="button"
              key={i}
              disabled={!ref}
              onClick={() => retrieve(i)}
              aria-label={ref ? `Take ${getItem(ref.chain, ref.level).name} from storage` : "Empty storage slot"}
              className="relative h-9 min-w-9 rounded-lg short:h-7 short:min-w-7 short:text-base border-2 border-dashed border-orange-200 text-xl disabled:cursor-default"
              style={ref ? { background: CHAINS[ref.chain].color, borderStyle: "solid" } : undefined}
            >
              {ref && <Icon k={foodKey(ref.chain, ref.level)} size={32} className="short:!h-6 short:!w-6" />}
              {ref && <span className="absolute -right-0.5 -bottom-1 text-[10px] font-bold text-stone-600">{ref.level}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
