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
    <p className="text-xs text-stone-500 sm:text-sm wide:text-xs">Tap a glowing generator, then drag two matching items together.</p>
  );

  if (piece) {
    const chainId = piece.kind === "generator" ? generatorChain(piece.id as GeneratorId, dest) : piece.id;
    const chain = CHAINS[chainId];
    const title =
      piece.kind === "generator" ? GENERATORS[piece.id as GeneratorId].name : getItem(piece.id, piece.level).name;
    body = (
      <>
        <div className="min-w-0 flex-1 wide:basis-full">
          <p className="truncate text-sm font-bold">
            {title}
            <span className="ml-1 font-semibold text-stone-400 wide:hidden lg:wide:inline">
              {piece.kind === "generator" ? "unlimited energy" : `Lv ${piece.level}/${maxLevel(chainId)}`}
              {piece.kind === "bubble" && " · bonus bubble"}
            </span>
          </p>
          <p className="flex gap-0.5 overflow-hidden leading-7 short:h-5 short:leading-5" aria-label={`${chain.name} chain`}>
            {chain.items.map((item, i) => (
              <span key={item.name} title={item.name} className={`rounded-md px-0.5 ${piece.kind !== "generator" && i + 1 === piece.level ? "bg-rose-200" : ""}`}>
                <Icon k={foodKey(chainId, i + 1)} size={28} alt={item.name} className="short:!h-5 short:!w-5" />
              </span>
            ))}
          </p>
        </div>
        {piece.kind === "item" && (
          <>
            <button type="button" className="btn btn-soft !min-h-8 !px-2 !py-1 text-xs" onClick={act(stash)}>
              <Icon k="ui:shelves" size={20} /> Store
            </button>
            <button type="button" className="btn btn-soft !min-h-8 !px-2 !py-1 text-xs" onClick={act(sell)}>
              <Icon k="ui:coin" size={20} /> {sellValue(piece.level)}
            </button>
          </>
        )}
        {piece.kind === "bubble" && (
          <>
            <button type="button" className="btn btn-go !min-h-8 !px-2 !py-1 text-xs" onClick={act(openBubble)}>
              Keep <Icon k="ui:coin" size={18} />{bubbleCost(piece.level)}
            </button>
            <button type="button" className="btn btn-soft !min-h-8 !px-2 !py-1 text-xs" onClick={act(popBubble)}>
              Pop +5
            </button>
          </>
        )}
      </>
    );
  }

  return <div className="flex h-13 short:h-11 items-center gap-1.5 overflow-hidden rounded-2xl bg-white/90 px-2 shadow-soft wide:h-36 wide:flex-wrap wide:content-center wide:py-1">{body}</div>;
}

/** Shortcuts to every generator on the board, next to the storage shelf. */
export function Toolbar() {
  const place = usePlace();
  const { retrieve, tapGenerator } = useGame.getState();
  const select = useUi((s) => s.select);
  const slots = inventorySize(place);
  const generators = place.cells.flatMap((cell, index) => (cell.piece?.kind === "generator" && !cell.locked ? [{ index, id: cell.piece.id as GeneratorId }] : []));

  return (
    <div className="flex flex-col gap-1 short:flex-row sm:flex-row sm:items-center wide:flex-col wide:items-stretch">
      <div className="flex shrink-0 justify-center gap-1 wide:flex-wrap" aria-label="Generators">
        {generators.map(({ index, id }) => (
          <button
            type="button"
            key={id}
            aria-label={`Use ${GENERATORS[id].name}`}
            title={GENERATORS[id].name}
            onClick={() => {
              select(index);
              tapGenerator(index);
            }}
            className="btn btn-soft !flex !h-12 !min-h-12 !w-12 short:!h-10 short:!min-h-10 short:!w-10 items-center justify-center !rounded-2xl !p-0"
          >
            <Icon k={`gen:${id}`} size={44} className="short:!h-9 short:!w-9" />
          </button>
        ))}
      </div>
      <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto rounded-2xl bg-white/70 p-1 wide:flex-wrap wide:justify-center" aria-label="Storage">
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
              className="relative h-9 min-w-9 rounded-lg border-2 border-dashed border-orange-200 disabled:cursor-default"
              style={ref ? { background: CHAINS[ref.chain].color, borderStyle: "solid" } : undefined}
            >
              {ref && <Icon k={foodKey(ref.chain, ref.level)} size={32} />}
              {ref && <span className="absolute -right-0.5 -bottom-1 text-[10px] font-bold text-stone-600">{ref.level}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
