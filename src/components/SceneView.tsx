"use client";

import dynamic from "next/dynamic";
import { Component, type ReactNode } from "react";

const Scene = dynamic(() => import("./three/Scene"), {
  ssr: false,
  loading: () => <Placeholder text="Setting the tables…" />,
});

function Placeholder({ text }: { text: string }) {
  return <div className="flex h-full items-center justify-center bg-sky-100 text-sm font-bold text-stone-500">{text}</div>;
}

/** Devices without WebGL still get a fully playable game. */
export class SceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export function SceneView() {
  return (
    <SceneBoundary fallback={<Placeholder text="3D view is not available on this device" />}>
      <Scene />
    </SceneBoundary>
  );
}
