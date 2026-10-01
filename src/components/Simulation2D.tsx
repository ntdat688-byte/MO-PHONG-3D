import React, { useState } from 'react';
import { GeometryState, CalculationResult } from '../types';

interface Simulation2DProps {
  state: GeometryState;
  calc: CalculationResult;
  onChangeX: (newX: number) => void;
}

export const Simulation2D: React.FC<Simulation2DProps> = ({ state, calc, onChangeX }) => {
  const [hoveredPart, setHoveredPart] = useState<string | null>(null);

  const { x, showCutPieces, separateCutPieces, showDimensions } = state;

  // Viewbox coordinates: center at 0, 0, scale 1 unit = 40px
  // Original square is [-4, 4] x [-4, 4]
  const viewSize = 420;
  const scale = 40; // 1cm = 40px
  const toSvg = (coordX: number, coordY: number) => ({
    x: viewSize / 2 + coordX * scale,
    y: viewSize / 2 - coordY * scale, // SVG y is downward
  });

  // Base vertices
  const vTop = toSvg(0, x);
  const vRight = toSvg(x, 0);
  const vBottom = toSvg(0, -x);
  const vLeft = toSvg(-x, 0);

  // Separation offset vectors
  const sep = separateCutPieces * 25; // pixels
  const diagSep = sep * 0.85;

  // Corner triangles K vertices
  // K1: Top-Left corner (-4, 4), legs of length x to (-4+x, 4) and (-4, 4-x)
  const k1_c = toSvg(-4 - diagSep / scale, 4 + diagSep / scale);
  const k1_t = toSvg(-4 + x - diagSep / scale, 4 + diagSep / scale);
  const k1_l = toSvg(-4 - diagSep / scale, 4 - x + diagSep / scale);

  // K2: Top-Right corner (4, 4)
  const k2_c = toSvg(4 + diagSep / scale, 4 + diagSep / scale);
  const k2_t = toSvg(4 - x + diagSep / scale, 4 + diagSep / scale);
  const k2_r = toSvg(4 + diagSep / scale, 4 - x + diagSep / scale);

  // K3: Bottom-Right corner (4, -4)
  const k3_c = toSvg(4 + diagSep / scale, -4 - diagSep / scale);
  const k3_b = toSvg(4 - x + diagSep / scale, -4 - diagSep / scale);
  const k3_r = toSvg(4 + diagSep / scale, -4 + x - diagSep / scale);

  // K4: Bottom-Left corner (-4, -4)
  const k4_c = toSvg(-4 - diagSep / scale, -4 - diagSep / scale);
  const k4_b = toSvg(-4 + x - diagSep / scale, -4 - diagSep / scale);
  const k4_l = toSvg(-4 - diagSep / scale, -4 + x - diagSep / scale);

  // Side triangles H vertices
  // H1: Top notch, apex at (0, x), hypotenuse on top edge from (-4+x, 4) to (4-x, 4)
  const h1_apex = toSvg(0, x + sep / scale);
  const h1_left = toSvg(-4 + x, 4 + sep / scale);
  const h1_right = toSvg(4 - x, 4 + sep / scale);

  // H2: Right notch, apex at (x, 0), hypotenuse on right edge from (4, 4-x) to (4, -4+x)
  const h2_apex = toSvg(x + sep / scale, 0);
  const h2_top = toSvg(4 + sep / scale, 4 - x);
  const h2_bottom = toSvg(4 + sep / scale, -4 + x);

  // H3: Bottom notch, apex at (0, -x), hypotenuse on bottom edge from (-4+x, -4) to (4-x, -4)
  const h3_apex = toSvg(0, -x - sep / scale);
  const h3_left = toSvg(-4 + x, -4 - sep / scale);
  const h3_right = toSvg(4 - x, -4 - sep / scale);

  // H4: Left notch, apex at (-x, 0), hypotenuse on left edge from (-4, 4-x) to (-4, -4+x)
  const h4_apex = toSvg(-x - sep / scale, 0);
  const h4_top = toSvg(-4 - sep / scale, 4 - x);
  const h4_bottom = toSvg(-4 - sep / scale, -4 + x);

  // Flap vertices without separation
  const fTopRight_1 = vTop;
  const fTopRight_2 = vRight;
  const fTopRight_3 = toSvg(4, 4 - x);
  const fTopRight_4 = toSvg(4 - x, 4);

  const fBottomRight_1 = vRight;
  const fBottomRight_2 = vBottom;
  const fBottomRight_3 = toSvg(4 - x, -4);
  const fBottomRight_4 = toSvg(4, -4 + x);

  const fBottomLeft_1 = vBottom;
  const fBottomLeft_2 = vLeft;
  const fBottomLeft_3 = toSvg(-4, -4 + x);
  const fBottomLeft_4 = toSvg(-4 + x, -4);

  const fTopLeft_1 = vLeft;
  const fTopLeft_2 = vTop;
  const fTopLeft_3 = toSvg(-4 + x, 4);
  const fTopLeft_4 = toSvg(-4, 4 - x);

  // Boundary of original 8x8 square
  const sqTL = toSvg(-4, 4);
  const sqTR = toSvg(4, 4);
  const sqBR = toSvg(4, -4);
  const sqBL = toSvg(-4, -4);

  return (
    <div className="flex flex-col items-center select-none w-full">
      {/* 2D SVG canvas */}
      <div className="relative w-full max-w-[460px] aspect-square flex items-center justify-center p-2 rounded-2xl bg-white border border-stone-200 shadow-sm">
        <svg
          viewBox={`0 0 ${viewSize} ${viewSize}`}
          className="w-full h-full overflow-visible font-sans"
        >
          {/* Subtle Grid */}
          <defs>
            <pattern id="grid-pattern" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#f1f5f9" strokeWidth="1" />
            </pattern>
            {/* Arrow marker for dimensions */}
            <marker
              id="arrow"
              viewBox="0 0 10 10"
              refX="5"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#0284c7" />
            </marker>
          </defs>
          <rect width={viewSize} height={viewSize} fill="url(#grid-pattern)" rx="12" />

          {/* Original 8x8 square reference border */}
          <rect
            x={sqTL.x}
            y={sqTL.y}
            width={sqTR.x - sqTL.x}
            height={sqBL.y - sqTL.y}
            fill="none"
            stroke="#94a3b8"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />

          {/* GREEN NET PIECES */}
          <g className="transition-all duration-200">
            {/* Central square base (Đáy hộp) */}
            <polygon
              points={`${vTop.x},${vTop.y} ${vRight.x},${vRight.y} ${vBottom.x},${vBottom.y} ${vLeft.x},${vLeft.y}`}
              fill={hoveredPart === 'base' ? '#15803d' : '#166534'}
              stroke="#0f3f22"
              strokeWidth="2"
              className="cursor-pointer transition-colors duration-150"
              onMouseEnter={() => setHoveredPart('base')}
              onMouseLeave={() => setHoveredPart(null)}
            />

            {/* 4 Flaps (Mặt bên hộp) */}
            {/* Top-Right Flap */}
            <polygon
              points={`${fTopRight_1.x},${fTopRight_1.y} ${fTopRight_2.x},${fTopRight_2.y} ${fTopRight_3.x},${fTopRight_3.y} ${fTopRight_4.x},${fTopRight_4.y}`}
              fill={hoveredPart === 'flaps' ? '#16a34a' : '#22854b'}
              stroke="#14532d"
              strokeWidth="1.5"
              className="cursor-pointer transition-colors duration-150"
              onMouseEnter={() => setHoveredPart('flaps')}
              onMouseLeave={() => setHoveredPart(null)}
            />

            {/* Bottom-Right Flap */}
            <polygon
              points={`${fBottomRight_1.x},${fBottomRight_1.y} ${fBottomRight_2.x},${fBottomRight_2.y} ${fBottomRight_3.x},${fBottomRight_3.y} ${fBottomRight_4.x},${fBottomRight_4.y}`}
              fill={hoveredPart === 'flaps' ? '#16a34a' : '#22854b'}
              stroke="#14532d"
              strokeWidth="1.5"
              className="cursor-pointer transition-colors duration-150"
              onMouseEnter={() => setHoveredPart('flaps')}
              onMouseLeave={() => setHoveredPart(null)}
            />

            {/* Bottom-Left Flap */}
            <polygon
              points={`${fBottomLeft_1.x},${fBottomLeft_1.y} ${fBottomLeft_2.x},${fBottomLeft_2.y} ${fBottomLeft_3.x},${fBottomLeft_3.y} ${fBottomLeft_4.x},${fBottomLeft_4.y}`}
              fill={hoveredPart === 'flaps' ? '#16a34a' : '#22854b'}
              stroke="#14532d"
              strokeWidth="1.5"
              className="cursor-pointer transition-colors duration-150"
              onMouseEnter={() => setHoveredPart('flaps')}
              onMouseLeave={() => setHoveredPart(null)}
            />

            {/* Top-Left Flap */}
            <polygon
              points={`${fTopLeft_1.x},${fTopLeft_1.y} ${fTopLeft_2.x},${fTopLeft_2.y} ${fTopLeft_3.x},${fTopLeft_3.y} ${fTopLeft_4.x},${fTopLeft_4.y}`}
              fill={hoveredPart === 'flaps' ? '#16a34a' : '#22854b'}
              stroke="#14532d"
              strokeWidth="1.5"
              className="cursor-pointer transition-colors duration-150"
              onMouseEnter={() => setHoveredPart('flaps')}
              onMouseLeave={() => setHoveredPart(null)}
            />

            {/* Crease lines (Nếp gấp) - dashed gold/amber lines */}
            <line
              x1={vTop.x}
              y1={vTop.y}
              x2={vRight.x}
              y2={vRight.y}
              stroke="#fef08a"
              strokeWidth="2.5"
              strokeDasharray="5 3"
            />
            <line
              x1={vRight.x}
              y1={vRight.y}
              x2={vBottom.x}
              y2={vBottom.y}
              stroke="#fef08a"
              strokeWidth="2.5"
              strokeDasharray="5 3"
            />
            <line
              x1={vBottom.x}
              y1={vBottom.y}
              x2={vLeft.x}
              y2={vLeft.y}
              stroke="#fef08a"
              strokeWidth="2.5"
              strokeDasharray="5 3"
            />
            <line
              x1={vLeft.x}
              y1={vLeft.y}
              x2={vTop.x}
              y2={vTop.y}
              stroke="#fef08a"
              strokeWidth="2.5"
              strokeDasharray="5 3"
            />

            {/* Base label */}
            <text
              x={viewSize / 2}
              y={viewSize / 2 + 4}
              textAnchor="middle"
              className="text-xs font-semibold fill-emerald-100 pointer-events-none select-none"
            >
              ĐÁY HỘP
            </text>
            <text
              x={viewSize / 2}
              y={viewSize / 2 + 18}
              textAnchor="middle"
              className="text-[10px] font-mono fill-emerald-200 pointer-events-none select-none"
            >
              {calc.baseSide.toFixed(2)} × {calc.baseSide.toFixed(2)} cm
            </text>
          </g>

          {/* CUT PIECES (K1..K4, H1..H4) */}
          {showCutPieces && (
            <g className="transition-all duration-300">
              {/* Corner Triangles K */}
              <polygon
                points={`${k1_c.x},${k1_c.y} ${k1_t.x},${k1_t.y} ${k1_l.x},${k1_l.y}`}
                fill={hoveredPart === 'K' ? '#fee2e2' : '#ffffff'}
                stroke="#dc2626"
                strokeWidth="1.2"
                strokeDasharray="3 2"
                className="cursor-pointer transition-colors duration-150"
                onMouseEnter={() => setHoveredPart('K')}
                onMouseLeave={() => setHoveredPart(null)}
              />
              <text
                x={(k1_c.x * 2 + k1_t.x + k1_l.x) / 4}
                y={(k1_c.y * 2 + k1_t.y + k1_l.y) / 4 + 4}
                textAnchor="middle"
                className="text-xs font-bold fill-red-700 pointer-events-none"
              >
                K₁
              </text>

              <polygon
                points={`${k2_c.x},${k2_c.y} ${k2_t.x},${k2_t.y} ${k2_r.x},${k2_r.y}`}
                fill={hoveredPart === 'K' ? '#fee2e2' : '#ffffff'}
                stroke="#dc2626"
                strokeWidth="1.2"
                strokeDasharray="3 2"
                className="cursor-pointer transition-colors duration-150"
                onMouseEnter={() => setHoveredPart('K')}
                onMouseLeave={() => setHoveredPart(null)}
              />
              <text
                x={(k2_c.x * 2 + k2_t.x + k2_r.x) / 4}
                y={(k2_c.y * 2 + k2_t.y + k2_r.y) / 4 + 4}
                textAnchor="middle"
                className="text-xs font-bold fill-red-700 pointer-events-none"
              >
                K₂
              </text>

              <polygon
                points={`${k3_c.x},${k3_c.y} ${k3_b.x},${k3_b.y} ${k3_r.x},${k3_r.y}`}
                fill={hoveredPart === 'K' ? '#fee2e2' : '#ffffff'}
                stroke="#dc2626"
                strokeWidth="1.2"
                strokeDasharray="3 2"
                className="cursor-pointer transition-colors duration-150"
                onMouseEnter={() => setHoveredPart('K')}
                onMouseLeave={() => setHoveredPart(null)}
              />
              <text
                x={(k3_c.x * 2 + k3_b.x + k3_r.x) / 4}
                y={(k3_c.y * 2 + k3_b.y + k3_r.y) / 4 + 4}
                textAnchor="middle"
                className="text-xs font-bold fill-red-700 pointer-events-none"
              >
                K₃
              </text>

              <polygon
                points={`${k4_c.x},${k4_c.y} ${k4_b.x},${k4_b.y} ${k4_l.x},${k4_l.y}`}
                fill={hoveredPart === 'K' ? '#fee2e2' : '#ffffff'}
                stroke="#dc2626"
                strokeWidth="1.2"
                strokeDasharray="3 2"
                className="cursor-pointer transition-colors duration-150"
                onMouseEnter={() => setHoveredPart('K')}
                onMouseLeave={() => setHoveredPart(null)}
              />
              <text
                x={(k4_c.x * 2 + k4_b.x + k4_l.x) / 4}
                y={(k4_c.y * 2 + k4_b.y + k4_l.y) / 4 + 4}
                textAnchor="middle"
                className="text-xs font-bold fill-red-700 pointer-events-none"
              >
                K₄
              </text>

              {/* Side Notch Triangles H */}
              <polygon
                points={`${h1_apex.x},${h1_apex.y} ${h1_left.x},${h1_left.y} ${h1_right.x},${h1_right.y}`}
                fill={hoveredPart === 'H' ? '#e0f2fe' : '#ffffff'}
                stroke="#0284c7"
                strokeWidth="1.2"
                strokeDasharray="3 2"
                className="cursor-pointer transition-colors duration-150"
                onMouseEnter={() => setHoveredPart('H')}
                onMouseLeave={() => setHoveredPart(null)}
              />
              <text
                x={(h1_apex.x + h1_left.x + h1_right.x) / 3}
                y={(h1_apex.y + h1_left.y + h1_right.y) / 3 + 4}
                textAnchor="middle"
                className="text-xs font-bold fill-sky-700 pointer-events-none"
              >
                H₁
              </text>

              <polygon
                points={`${h2_apex.x},${h2_apex.y} ${h2_top.x},${h2_top.y} ${h2_bottom.x},${h2_bottom.y}`}
                fill={hoveredPart === 'H' ? '#e0f2fe' : '#ffffff'}
                stroke="#0284c7"
                strokeWidth="1.2"
                strokeDasharray="3 2"
                className="cursor-pointer transition-colors duration-150"
                onMouseEnter={() => setHoveredPart('H')}
                onMouseLeave={() => setHoveredPart(null)}
              />
              <text
                x={(h2_apex.x + h2_top.x + h2_bottom.x) / 3}
                y={(h2_apex.y + h2_top.y + h2_bottom.y) / 3 + 4}
                textAnchor="middle"
                className="text-xs font-bold fill-sky-700 pointer-events-none"
              >
                H₂
              </text>

              <polygon
                points={`${h3_apex.x},${h3_apex.y} ${h3_left.x},${h3_left.y} ${h3_right.x},${h3_right.y}`}
                fill={hoveredPart === 'H' ? '#e0f2fe' : '#ffffff'}
                stroke="#0284c7"
                strokeWidth="1.2"
                strokeDasharray="3 2"
                className="cursor-pointer transition-colors duration-150"
                onMouseEnter={() => setHoveredPart('H')}
                onMouseLeave={() => setHoveredPart(null)}
              />
              <text
                x={(h3_apex.x + h3_left.x + h3_right.x) / 3}
                y={(h3_apex.y + h3_left.y + h3_right.y) / 3 + 4}
                textAnchor="middle"
                className="text-xs font-bold fill-sky-700 pointer-events-none"
              >
                H₃
              </text>

              <polygon
                points={`${h4_apex.x},${h4_apex.y} ${h4_top.x},${h4_top.y} ${h4_bottom.x},${h4_bottom.y}`}
                fill={hoveredPart === 'H' ? '#e0f2fe' : '#ffffff'}
                stroke="#0284c7"
                strokeWidth="1.2"
                strokeDasharray="3 2"
                className="cursor-pointer transition-colors duration-150"
                onMouseEnter={() => setHoveredPart('H')}
                onMouseLeave={() => setHoveredPart(null)}
              />
              <text
                x={(h4_apex.x + h4_top.x + h4_bottom.x) / 3}
                y={(h4_apex.y + h4_top.y + h4_bottom.y) / 3 + 4}
                textAnchor="middle"
                className="text-xs font-bold fill-sky-700 pointer-events-none"
              >
                H₄
              </text>
            </g>
          )}

          {/* DIMENSION ANNOTATIONS */}
          {showDimensions && (
            <g className="pointer-events-none">
              {/* Outer square side dimension (top: 8cm) */}
              <line
                x1={sqTL.x}
                y1={sqTL.y - 14}
                x2={sqTR.x}
                y2={sqTR.y - 14}
                stroke="#475569"
                strokeWidth="1.2"
              />
              <line
                x1={sqTL.x}
                y1={sqTL.y - 19}
                x2={sqTL.x}
                y2={sqTL.y - 9}
                stroke="#475569"
                strokeWidth="1.2"
              />
              <line
                x1={sqTR.x}
                y1={sqTR.y - 19}
                x2={sqTR.x}
                y2={sqTR.y - 9}
                stroke="#475569"
                strokeWidth="1.2"
              />
              <text
                x={viewSize / 2}
                y={sqTL.y - 18}
                textAnchor="middle"
                className="text-[11px] font-semibold fill-slate-700"
              >
                Cạnh hình vuông ban đầu = 8 cm
              </text>

              {/* Corner triangle K1 leg dimension x */}
              <line
                x1={sqTL.x}
                y1={sqTL.y + 12}
                x2={toSvg(-4 + x, 4).x}
                y2={sqTL.y + 12}
                stroke="#dc2626"
                strokeWidth="1.2"
              />
              <text
                x={(sqTL.x + toSvg(-4 + x, 4).x) / 2}
                y={sqTL.y + 24}
                textAnchor="middle"
                className="text-[10px] font-mono font-bold fill-red-700"
              >
                x={x.toFixed(2)}
              </text>

              {/* H1 hypotenuse dimension (8 - 2x) */}
              <line
                x1={toSvg(-4 + x, 4).x}
                y1={sqTL.y + 6}
                x2={toSvg(4 - x, 4).x}
                y2={sqTL.y + 6}
                stroke="#0284c7"
                strokeWidth="1.2"
              />
              <text
                x={viewSize / 2}
                y={sqTL.y + 18}
                textAnchor="middle"
                className="text-[9px] font-mono fill-sky-700"
              >
                Đáy H₁ = 8 - 2x = {(8 - 2 * x).toFixed(2)}
              </text>

              {/* Height h on H1 leg */}
              <text
                x={(h1_apex.x + h1_right.x) / 2 + 10}
                y={(h1_apex.y + h1_right.y) / 2}
                textAnchor="start"
                className="text-[10px] font-mono font-semibold fill-emerald-800"
              >
                h = {calc.height.toFixed(2)} cm
              </text>
            </g>
          )}

          {/* Interactive corner handle for x */}
          <circle
            cx={toSvg(-4 + x, 4).x}
            cy={toSvg(-4 + x, 4).y}
            r="6"
            fill="#dc2626"
            stroke="#ffffff"
            strokeWidth="2"
            className="cursor-ew-resize hover:scale-125 transition-transform"
          />
        </svg>

        {/* Hover info badge */}
        {hoveredPart && (
          <div className="absolute bottom-3 left-3 right-3 bg-stone-900/90 backdrop-blur-xs text-white text-xs px-3 py-1.5 rounded-lg flex items-center justify-between shadow-lg pointer-events-none">
            {hoveredPart === 'base' && (
              <span>
                <strong>Đáy hộp vuông:</strong> Cạnh = x√2 = {calc.baseSide.toFixed(2)} cm | Diện tích = 2x² = {calc.baseArea.toFixed(2)} cm²
              </span>
            )}
            {hoveredPart === 'flaps' && (
              <span>
                <strong>Mặt bên (4 cánh gấp):</strong> Kích thước {calc.baseSide.toFixed(2)} × {calc.height.toFixed(2)} cm (Dài × Cao)
              </span>
            )}
            {hoveredPart === 'K' && (
              <span>
                <strong>Tam giác góc K:</strong> Vuông cân tại đỉnh góc, cạnh góc vuông = x = {x.toFixed(2)} cm, cạnh huyền = x√2 = {calc.kHypotenuse.toFixed(2)} cm
              </span>
            )}
            {hoveredPart === 'H' && (
              <span>
                <strong>Tam giác khía H:</strong> Vuông cân tại đỉnh đáy hộp, cạnh góc vuông = h = (4 - x)√2 = {calc.height.toFixed(2)} cm
              </span>
            )}
          </div>
        )}
      </div>

      {/* Slider for interactive control */}
      <div className="w-full max-w-[460px] mt-3 px-3 py-2 bg-stone-50 rounded-xl border border-stone-200">
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="font-semibold text-stone-700">Kích thước cạnh cắt x:</span>
          <span className="font-mono font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded border border-red-200">
            x = {x.toFixed(2)} cm
          </span>
        </div>
        <input
          type="range"
          min="0.2"
          max="3.8"
          step="0.01"
          value={x}
          onChange={(e) => onChangeX(parseFloat(e.target.value))}
          className="w-full h-2 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-red-600"
        />
        <div className="flex justify-between text-[10px] text-stone-400 mt-1 font-mono">
          <span>0.2 cm (hộp thấp, đáy rộng)</span>
          <span className="text-amber-600 font-semibold">Tối ưu: 8/3 ≈ 2.67 cm</span>
          <span>3.8 cm (hộp cao, đáy hẹp)</span>
        </div>
      </div>
    </div>
  );
};
