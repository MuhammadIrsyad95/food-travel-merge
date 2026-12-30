"use client";

import { todaysEvent } from "@/game/economy";
import { Board } from "../board/Board";
import { InfoBar } from "../board/InfoBar";
import { Orders } from "../board/Orders";
import { Icon } from "../Icon";

export default function BoardScreen() {
  const event = todaysEvent();
  return (
    <div className="flex h-full flex-col">
      <p className="flex shrink-0 items-center justify-center gap-1 text-center text-xs font-bold text-rose-500 land:hidden">
        <Icon k={event.icon} size={20} /> {event.name}: matching orders pay +50% coins
      </p>
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row land:flex-row">
        <Orders />
        <div className="flex min-h-0 min-w-0 flex-1 flex-col land:flex-row">
          <Board />
          <InfoBar />
        </div>
      </div>
    </div>
  );
}
