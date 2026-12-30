"use client";

import { Board } from "../board/Board";
import { InfoBar, Toolbar } from "../board/InfoBar";
import { Orders } from "../board/Orders";

/** Upright: orders, board, tools from top to bottom. Sideways: the same three side by side. */
export default function BoardScreen() {
  return (
    <div className="flex h-full min-h-0 flex-col wide:flex-row">
      <Orders />
      <Board />
      <div className="shrink-0 space-y-1 px-1.5 pb-1 wide:flex wide:w-36 md:wide:w-44 wide:flex-col wide:justify-center wide:overflow-y-auto wide:py-1 lg:wide:w-64">
        <InfoBar />
        <Toolbar />
      </div>
    </div>
  );
}
