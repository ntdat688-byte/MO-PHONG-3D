import React from 'react';
import { CalculationResult, OPTIMAL_X, MAX_VOLUME } from '../types';

interface FunctionGraphProps {
  calc: CalculationResult;
  onChangeX: (newX: number) => void;
}

export const FunctionGraph: React.FC<FunctionGraphProps> = ({ calc, onChangeX }) => {
  const currentX = calc.x;
  const currentV = calc.volume;

  // Graph coordinate dimensions
  const width = 480;
  const height = 230;
  const padding = { top: 25, right: 30, bottom: 35, left: 45 };

  const plotWidth = width - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;

  // Domain: x in [0, 4]
  // Range: V in [0, 32]
  const xMin = 0;
  const xMax = 4;
  const vMin = 0;
  const vMax = 30;

  const toSvgX = (xVal: number) => padding.left + (xVal / (xMax - xMin)) * plotWidth;
  const toSvgY = (vVal: number) =>
    padding.top + plotHeight - (vVal / (vMax - vMin)) * plotHeight;

  // Generate SVG path for V(x) = 2 * sqrt(2) * (4*x^2 - x^3)
  const steps = 80;
  let pathD = '';
  for (let i = 0; i <= steps; i++) {
    const xVal = (i / steps) * 4;
    const vVal = 2 * Math.SQRT2 * (4 * xVal * xVal - Math.pow(xVal, 3));
    const sx = toSvgX(xVal);
    const sy = toSvgY(vVal);
    if (i === 0) pathD += `M ${sx} ${sy}`;
    else pathD += ` L ${sx} ${sy}`;
  }

  // Handle graph click
  const handleGraphClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const ratio = (clickX - padding.left) / plotWidth;
    const newX = Math.max(0.2, Math.min(3.8, ratio * 4));
    onChangeX(Math.round(newX * 100) / 100);
  };

  const optSvgX = toSvgX(OPTIMAL_X);
  const optSvgY = toSvgY(MAX_VOLUME);
  const curSvgX = toSvgX(currentX);
  const curSvgY = toSvgY(currentV);

  return (
    <div className="w-full bg-white rounded-2xl border border-stone-200 p-3.5 shadow-sm">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-stone-800">
            Khảo sát hàm thể tích V(x)
          </span>
          <span className="text-xs font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
            V(x) = 2√2·x²(4 - x)
          </span>
        </div>
        <button
          onClick={() => onChangeX(OPTIMAL_X)}
          className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-300 hover:bg-amber-100 transition-colors flex items-center gap-1"
        >
          <span>🎯</span> Đặt x = 8/3 (Cực đại)
        </button>
      </div>

      {/* SVG Curve Canvas */}
      <div className="relative w-full aspect-[2.1/1] overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-full cursor-crosshair select-none"
          onClick={handleGraphClick}
        >
          {/* Subtle Gridlines */}
          {[1, 2, 3, 4].map((gridX) => (
            <line
              key={`gx-${gridX}`}
              x1={toSvgX(gridX)}
              y1={padding.top}
              x2={toSvgX(gridX)}
              y2={padding.top + plotHeight}
              stroke="#f1f5f9"
              strokeWidth="1"
            />
          ))}
          {[10, 20, 30].map((gridV) => (
            <line
              key={`gv-${gridV}`}
              x1={padding.left}
              y1={toSvgY(gridV)}
              x2={padding.left + plotWidth}
              y2={toSvgY(gridV)}
              stroke="#f1f5f9"
              strokeWidth="1"
            />
          ))}

          {/* Area fill under curve */}
          <path
            d={`${pathD} L ${toSvgX(4)} ${toSvgY(0)} L ${toSvgX(0)} ${toSvgY(0)} Z`}
            fill="url(#curve-grad)"
            opacity="0.15"
          />

          <defs>
            <linearGradient id="curve-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#059669" />
              <stop offset="100%" stopColor="#ffffff" />
            </linearGradient>
          </defs>

          {/* Main function curve */}
          <path d={pathD} fill="none" stroke="#059669" strokeWidth="3" strokeLinecap="round" />

          {/* Axes */}
          <line
            x1={padding.left}
            y1={padding.top + plotHeight}
            x2={padding.left + plotWidth + 10}
            y2={padding.top + plotHeight}
            stroke="#64748b"
            strokeWidth="1.5"
          />
          <line
            x1={padding.left}
            y1={padding.top + plotHeight}
            x2={padding.left}
            y2={padding.top - 8}
            stroke="#64748b"
            strokeWidth="1.5"
          />

          {/* Axis Labels */}
          <text
            x={padding.left + plotWidth + 8}
            y={padding.top + plotHeight + 14}
            className="text-[11px] font-bold fill-slate-700"
          >
            x (cm)
          </text>
          <text
            x={padding.left - 5}
            y={padding.top - 12}
            className="text-[11px] font-bold fill-slate-700"
          >
            V (cm³)
          </text>

          {/* X ticks */}
          {[0, 1, 2, 8 / 3, 4].map((tickX, i) => {
            const isOpt = Math.abs(tickX - 8 / 3) < 0.01;
            return (
              <g key={`xtick-${i}`}>
                <line
                  x1={toSvgX(tickX)}
                  y1={padding.top + plotHeight}
                  x2={toSvgX(tickX)}
                  y2={padding.top + plotHeight + 4}
                  stroke={isOpt ? '#d97706' : '#64748b'}
                  strokeWidth={isOpt ? 2 : 1}
                />
                <text
                  x={toSvgX(tickX)}
                  y={padding.top + plotHeight + 16}
                  textAnchor="middle"
                  className={`text-[10px] font-mono ${
                    isOpt ? 'font-bold fill-amber-700' : 'fill-slate-600'
                  }`}
                >
                  {isOpt ? '8/3' : tickX}
                </text>
              </g>
            );
          })}

          {/* Y ticks */}
          {[10, 20, Math.round(MAX_VOLUME * 10) / 10].map((tickV, i) => {
            const isMax = Math.abs(tickV - Math.round(MAX_VOLUME * 10) / 10) < 0.01;
            return (
              <g key={`ytick-${i}`}>
                <line
                  x1={padding.left - 4}
                  y1={toSvgY(tickV)}
                  x2={padding.left}
                  y2={toSvgY(tickV)}
                  stroke={isMax ? '#d97706' : '#64748b'}
                  strokeWidth={isMax ? 2 : 1}
                />
                <text
                  x={padding.left - 8}
                  y={toSvgY(tickV) + 3}
                  textAnchor="end"
                  className={`text-[9px] font-mono ${
                    isMax ? 'font-bold fill-amber-700' : 'fill-slate-500'
                  }`}
                >
                  {tickV}
                </text>
              </g>
            );
          })}

          {/* Optimal Maximum Peak Indicator */}
          <line
            x1={optSvgX}
            y1={optSvgY}
            x2={optSvgX}
            y2={padding.top + plotHeight}
            stroke="#d97706"
            strokeWidth="1.2"
            strokeDasharray="3 3"
          />
          <line
            x1={padding.left}
            y1={optSvgY}
            x2={optSvgX}
            y2={optSvgY}
            stroke="#d97706"
            strokeWidth="1.2"
            strokeDasharray="3 3"
          />

          {/* Horizontal tangent line at peak: V'(x) = 0 */}
          <line
            x1={optSvgX - 35}
            y1={optSvgY}
            x2={optSvgX + 35}
            y2={optSvgY}
            stroke="#b45309"
            strokeWidth="1.8"
          />
          <text
            x={optSvgX}
            y={optSvgY - 10}
            textAnchor="middle"
            className="text-[10px] font-bold fill-amber-800"
          >
            V' = 0 (V_max ≈ 26.82 cm³)
          </text>
          <circle cx={optSvgX} cy={optSvgY} r="4.5" fill="#f59e0b" stroke="#ffffff" strokeWidth="2" />

          {/* Current Moving Point on Curve */}
          <line
            x1={curSvgX}
            y1={curSvgY}
            x2={curSvgX}
            y2={padding.top + plotHeight}
            stroke="#ef4444"
            strokeWidth="1.2"
            strokeDasharray="2 2"
          />
          <line
            x1={padding.left}
            y1={curSvgY}
            x2={curSvgX}
            y2={curSvgY}
            stroke="#ef4444"
            strokeWidth="1.2"
            strokeDasharray="2 2"
          />
          <circle
            cx={curSvgX}
            cy={curSvgY}
            r="6"
            fill="#ef4444"
            stroke="#ffffff"
            strokeWidth="2.5"
            className="animate-pulse shadow-md"
          />

          {/* Current position tooltip box */}
          <g transform={`translate(${Math.min(width - 110, Math.max(padding.left, curSvgX - 45))}, ${Math.max(padding.top + 5, curSvgY - 34)})`}>
            <rect
              width="90"
              height="24"
              rx="6"
              fill="#0f172a"
              opacity="0.9"
            />
            <text
              x="45"
              y="16"
              textAnchor="middle"
              className="text-[10px] font-mono font-bold fill-white"
            >
              V({currentX.toFixed(2)}) = {currentV.toFixed(2)}
            </text>
          </g>
        </svg>
      </div>

      {/* Derivative & Variation Summary */}
      <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-stone-100 text-xs text-stone-600">
        <div>
          <span className="font-semibold text-stone-800">Đạo hàm: </span>
          <span className="font-mono text-emerald-800">
            V'(x) = 2√2·x(8 - 3x)
          </span>
        </div>
        <div className="text-right font-mono">
          {currentX < OPTIMAL_X ? (
            <span className="text-emerald-600 font-semibold">
              V'(x) &gt; 0 ↗ (Đang đồng biến / Thể tích tăng)
            </span>
          ) : currentX > OPTIMAL_X ? (
            <span className="text-red-600 font-semibold">
              V'(x) &lt; 0 ↘ (Đang nghịch biến / Thể tích giảm)
            </span>
          ) : (
            <span className="text-amber-600 font-bold">
              V'(x) = 0 🎯 (ĐẠT CỰC ĐẠI)
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
