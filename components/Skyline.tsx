// Flat Tirana skyline in the brand greens. Each landmark is drawn as its own group so the
// hero halves, the rooftop band and the dark-band silhouette reuse the same shapes:
// Kulla e Sahatit, Xhamia e Et'hem Beut, Muzeu Historik Kombëtar (mosaic above the entrance),
// Piramida e Tiranës (stairs and coloured boxes), Xhamia e Namazgjasë (dome, four minarets),
// the painted apartment blocks and Mali i Dajtit behind them. Decorative only, static, no
// network request.

type Variant = "hero-left" | "hero-right" | "band" | "silhouette";

interface Palette {
  far: string;
  light: string;
  mid: string;
  deep: string;
  window: string;
  accent: string;
}

const colour: Palette = {
  far: "#CFE0D3",
  light: "#5E9470",
  mid: "#2E6B45",
  deep: "#184A2C",
  window: "#FDF3D3",
  accent: "#F5C518",
};

// One tone for every shape: reads as a skyline outline on dark green.
const mono = (c: string): Palette => ({ far: c, light: c, mid: c, deep: c, window: c, accent: c });

const GROUND = 232;

function Dajti({ p, width }: { p: Palette; width: number }) {
  const w = width / 640;
  return (
    <path
      fill={p.far}
      d={`M0 150 C${80 * w} 120 ${140 * w} 100 ${220 * w} 112 C${300 * w} 124 ${340 * w} 88 ${420 * w} 94 C${500 * w} 100 ${560 * w} 128 ${width} 140 L${width} ${GROUND} L0 ${GROUND} Z`}
    />
  );
}

function Windows({ x, y, cols, rows, fill, w = 10, h = 9, gapX = 22, gapY = 20 }: { x: number; y: number; cols: number; rows: number; fill: string; w?: number; h?: number; gapX?: number; gapY?: number }) {
  const cells = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) cells.push(<rect key={`${r}-${c}`} x={x + c * gapX} y={y + r * gapY} width={w} height={h} rx={1.5} fill={fill} />);
  return <>{cells}</>;
}

/** Painted apartment block: colour bands across a plain body. */
function PaintedBlock({ p, x, y, w, body, band, stripe }: { p: Palette; x: number; y: number; w: number; body: string; band: string; stripe?: string }) {
  const h = GROUND - y;
  const cols = Math.max(2, Math.floor((w - 12) / 22));
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={body} />
      <rect x={x} y={y} width={w} height={Math.round(h * 0.18)} fill={band} />
      {stripe && <path fill={stripe} d={`M${x} ${y + h * 0.55} L${x + w} ${y + h * 0.4} L${x + w} ${y + h * 0.52} L${x} ${y + h * 0.67} Z`} />}
      <Windows x={x + 10} y={y + Math.round(h * 0.18) + 12} cols={cols} rows={Math.floor((h * 0.82 - 24) / 20)} fill={p.window} />
    </g>
  );
}

function ClockTower({ p, x }: { p: Palette; x: number }) {
  // Kulla e Sahatit: slender stone shaft, a wider clock room with a gallery, a pointed roof.
  const c = x + 19;
  return (
    <g>
      <rect x={x + 4} y={84} width={30} height={GROUND - 84} fill={p.deep} />
      <rect x={x} y={50} width={38} height={36} fill={p.deep} />
      <rect x={x - 3} y={84} width={44} height={5} fill={p.mid} />
      <path fill={p.mid} d={`M${x - 2} 50 L${c} 20 L${x + 40} 50 Z`} />
      <rect x={c - 1} y={8} width={2} height={13} fill={p.deep} />
      <circle cx={c} cy={66} r={10} fill={p.window} />
      <path stroke={p.deep} strokeWidth={2} strokeLinecap="round" d={`M${c} 66 V60 M${c} 66 H${c + 5}`} />
      <Windows x={x + 14} y={110} cols={1} rows={5} gapY={24} w={10} h={12} fill={p.mid} />
    </g>
  );
}

function EthemBey({ p, x }: { p: Palette; x: number }) {
  // Small domed prayer hall with an arched portico and a single pencil minaret.
  const arches = [0, 1, 2, 3].map((i) => {
    const ax = x + 6 + i * 18;
    return <path key={i} fill={p.window} d={`M${ax} ${GROUND} V212 a6 6 0 0 1 12 0 V${GROUND} Z`} />;
  });
  return (
    <g>
      <rect x={x + 4} y={170} width={70} height={GROUND - 170} fill={p.mid} />
      <path fill={p.deep} d={`M${x + 17} 172 A22 20 0 0 1 ${x + 61} 172 Z`} />
      <rect x={x + 38} y={142} width={2} height={12} fill={p.deep} />
      <rect x={x} y={196} width={78} height={GROUND - 196} fill={p.deep} />
      {arches}
      <rect x={x + 80} y={110} width={8} height={GROUND - 110} fill={p.deep} />
      <rect x={x + 77} y={140} width={14} height={4} fill={p.deep} />
      <path fill={p.deep} d={`M${x + 80} 110 L${x + 84} 86 L${x + 88} 110 Z`} />
    </g>
  );
}

function Museum({ p, x }: { p: Palette; x: number }) {
  // Muzeu Historik Kombëtar: long, low block with the mosaic panel above the entrance.
  const w = 232;
  const mx = x + 62;
  const fins = [];
  for (let i = 0; i < 5; i++) {
    fins.push(<rect key={`l${i}`} x={x + 10 + i * 10} y={164} width={3} height={GROUND - 170} fill={p.light} />);
    fins.push(<rect key={`r${i}`} x={x + w - 54 + i * 10} y={164} width={3} height={GROUND - 170} fill={p.light} />);
  }
  // Abstract figures of the mosaic, as flat colour blocks.
  const figures = [
    { dx: 8, h: 30, f: p.deep },
    { dx: 22, h: 36, f: p.mid },
    { dx: 36, h: 32, f: p.window },
    { dx: 50, h: 38, f: p.deep },
    { dx: 64, h: 34, f: p.light },
    { dx: 78, h: 30, f: p.window },
    { dx: 92, h: 36, f: p.mid },
  ];
  return (
    <g>
      <rect x={x} y={150} width={w} height={GROUND - 150} fill={p.mid} />
      <rect x={x - 4} y={146} width={w + 8} height={8} fill={p.deep} />
      {fins}
      <rect x={mx} y={158} width={108} height={48} rx={2} fill={p.accent} />
      {figures.map((f, i) => (
        <rect key={i} x={mx + f.dx} y={158 + 46 - f.h} width={9} height={f.h} rx={4.5} fill={f.f} />
      ))}
      <rect x={mx + 30} y={212} width={48} height={GROUND - 212} fill={p.deep} />
    </g>
  );
}

function Pyramid({ p, x }: { p: Palette; x: number }) {
  // Piramida e Tiranës after the renovation: sloping concrete ribs, glass between them,
  // stairs up the central rib and coloured boxes around the base.
  const w = 240;
  const top = 128;
  const steps = [];
  for (let y = top + 8; y < GROUND; y += 9) steps.push(<rect key={y} x={x + w / 2 - 14} y={y} width={28} height={2.5} fill={p.window} />);
  return (
    <g>
      <path fill={p.light} d={`M${x} ${GROUND} L${x + 100} ${top} L${x + 140} ${top} L${x + w} ${GROUND} Z`} />
      <path fill={p.deep} d={`M${x} ${GROUND} L${x + 100} ${top} L${x + 108} ${top} L${x + 14} ${GROUND} Z`} />
      <path fill={p.deep} d={`M${x + w} ${GROUND} L${x + 140} ${top} L${x + 132} ${top} L${x + w - 14} ${GROUND} Z`} />
      <path fill={p.mid} d={`M${x + 106} ${top} L${x + 134} ${top} L${x + 150} ${GROUND} L${x + 90} ${GROUND} Z`} />
      {steps}
      <rect x={x + 10} y={214} width={18} height={18} fill={p.accent} />
      <rect x={x + 40} y={196} width={13} height={13} fill={p.window} />
      <rect x={x + 62} y={218} width={16} height={14} fill={p.deep} />
      <rect x={x + 168} y={204} width={14} height={14} fill={p.window} />
      <rect x={x + 196} y={212} width={22} height={20} fill={p.accent} />
      <rect x={x + 160} y={222} width={12} height={10} fill={p.accent} />
    </g>
  );
}

function Namazgja({ p, x }: { p: Palette; x: number }) {
  // Xhamia e Namazgjasë: large central dome on a square hall, four tall minarets.
  const c = x + 70;
  const minaret = (mx: number, top: number, fill: string) => (
    <g key={mx}>
      <rect x={mx} y={top} width={9} height={GROUND - top} fill={fill} />
      <rect x={mx - 3} y={top + 34} width={15} height={4} fill={fill} />
      <rect x={mx - 3} y={top + 66} width={15} height={4} fill={fill} />
      <path fill={fill} d={`M${mx} ${top} L${mx + 4.5} ${top - 24} L${mx + 9} ${top} Z`} />
    </g>
  );
  return (
    <g>
      {minaret(x + 14, 82, p.mid)}
      {minaret(x + 117, 82, p.mid)}
      <rect x={x + 25} y={160} width={90} height={GROUND - 160} fill={p.deep} />
      <rect x={x + 30} y={152} width={80} height={10} fill={p.deep} />
      <path fill={p.deep} d={`M${c - 38} 154 A38 42 0 0 1 ${c + 38} 154 Z`} />
      <rect x={c - 1} y={100} width={2} height={14} fill={p.deep} />
      <Windows x={x + 38} y={178} cols={4} rows={2} gapX={18} gapY={22} w={8} h={14} fill={p.window} />
      {minaret(x, 70, p.deep)}
      {minaret(x + 131, 70, p.deep)}
    </g>
  );
}

function Tree({ p, x, r = 14 }: { p: Palette; x: number; r?: number }) {
  return (
    <g>
      <rect x={x - 2} y={GROUND - 26} width={4} height={26} fill={p.deep} />
      <circle cx={x} cy={GROUND - 26 - r * 0.6} r={r} fill={p.light} />
    </g>
  );
}

function Lamp({ p, x }: { p: Palette; x: number }) {
  return (
    <g>
      <rect x={x - 1} y={GROUND - 38} width={2} height={38} fill={p.deep} />
      <rect x={x - 5} y={GROUND - 42} width={10} height={5} rx={2} fill={p.deep} />
      <circle cx={x} cy={GROUND - 35} r={2.5} fill={p.accent} />
    </g>
  );
}

/** Skënderbeu square side: painted blocks, clock tower, Et'hem Bey, museum, trees. */
function LeftHalf({ p }: { p: Palette }) {
  return (
    <g>
      <Dajti p={p} width={640} />
      <PaintedBlock p={p} x={6} y={60} w={92} body={p.mid} band={p.accent} stripe={p.light} />
      <PaintedBlock p={p} x={98} y={118} w={62} body={p.light} band={p.deep} />
      <ClockTower p={p} x={176} />
      <EthemBey p={p} x={222} />
      <Museum p={p} x={334} />
      <Lamp p={p} x={582} />
      <Tree p={p} x={604} />
      <Tree p={p} x={632} r={11} />
    </g>
  );
}

/** Blloku side: trees, the pyramid, Namazgja, painted blocks. */
function RightHalf({ p }: { p: Palette }) {
  return (
    <g>
      <g transform="translate(640 0) scale(-1 1)">
        <Dajti p={p} width={640} />
      </g>
      <Tree p={p} x={10} r={11} />
      <Tree p={p} x={38} />
      <Lamp p={p} x={62} />
      <Pyramid p={p} x={80} />
      <Namazgja p={p} x={350} />
      <PaintedBlock p={p} x={510} y={104} w={60} body={p.accent} band={p.deep} />
      <PaintedBlock p={p} x={570} y={56} w={70} body={p.mid} band={p.light} stripe={p.accent} />
    </g>
  );
}

export function Skyline({ variant, className = "" }: { variant: Variant; className?: string }) {
  if (variant === "hero-left" || variant === "hero-right") {
    return (
      <svg viewBox="0 0 640 240" className={className} aria-hidden focusable="false" preserveAspectRatio="xMidYMax meet">
        {variant === "hero-left" ? <LeftHalf p={colour} /> : <RightHalf p={colour} />}
        <rect x={0} y={GROUND} width={640} height={8} fill={colour.deep} />
      </svg>
    );
  }
  const silhouette = variant === "silhouette";
  const p = silhouette ? mono("#F3F6F2") : colour;
  return (
    <svg viewBox="0 0 1280 240" className={className} aria-hidden focusable="false" preserveAspectRatio="xMidYMax slice">
      {/* Opacity on the group, not each shape, so overlaps stay one even tone. */}
      <g opacity={silhouette ? 0.08 : 1}>
        <LeftHalf p={p} />
        <g transform="translate(640 0)">
          <RightHalf p={p} />
        </g>
      </g>
      {variant === "band" && <rect x={0} y={GROUND} width={1280} height={8} fill={colour.deep} />}
    </svg>
  );
}
