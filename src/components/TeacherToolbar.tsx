import React from 'react';
import { GeometryState, CalculationResult, OPTIMAL_X } from '../types';

interface TeacherToolbarProps {
  state: GeometryState;
  calc: CalculationResult;
  viewMode: 'split' | '2d' | '3d' | 'graph';
  isPresentationMode: boolean;
  onSetViewMode: (mode: 'split' | '2d' | '3d' | 'graph') => void;
  onTogglePresentationMode: () => void;
  onToggleFullscreen: () => void;
  onReset: () => void;
  onSetOptimal: () => void;
  onUpdateState: (patch: Partial<GeometryState>) => void;
}

export const TeacherToolbar: React.FC<TeacherToolbarProps> = ({
  state,
  calc,
  viewMode,
  isPresentationMode,
  onSetViewMode,
  onTogglePresentationMode,
  onToggleFullscreen,
  onReset,
  onSetOptimal,
  onUpdateState,
}) => {
  return (
    <header className="w-full bg-white/95 backdrop-blur-md border-b border-stone-200 sticky top-0 z-30 px-3 sm:px-4 py-2 shadow-xs transition-colors">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Brand Identity - TOÁN THẦY ĐẠT */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-emerald-700 flex items-center justify-center text-white font-black text-sm tracking-tighter shadow-xs">
            TĐ
          </div>
          <div className="leading-tight">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-stone-900 text-sm sm:text-base tracking-tight">
                Toán Thầy Đạt
              </span>
              <a
                href="tel:0353724688"
                className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-1.5 py-0.5 rounded transition-colors flex items-center gap-1"
                title="Gọi tư vấn học tập: 0353.724.688"
              >
                <span>📞</span>
                <span>0353.724.688</span>
              </a>
            </div>
            <p className="text-[11px] text-stone-500 hidden md:block">
              Mô phỏng hình học: Cắt gập hộp chữ nhật không nắp (V_max)
            </p>
          </div>
        </div>

        {/* Center: View Modes (Compact Segmented Tabs) */}
        <div className="flex items-center gap-0.5 p-0.5 bg-stone-100 rounded-lg text-xs shrink-0">
          <button
            onClick={() => onSetViewMode('split')}
            className={`px-2.5 py-1 font-medium rounded-md transition-all ${
              viewMode === 'split'
                ? 'bg-white text-stone-900 shadow-xs font-semibold'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            2D & 3D
          </button>
          <button
            onClick={() => onSetViewMode('2d')}
            className={`px-2.5 py-1 font-medium rounded-md transition-all ${
              viewMode === '2d'
                ? 'bg-white text-stone-900 shadow-xs font-semibold'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Mặt phẳng 2D
          </button>
          <button
            onClick={() => onSetViewMode('3d')}
            className={`px-2.5 py-1 font-medium rounded-md transition-all ${
              viewMode === '3d'
                ? 'bg-white text-stone-900 shadow-xs font-semibold'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Gập hộp 3D
          </button>
          <button
            onClick={() => onSetViewMode('graph')}
            className={`px-2.5 py-1 font-medium rounded-md transition-all ${
              viewMode === 'graph'
                ? 'bg-white text-stone-900 shadow-xs font-semibold'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Đồ thị & Lời giải
          </button>
        </div>

        {/* Right: Quick Action Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Optimal Button */}
          <button
            onClick={onSetOptimal}
            className={`px-2 py-1 text-xs font-semibold rounded-md border transition-colors flex items-center gap-1 ${
              calc.isOptimal
                ? 'bg-amber-100 text-amber-900 border-amber-400 font-bold'
                : 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100'
            }`}
            title="Đặt x = 8/3 cm để đạt thể tích lớn nhất"
          >
            <span>🎯</span>
            <span className="hidden sm:inline">V_max:</span>
            <span>x = 8/3</span>
          </button>

          {/* Toggle Separate Pieces */}
          <button
            onClick={() =>
              onUpdateState({
                separateCutPieces: state.separateCutPieces > 0 ? 0 : 1,
              })
            }
            className={`hidden sm:inline-flex px-2 py-1 text-xs font-medium rounded-md border transition-colors ${
              state.separateCutPieces > 0
                ? 'bg-sky-100 text-sky-900 border-sky-300 font-semibold'
                : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
            }`}
            title="Tách rời hoặc ghép 8 tam giác cắt"
          >
            {state.separateCutPieces > 0 ? '✓ Tách phôi' : 'Tách 8 tam giác'}
          </button>

          {/* Presentation Mode Toggle */}
          <button
            onClick={onTogglePresentationMode}
            className={`px-2.5 py-1 text-xs font-semibold rounded-md border transition-colors flex items-center gap-1 ${
              isPresentationMode
                ? 'bg-emerald-700 text-white border-emerald-800 shadow-xs'
                : 'bg-stone-900 text-white border-stone-900 hover:bg-stone-800'
            }`}
            title="Chế độ trình chiếu phóng to dành cho máy chiếu lớp học"
          >
            <span>📺</span>
            <span className="hidden lg:inline">{isPresentationMode ? 'Thoát' : 'Trình Chiếu'}</span>
          </button>

          {/* Fullscreen Button */}
          <button
            onClick={onToggleFullscreen}
            className="p-1 text-stone-600 hover:text-stone-900 bg-white border border-stone-200 rounded-md hover:bg-stone-50 transition-colors"
            title="Toàn màn hình (F)"
          >
            ⛶
          </button>
        </div>
      </div>
    </header>
  );
};
