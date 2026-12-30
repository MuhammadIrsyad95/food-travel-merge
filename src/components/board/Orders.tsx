"use client";

import { useState } from "react";
import { countItem } from "@/game/board";
import { getItem } from "@/game/chains";
import { destById } from "@/game/destinations";
import { eventMatches, todaysEvent } from "@/game/economy";
import type { Order } from "@/game/types";
import { itemName, useGame, usePlace } from "@/store/game";
import { useUi } from "@/store/ui";
import { foodKey, Icon } from "../Icon";

interface Flight {
  id: number;
  model: string;
  x: number;
  y: number;
  dx: number;
  dy: number;
}

export function Orders() {
  const place = usePlace();
  const dest = destById(useGame((s) => s.current));
  const serve = useGame((s) => s.serve);
  const skip = useGame((s) => s.skipOrder);
  const [flights, setFlights] = useState<Flight[]>([]);
  const [cheer, setCheer] = useState<{ id: number; person: number; name: string } | null>(null);
  const event = todaysEvent();

  function deliver(order: Order, button: HTMLElement) {
    // Measure the source tiles before the items leave the board
    const card = button.closest("article")!.getBoundingClientRect();
    const planned: Flight[] = [];
    order.lines.forEach((line) => {
      let need = line.qty;
      place.cells.forEach((cell, i) => {
        const p = cell.piece;
        if (!need || cell.locked || p?.kind !== "item" || p.id !== line.chain || p.level !== line.level) return;
        const box = document.querySelector(`[data-cell="${i}"]`)?.getBoundingClientRect();
        if (!box) return;
        need--;
        planned.push({
          id: p.uid,
          model: foodKey(line.chain, line.level),
          x: box.left + box.width / 2,
          y: box.top + box.height / 2,
          dx: card.left + card.width / 2 - (box.left + box.width / 2),
          dy: card.top + card.height / 2 - (box.top + box.height / 2),
        });
      });
    });
    if (serve(order.id)) {
      useUi.getState().select(null);
      setFlights(planned);
      setTimeout(() => setFlights([]), 700);
      setCheer({ id: order.id, person: order.customer, name: dest.customers[order.customer].name });
      setTimeout(() => setCheer((c) => (c?.id === order.id ? null : c)), 1700);
    }
  }

  return (
    <div className="flex shrink-0 gap-1.5 overflow-x-auto px-1.5 py-0.5 wide:w-44 md:wide:w-48 wide:flex-col wide:justify-center-safe wide:overflow-y-auto wide:py-1 lg:wide:w-64">
      {place.orders.map((order) => {
        const person = dest.customers[order.customer];
        const ready = order.lines.every((l) => countItem(place, l) >= l.qty);
        const festive = order.lines.some((l) => eventMatches(event.chain, l.chain));
        return (
          <article
            key={order.id}
            className={`card-in relative flex min-w-[12rem] flex-1 items-center gap-1 rounded-2xl border-2 p-1 shadow-soft wide:min-w-0 wide:flex-none ${
              ready ? "border-emerald-300 bg-emerald-50" : "border-white bg-white/90"
            }`}
          >
            <span className={`portrait ${ready ? "portrait-ready" : ""}`}>
              <Icon k={`person:${dest.id}:${order.customer}:${ready ? "excited" : order.id % 2 ? "curious" : "happy"}`} size={48} className="portrait-img" alt={person.name} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1 text-xs leading-4 font-bold">
                <span className="truncate">{person.name}</span>
                {festive && (
                  <span title={event.name} className="shrink-0">
                    <Icon k="ui:party" size={13} />
                  </span>
                )}
              </p>
              <div className="flex gap-1">
                {order.lines.map((line) => {
                  const have = Math.min(line.qty, countItem(place, line));
                  return (
                    <button
                      type="button"
                      key={`${line.chain}${line.level}`}
                      title={`${itemName(line)} · level ${line.level}`}
                      onClick={() => useUi.getState().toast(foodKey(line.chain, line.level), `${itemName(line)} · level ${line.level}`)}
                      className={`flex flex-col items-center rounded-lg px-0.5 ${have >= line.qty ? "bg-emerald-100" : "bg-orange-50"}`}
                    >
                      <Icon k={foodKey(line.chain, line.level)} size={34} alt={itemName(line)} />
                      <span className="text-[9px] leading-3 font-bold text-stone-500">
                        {have}/{line.qty}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-0.5">
              <button
                type="button"
                aria-label="Skip this order"
                title="Skip this order"
                onClick={() => skip(order.id)}
                className="h-5 w-6 rounded-full text-[11px] leading-5 text-stone-400 hover:bg-stone-100"
              >
                ✕
              </button>
              <p className="flex items-center text-[10px] leading-3 font-extrabold text-amber-600">
                <Icon k="ui:coin" size={11} />
                {order.coins}
                <Icon k="ui:star" size={11} />
                {order.stars}
              </p>
              <button type="button" disabled={!ready} onClick={(e) => deliver(order, e.currentTarget)} className="btn btn-go !min-h-7 !px-2 !py-0 text-[11px]">
                {ready ? "Serve!" : "Serve"}
              </button>
            </div>
          </article>
        );
      })}
      {flights.map((f) => (
        <span
          key={f.id}
          className="fly pointer-events-none fixed z-50"
          style={{ left: f.x - 22, top: f.y - 22, "--dx": `${f.dx}px`, "--dy": `${f.dy}px` } as React.CSSProperties}
        >
          <Icon k={f.model} size={44} />
        </span>
      ))}
      {cheer && (
        <div key={cheer.id} role="status" className="cheer pointer-events-none fixed inset-x-0 top-1/4 z-40 flex flex-col items-center">
          <Icon k={`person:${dest.id}:${cheer.person}:celebrate`} size={150} />
          <p className="rounded-full bg-white px-4 py-1 text-sm font-extrabold text-rose-500 shadow-soft">{cheer.name} is delighted!</p>
        </div>
      )}
    </div>
  );
}
