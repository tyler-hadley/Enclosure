'use client';

import type { EnclosureData } from '@/lib/types';

interface Enclosure2DProps {
  enclosure: EnclosureData;
}

const SVG_W = 400;
const SVG_H = 300;
const MARGIN = 50;
const WALL_STROKE = 4;
const DASHED_STROKE = '8,6';

function scaleValue(val: number, maxDim: number, availableSpace: number): number {
  return (val / maxDim) * availableSpace;
}

export default function Enclosure2D({ enclosure }: Enclosure2DProps) {
  const { sideCount, height, sideLengths: s, color, hasRoof } = enclosure;

  // Determine footprint dimensions
  const fw = s.front ?? s.back ?? 10;
  const bw = s.back ?? fw;
  const ld = s.left ?? 8;
  const rd = s.right ?? ld;

  // === TOP VIEW ===
  const maxFloorDim = Math.max(fw, bw, ld, rd, 1);
  const availW = SVG_W - MARGIN * 2;
  const availH = SVG_H - MARGIN * 2;
  const scaleX = (v: number) => scaleValue(v, maxFloorDim, availW);
  const scaleY = (v: number) => scaleValue(v, maxFloorDim, availH);

  const cx = SVG_W / 2;
  const cy = SVG_H / 2;

  // Panel fill color
  const FILL_COLORS: Record<string, string> = {
    gray: '#9ca3af',
    white: '#f3f4f6',
    black: '#374151',
    tan: '#fcd34d',
  };
  const panelFill = FILL_COLORS[color] ?? '#9ca3af';

  // Build top-view walls
  type WallDef = { x1: number; y1: number; x2: number; y2: number; dashed?: boolean; label: string; midX: number; midY: number; offsetX: number; offsetY: number };

  function buildTopViewWalls(): WallDef[] {
    const walls: WallDef[] = [];
    const w = scaleX(fw);
    const d = scaleY(ld);
    const ox = cx - w / 2;
    const oy = cy - d / 2;

    if (sideCount === 1) {
      walls.push({ x1: ox, y1: cy, x2: ox + w, y2: cy, label: `${fw}′`, midX: cx, midY: cy - 14, offsetX: 0, offsetY: -14 });
    } else if (sideCount === 2) {
      // L-shape: wall1 horizontal, wall2 vertical on left
      walls.push({ x1: ox, y1: cy, x2: ox + w, y2: cy, label: `${fw}′`, midX: cx, midY: cy - 14, offsetX: 0, offsetY: -14 });
      walls.push({ x1: ox, y1: cy - d, x2: ox, y2: cy, label: `${ld}′`, midX: ox - 18, midY: cy - d / 2, offsetX: -18, offsetY: 0 });
    } else if (sideCount === 3) {
      // U-shape: back + left + right, open front
      walls.push({ x1: ox, y1: oy, x2: ox + w, y2: oy, label: `${bw}′`, midX: cx, midY: oy - 14, offsetX: 0, offsetY: -14 });
      walls.push({ x1: ox, y1: oy, x2: ox, y2: oy + d, label: `${ld}′`, midX: ox - 18, midY: cy, offsetX: -18, offsetY: 0 });
      walls.push({ x1: ox + w, y1: oy, x2: ox + w, y2: oy + d, label: `${rd}′`, midX: ox + w + 18, midY: cy, offsetX: 18, offsetY: 0 });
      // dashed open front
      walls.push({ x1: ox, y1: oy + d, x2: ox + w, y2: oy + d, dashed: true, label: 'Open', midX: cx, midY: oy + d + 16, offsetX: 0, offsetY: 16 });
    } else {
      // 4-sided full box
      walls.push({ x1: ox, y1: oy, x2: ox + w, y2: oy, label: `${bw}′`, midX: cx, midY: oy - 14, offsetX: 0, offsetY: -14 });
      walls.push({ x1: ox, y1: oy + d, x2: ox + w, y2: oy + d, label: `${fw}′`, midX: cx, midY: oy + d + 16, offsetX: 0, offsetY: 16 });
      walls.push({ x1: ox, y1: oy, x2: ox, y2: oy + d, label: `${ld}′`, midX: ox - 18, midY: cy, offsetX: -18, offsetY: 0 });
      walls.push({ x1: ox + w, y1: oy, x2: ox + w, y2: oy + d, label: `${rd}′`, midX: ox + w + 18, midY: cy, offsetX: 18, offsetY: 0 });
    }
    return walls;
  }

  const topWalls = buildTopViewWalls();

  // === FRONT ELEVATION ===
  const elevW = fw;
  const elevH = height;
  const maxElevDim = Math.max(elevW, elevH, 1);
  const elevAvailW = SVG_W - MARGIN * 2;
  const elevAvailH = SVG_H - MARGIN * 2;
  const elevScaleX = (v: number) => scaleValue(v, maxElevDim, elevAvailW);
  const elevScaleY = (v: number) => scaleValue(v, maxElevDim, elevAvailH);

  const eW = elevScaleX(elevW);
  const eH = elevScaleY(elevH);
  const eX = SVG_W / 2 - eW / 2;
  const eY = SVG_H / 2 + eH / 2;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Top View */}
      <div>
        <h4 className="text-sm font-semibold text-slate-600 text-center mb-2">Top View (Floor Plan)</h4>
        <svg viewBox={`0 0 ${SVG_W} ${SVG_H}`} className="w-full border border-slate-200 rounded-lg bg-white">
          <defs>
            <pattern id="grid2d" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#f1f5f9" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width={SVG_W} height={SVG_H} fill="url(#grid2d)" />

          {/* Roof fill (if applicable) */}
          {hasRoof && sideCount >= 3 && (() => {
            const w = scaleX(fw);
            const d = scaleY(ld);
            const ox = cx - w / 2;
            const oy = cy - d / 2;
            return (
              <rect
                x={ox}
                y={oy}
                width={w}
                height={d}
                fill={panelFill}
                opacity={0.25}
                stroke="none"
              />
            );
          })()}

          {topWalls.map((wall, i) => (
            <g key={i}>
              <line
                x1={wall.x1}
                y1={wall.y1}
                x2={wall.x2}
                y2={wall.y2}
                stroke={wall.dashed ? '#94a3b8' : '#1a2744'}
                strokeWidth={wall.dashed ? 2 : WALL_STROKE}
                strokeDasharray={wall.dashed ? DASHED_STROKE : undefined}
                strokeLinecap="round"
              />
              <text
                x={wall.midX}
                y={wall.midY}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={10}
                fill={wall.dashed ? '#94a3b8' : '#475569'}
                fontFamily="sans-serif"
                fontWeight="600"
              >
                {wall.label}
              </text>
            </g>
          ))}

          <text x={SVG_W / 2} y={SVG_H - 8} textAnchor="middle" fontSize={9} fill="#94a3b8" fontFamily="sans-serif">
            TOP VIEW
          </text>
        </svg>
      </div>

      {/* Front Elevation */}
      <div>
        <h4 className="text-sm font-semibold text-slate-600 text-center mb-2">Front Elevation</h4>
        <svg viewBox={`0 0 ${SVG_W} ${SVG_H}`} className="w-full border border-slate-200 rounded-lg bg-white">
          <defs>
            <pattern id="grid2d-elev" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#f1f5f9" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width={SVG_W} height={SVG_H} fill="url(#grid2d-elev)" />

          {/* Ground line */}
          <line x1={0} y1={eY} x2={SVG_W} y2={eY} stroke="#e2e8f0" strokeWidth={1} />

          {/* Panel face */}
          <rect
            x={eX}
            y={eY - eH}
            width={eW}
            height={eH}
            fill={panelFill}
            opacity={0.35}
            rx={2}
          />
          <rect
            x={eX}
            y={eY - eH}
            width={eW}
            height={eH}
            fill="none"
            stroke="#1a2744"
            strokeWidth={WALL_STROKE}
            rx={2}
          />

          {/* Roof line */}
          {hasRoof && (
            <rect x={eX} y={eY - eH} width={eW} height={4} fill="#1a2744" opacity={0.6} />
          )}

          {/* Width dimension */}
          <line x1={eX} y1={eY + 18} x2={eX + eW} y2={eY + 18} stroke="#64748b" strokeWidth={1} />
          <line x1={eX} y1={eY + 12} x2={eX} y2={eY + 24} stroke="#64748b" strokeWidth={1} />
          <line x1={eX + eW} y1={eY + 12} x2={eX + eW} y2={eY + 24} stroke="#64748b" strokeWidth={1} />
          <text x={eX + eW / 2} y={eY + 32} textAnchor="middle" fontSize={10} fill="#475569" fontFamily="sans-serif" fontWeight="600">
            {fw}′
          </text>

          {/* Height dimension */}
          <line x1={eX - 18} y1={eY - eH} x2={eX - 18} y2={eY} stroke="#64748b" strokeWidth={1} />
          <line x1={eX - 24} y1={eY - eH} x2={eX - 12} y2={eY - eH} stroke="#64748b" strokeWidth={1} />
          <line x1={eX - 24} y1={eY} x2={eX - 12} y2={eY} stroke="#64748b" strokeWidth={1} />
          <text
            x={eX - 28}
            y={eY - eH / 2}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={10}
            fill="#475569"
            fontFamily="sans-serif"
            fontWeight="600"
            transform={`rotate(-90, ${eX - 28}, ${eY - eH / 2})`}
          >
            {height}′
          </text>

          <text x={SVG_W / 2} y={SVG_H - 8} textAnchor="middle" fontSize={9} fill="#94a3b8" fontFamily="sans-serif">
            FRONT ELEVATION
          </text>
        </svg>
      </div>
    </div>
  );
}
