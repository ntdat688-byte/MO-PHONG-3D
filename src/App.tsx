import React, { useState, useEffect, useCallback } from 'react';
import { GeometryState, calculateGeometry, OPTIMAL_X } from './types';
import { TeacherToolbar } from './components/TeacherToolbar';
import { ProblemCard } from './components/ProblemCard';
import { StepGuide, PRESENTATION_STEPS } from './components/StepGuide';
import { Simulation2D } from './components/Simulation2D';
import { Simulation3D } from './components/Simulation3D';
import { FunctionGraph } from './components/FunctionGraph';
import { MathExplanation } from './components/MathExplanation';
import { StudentQuiz } from './components/StudentQuiz';

export default function App() {
  const [geoState, setGeoState] = useState<GeometryState>({
    x: 2.2, // initial non-optimal so students can optimize it!
    foldAngle: 0,
    showCutPieces: true,
    separateCutPieces: 0,
    showBaseGrid: true,
    showDimensions: true,
    showWaterVolume: true,
    autoRotate3D: false,
    isPlayingFold: false,
  });

  const [currentStep, setCurrentStep] = useState<number>(1);
  const [viewMode, setViewMode] = useState<'split' | '2d' | '3d' | 'graph'>('split');
  const [isPresentationMode, setIsPresentationMode] = useState<boolean>(false);
  const [activeBottomTab, setActiveBottomTab] = useState<'graph' | 'explanation' | 'quiz'>('graph');

  const calc = calculateGeometry(geoState.x);

  const updateState = useCallback((patch: Partial<GeometryState>) => {
    setGeoState((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleChangeX = useCallback((newX: number) => {
    setGeoState((prev) => ({ ...prev, x: Math.max(0.2, Math.min(3.8, newX)) }));
  }, []);

  const handleChangeFoldAngle = useCallback(
    (angle: number | ((prev: number) => number)) => {
      setGeoState((prev) => {
        const val = typeof angle === 'function' ? angle(prev.foldAngle) : angle;
        return { ...prev, foldAngle: Math.max(0, Math.min(90, val)) };
      });
    },
    []
  );

  const handleTogglePlayFold = useCallback(() => {
    setGeoState((prev) => ({ ...prev, isPlayingFold: !prev.isPlayingFold }));
  }, []);

  const handleReset = useCallback(() => {
    setGeoState({
      x: 2.0,
      foldAngle: 0,
      showCutPieces: true,
      separateCutPieces: 0,
      showBaseGrid: true,
      showDimensions: true,
      showWaterVolume: true,
      autoRotate3D: false,
      isPlayingFold: false,
    });
    setCurrentStep(1);
  }, []);

  const handleSetOptimal = useCallback(() => {
    setGeoState((prev) => ({
      ...prev,
      x: OPTIMAL_X,
      foldAngle: 90,
    }));
    setActiveBottomTab('graph');
  }, []);

  // Step change behavior to automatically configure visuals for classroom demonstration
  const handleSelectStep = (stepNumber: number) => {
    setCurrentStep(stepNumber);
    if (stepNumber === 1) {
      // Step 1: Flat original square with cutouts attached
      updateState({ foldAngle: 0, separateCutPieces: 0, isPlayingFold: false });
      setViewMode('split');
    } else if (stepNumber === 2) {
      // Step 2: Separate cut pieces
      updateState({ foldAngle: 0, separateCutPieces: 1, isPlayingFold: false });
      setViewMode('2d');
    } else if (stepNumber === 3) {
      // Step 3: Folding in 3D
      updateState({ separateCutPieces: 0, foldAngle: 45, isPlayingFold: true });
      setViewMode('3d');
    } else if (stepNumber === 4) {
      // Step 4: Optimization and graph
      updateState({ foldAngle: 90, isPlayingFold: false, x: OPTIMAL_X });
      setActiveBottomTab('graph');
      setViewMode('split');
    } else if (stepNumber === 5) {
      // Step 5: Full mathematical proof
      updateState({ foldAngle: 90, isPlayingFold: false, x: OPTIMAL_X });
      setActiveBottomTab('explanation');
      setViewMode('split');
    }
  };

  const handleNextStep = () => {
    if (currentStep < PRESENTATION_STEPS.length) {
      handleSelectStep(currentStep + 1);
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 1) {
      handleSelectStep(currentStep - 1);
    }
  };

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  // Keyboard navigation for teachers using clicker/keyboard
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in an input
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) return;

      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        handleNextStep();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        handlePrevStep();
      } else if (e.key === ' ') {
        e.preventDefault();
        handleTogglePlayFold();
      } else if (e.key.toLowerCase() === 'f') {
        handleToggleFullscreen();
      } else if (e.key.toLowerCase() === 'p') {
        setIsPresentationMode((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentStep, handleNextStep, handlePrevStep, handleTogglePlayFold]);

  return (
    <div
      className={`min-h-screen font-sans transition-colors ${
        isPresentationMode ? 'bg-stone-900 text-stone-100' : 'bg-stone-100 text-stone-900'
      }`}
    >
      {/* Top Teacher Toolbar */}
      <TeacherToolbar
        state={geoState}
        calc={calc}
        viewMode={viewMode}
        isPresentationMode={isPresentationMode}
        onSetViewMode={setViewMode}
        onTogglePresentationMode={() => setIsPresentationMode(!isPresentationMode)}
        onToggleFullscreen={handleToggleFullscreen}
        onReset={handleReset}
        onSetOptimal={handleSetOptimal}
        onUpdateState={updateState}
      />

      <main className="max-w-7xl mx-auto px-4 py-4 space-y-4">
        {/* Problem Card (Hidden in presentation mode if desired, or compact) */}
        {!isPresentationMode && <ProblemCard />}

        {/* Step Guide Bar */}
        <StepGuide
          currentStep={currentStep}
          onSelectStep={handleSelectStep}
          onNextStep={handleNextStep}
          onPrevStep={handlePrevStep}
        />

        {/* Live Metrics Header Bar for Projection */}
        <div
          className={`grid grid-cols-2 sm:grid-cols-5 gap-2.5 p-3 rounded-2xl border shadow-xs transition-colors ${
            isPresentationMode
              ? 'bg-stone-800/90 border-stone-700 text-stone-100'
              : 'bg-white border-stone-200 text-stone-900'
          }`}
        >
          <div className="p-2 rounded-xl bg-red-500/10 border border-red-500/20">
            <span className="text-[11px] font-semibold text-red-500 block">
              Biến số x (Cạnh góc vuông K)
            </span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-xl font-mono font-bold text-red-600">
                {calc.x.toFixed(2)}
              </span>
              <span className="text-xs text-red-500 font-mono">cm</span>
            </div>
          </div>

          <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
            <span className="text-[11px] font-semibold text-emerald-600 block">
              Cạnh đáy hộp (b = x√2)
            </span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-xl font-mono font-bold text-emerald-700">
                {calc.baseSide.toFixed(2)}
              </span>
              <span className="text-xs text-emerald-600 font-mono">cm</span>
            </div>
          </div>

          <div className="p-2 rounded-xl bg-sky-500/10 border border-sky-500/20">
            <span className="text-[11px] font-semibold text-sky-600 block">
              Chiều cao hộp (h)
            </span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-xl font-mono font-bold text-sky-700">
                {calc.height.toFixed(2)}
              </span>
              <span className="text-xs text-sky-600 font-mono">cm</span>
            </div>
          </div>

          <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/20">
            <span className="text-[11px] font-semibold text-purple-600 block">
              Diện tích đáy (S = b²)
            </span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-xl font-mono font-bold text-purple-700">
                {calc.baseArea.toFixed(2)}
              </span>
              <span className="text-xs text-purple-600 font-mono">cm²</span>
            </div>
          </div>

          <div className="col-span-2 sm:col-span-1 p-2 rounded-xl bg-amber-500/10 border border-amber-500/30">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-amber-600">
                Thể tích khối hộp (V)
              </span>
              {calc.isOptimal && (
                <span className="text-[10px] font-bold text-amber-600 bg-amber-100 px-1 rounded animate-pulse">
                  MAX
                </span>
              )}
            </div>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-2xl font-mono font-black text-amber-600">
                {calc.volume.toFixed(2)}
              </span>
              <span className="text-xs text-amber-600 font-mono">cm³</span>
            </div>
          </div>
        </div>

        {/* Interactive Simulation Viewport (2D & 3D) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* 2D Flat Simulation Column */}
          {(viewMode === 'split' || viewMode === '2d') && (
            <div
              className={`rounded-2xl border p-4 shadow-sm flex flex-col items-center transition-colors ${
                isPresentationMode
                  ? 'bg-stone-800/90 border-stone-700'
                  : 'bg-white border-stone-200'
              } ${viewMode === '2d' ? 'lg:col-span-2 max-w-2xl mx-auto w-full' : ''}`}
            >
              <div className="w-full flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  <h3
                    className={`font-bold text-sm ${
                      isPresentationMode ? 'text-stone-100' : 'text-stone-900'
                    }`}
                  >
                    Mặt phẳng 2D: Cắt 8 tam giác & Phôi gấp
                  </h3>
                </div>
                <div className="flex items-center gap-1.5 text-xs">
                  <button
                    onClick={() =>
                      updateState({
                        separateCutPieces: geoState.separateCutPieces > 0 ? 0 : 1,
                      })
                    }
                    className={`px-2 py-0.5 rounded text-[11px] font-medium border ${
                      geoState.separateCutPieces > 0
                        ? 'bg-sky-50 text-sky-700 border-sky-300'
                        : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
                    }`}
                  >
                    {geoState.separateCutPieces > 0 ? 'Ghép lại' : 'Tách rời mảnh'}
                  </button>
                  <button
                    onClick={() =>
                      updateState({ showDimensions: !geoState.showDimensions })
                    }
                    className={`px-2 py-0.5 rounded text-[11px] font-medium border ${
                      geoState.showDimensions
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                        : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
                    }`}
                  >
                    {geoState.showDimensions ? 'Ẩn kích thước' : 'Hiện kích thước'}
                  </button>
                </div>
              </div>

              <Simulation2D state={geoState} calc={calc} onChangeX={handleChangeX} />
            </div>
          )}

          {/* 3D Folding Simulation Column */}
          {(viewMode === 'split' || viewMode === '3d') && (
            <div
              className={`rounded-2xl border p-4 shadow-sm flex flex-col items-center transition-colors ${
                isPresentationMode
                  ? 'bg-stone-800/90 border-stone-700'
                  : 'bg-white border-stone-200'
              } ${viewMode === '3d' ? 'lg:col-span-2 max-w-2xl mx-auto w-full' : ''}`}
            >
              <div className="w-full flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-sky-500" />
                  <h3
                    className={`font-bold text-sm ${
                      isPresentationMode ? 'text-stone-100' : 'text-stone-900'
                    }`}
                  >
                    Không gian 3D: Quá trình gập nếp thành hộp
                  </h3>
                </div>
                <div className="flex items-center gap-1.5 text-xs">
                  <button
                    onClick={() =>
                      updateState({ autoRotate3D: !geoState.autoRotate3D })
                    }
                    className={`px-2 py-0.5 rounded text-[11px] font-medium border ${
                      geoState.autoRotate3D
                        ? 'bg-purple-50 text-purple-700 border-purple-300'
                        : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
                    }`}
                  >
                    {geoState.autoRotate3D ? 'Dừng xoay 3D' : 'Tự xoay 3D'}
                  </button>
                  <button
                    onClick={() =>
                      updateState({ showWaterVolume: !geoState.showWaterVolume })
                    }
                    className={`px-2 py-0.5 rounded text-[11px] font-medium border ${
                      geoState.showWaterVolume
                        ? 'bg-sky-50 text-sky-700 border-sky-300'
                        : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
                    }`}
                  >
                    {geoState.showWaterVolume ? 'Ẩn khối thể tích' : 'Hiện khối thể tích'}
                  </button>
                </div>
              </div>

              <Simulation3D
                state={geoState}
                calc={calc}
                onChangeFoldAngle={handleChangeFoldAngle}
                onTogglePlayFold={handleTogglePlayFold}
              />
            </div>
          )}
        </div>

        {/* Lower Pedagogical Tabs: Graph, Explanation, Student Challenge */}
        <div className="space-y-3">
          {/* Bottom Tabs Switcher */}
          <div className="flex items-center gap-2 border-b border-stone-200 pb-2">
            <button
              onClick={() => setActiveBottomTab('graph')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 ${
                activeBottomTab === 'graph'
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-50'
              }`}
            >
              <span>📈</span>
              <span>Đồ thị hàm số V(x)</span>
            </button>
            <button
              onClick={() => setActiveBottomTab('explanation')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 ${
                activeBottomTab === 'explanation'
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-50'
              }`}
            >
              <span>📝</span>
              <span>Lời giải chi tiết & Bảng biến thiên</span>
            </button>
            <button
              onClick={() => setActiveBottomTab('quiz')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 ${
                activeBottomTab === 'quiz'
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-50'
              }`}
            >
              <span>🎮</span>
              <span>Tương tác học sinh & Trắc nghiệm</span>
            </button>
          </div>

          {/* Active Tab Component */}
          {activeBottomTab === 'graph' && (
            <FunctionGraph calc={calc} onChangeX={handleChangeX} />
          )}

          {activeBottomTab === 'explanation' && <MathExplanation />}

          {activeBottomTab === 'quiz' && (
            <StudentQuiz calc={calc} onChangeX={handleChangeX} />
          )}
        </div>

        {/* Teacher Remote & Branding Footer */}
        <footer className="pt-4 pb-6 text-center text-xs text-stone-500 font-medium border-t border-stone-200/60 mt-6 space-y-1">
          <div className="flex items-center justify-center gap-2 text-stone-700 font-semibold">
            <span>Toán Thầy Đạt</span>
            <span aria-hidden="true">·</span>
            <a href="tel:0353724688" className="text-emerald-700 hover:underline">
              SĐT: 0353.724.688
            </a>
            <span aria-hidden="true">·</span>
            <span className="text-stone-500 font-normal">Chuyên đề Khảo sát hàm số & Tối ưu hóa thể tích</span>
          </div>
          <p className="text-[11px] text-stone-400">
            Phím tắt trình chiếu: <strong>[← / →]</strong> Chuyển bước ·{' '}
            <strong>[Space]</strong> Bật/Tắt gập hộp 3D · <strong>[F]</strong> Toàn màn hình ·{' '}
            <strong>[P]</strong> Chế độ Trình chiếu
          </p>
        </footer>
      </main>
    </div>
  );
}
