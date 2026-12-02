/*
 * A line drawn in chalk across the board: slightly wobbly, broken up by the
 * chalk filter, with a few crumbs and broken-off bits lying underneath it.
 * The shape comes from a seed, so the server and browser draw the same line.
 */

type ChalkRuleProps = {
  seed?: number;
  tone?: 'white' | 'yellow' | 'pink' | 'blue';
  className?: string;
};

function makeRandom(seed: number) {
  let s = (seed * 7919) % 2147483647 || 1;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export default function ChalkRule({ seed = 1, tone = 'white', className = '' }: ChalkRuleProps) {
  const rand = makeRandom(seed);

  // A line that drifts a little up and down, the way a hand-drawn one does.
  let d = `M0 ${(6 + rand() * 2).toFixed(1)}`;
  let y = 7;
  for (let x = 40; x <= 1000; x += 40) {
    y = Math.min(9.5, Math.max(4.5, y + (rand() - 0.5) * 2.2));
    d += ` L${x} ${y.toFixed(1)}`;
  }

  // Crumbs and broken pieces of chalk under the line, mostly near where
  // the stroke started and ended, as happens when chalk snaps.
  const bits = Array.from({ length: 9 }, (_, i) => {
    const nearEnd = i < 3 ? rand() * 12 : i < 6 ? 88 + rand() * 12 : rand() * 100;
    const big = i === 1 || i === 7;
    return {
      left: nearEnd,
      top: 11 + rand() * 9,
      w: big ? 7 + rand() * 6 : 1.5 + rand() * 3,
      h: big ? 2.5 + rand() * 1.5 : 1.5 + rand() * 2,
      rot: (rand() - 0.5) * 70,
    };
  });

  return (
    <div className={`chalkRule chalkRule-${tone} ${className}`} aria-hidden="true">
      <svg viewBox="0 0 1000 14" preserveAspectRatio="none">
        <path d={d} vectorEffect="non-scaling-stroke" />
      </svg>
      {bits.map((b, i) => (
        <span
          key={i}
          className="chalkBit"
          style={{ left: `${b.left.toFixed(2)}%`, top: `${b.top.toFixed(1)}px`, width: `${b.w.toFixed(1)}px`, height: `${b.h.toFixed(1)}px`, transform: `rotate(${b.rot.toFixed(0)}deg)` }}
        />
      ))}
    </div>
  );
}
