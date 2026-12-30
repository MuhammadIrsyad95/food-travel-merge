import { FONT } from "@/tamagotchi/sprites";

/** Words in the same 3×5 pixel font the pocket pet uses. Height follows the CSS height. */
export function PixelText({ text, className = "" }: { text: string; className?: string }) {
  const chars = [...text.toUpperCase()];
  return (
    <svg viewBox={`0 0 ${chars.length * 4 - 1} 5`} className={className} role="img" aria-label={text} shapeRendering="crispEdges" fill="currentColor">
      {chars.flatMap((char, i) =>
        [...(FONT[char] ?? FONT[" "])].map((bit, p) => (bit === "1" ? <rect key={`${i}-${p}`} x={i * 4 + (p % 3)} y={Math.floor(p / 3)} width={1.02} height={1.02} /> : null)),
      )}
    </svg>
  );
}
