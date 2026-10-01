import React from 'react';

export interface StepInfo {
  step: number;
  title: string;
  shortDesc: string;
  badge: string;
}

export const PRESENTATION_STEPS: StepInfo[] = [
  {
    step: 1,
    title: '1. Khảo Sát Hình Vuông & Đề Bài',
    shortDesc: 'Hình vuông cạnh 8cm ban đầu với 8 tam giác vuông cân K₁, K₂, K₃, K₄ và H₁, H₂, H₃, H₄.',
    badge: 'Bước 1',
  },
  {
    step: 2,
    title: '2. Cắt Bỏ 8 Tam Giác (Tách Phôi)',
    shortDesc: 'Cắt 4 góc K và 4 khía H để thu được phôi gập chữ thập màu xanh lá.',
    badge: 'Bước 2',
  },
  {
    step: 3,
    title: '3. Gập Nếp Dựng Hộp Chữ Nhật 3D',
    shortDesc: 'Gập 4 mặt bên theo 4 nếp gấp với góc 90° để tạo thành hộp không nắp hoàn chỉnh.',
    badge: 'Bước 3',
  },
  {
    step: 4,
    title: '4. Khảo Sát Đồ Thị & Cực Đại Thể Tích',
    shortDesc: 'Quan sát đồ thị hàm số V(x) = 2√2·x²(4-x) và tìm đỉnh cực đại tại x = 8/3 cm.',
    badge: 'Bước 4',
  },
  {
    step: 5,
    title: '5. Lời Giải Chuẩn & Bảng Biến Thiên',
    shortDesc: 'Chứng minh bằng Đạo hàm Giải tích 12 và Bất đẳng thức AM-GM (Cauchy).',
    badge: 'Bước 5',
  },
];

interface StepGuideProps {
  currentStep: number;
  onSelectStep: (stepNumber: number) => void;
  onNextStep: () => void;
  onPrevStep: () => void;
}

export const StepGuide: React.FC<StepGuideProps> = ({
  currentStep,
  onSelectStep,
  onNextStep,
  onPrevStep,
}) => {
  return (
    <div className="w-full bg-white rounded-2xl border border-stone-200 p-3 shadow-sm">
      {/* Top Stepper Bar */}
      <div className="flex items-center justify-between gap-1 overflow-x-auto pb-1">
        {PRESENTATION_STEPS.map((s) => {
          const isActive = s.step === currentStep;
          const isPassed = s.step < currentStep;

          return (
            <button
              key={s.step}
              onClick={() => onSelectStep(s.step)}
              className={`flex-1 min-w-[120px] p-2 rounded-xl text-left transition-all border ${
                isActive
                  ? 'bg-emerald-50 border-emerald-500 shadow-xs'
                  : isPassed
                  ? 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
                  : 'bg-white border-transparent text-stone-400 hover:bg-stone-50'
              }`}
            >
              <div className="flex items-center gap-1.5 mb-0.5">
                <span
                  className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold ${
                    isActive
                      ? 'bg-emerald-600 text-white'
                      : isPassed
                      ? 'bg-stone-300 text-stone-700'
                      : 'bg-stone-200 text-stone-500'
                  }`}
                >
                  {s.step}
                </span>
                <span
                  className={`text-[11px] font-bold truncate ${
                    isActive ? 'text-emerald-900' : 'text-stone-700'
                  }`}
                >
                  {s.title.split('. ')[1]}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Current Step Description & Prev/Next Navigation */}
      <div className="flex items-center justify-between mt-2 pt-2 border-t border-stone-100 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-bold text-emerald-800 bg-emerald-100/70 px-2 py-0.5 rounded text-[11px]">
            {PRESENTATION_STEPS[currentStep - 1].badge}
          </span>
          <span className="text-stone-700 font-medium">
            {PRESENTATION_STEPS[currentStep - 1].shortDesc}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 ml-2">
          <button
            onClick={onPrevStep}
            disabled={currentStep === 1}
            className="px-2.5 py-1 text-xs font-semibold rounded-lg border border-stone-200 bg-white hover:bg-stone-50 disabled:opacity-30 disabled:pointer-events-none transition-colors"
          >
            ← Bước trước
          </button>
          <button
            onClick={onNextStep}
            disabled={currentStep === PRESENTATION_STEPS.length}
            className="px-3 py-1 text-xs font-semibold rounded-lg bg-emerald-700 text-white hover:bg-emerald-800 disabled:opacity-30 disabled:pointer-events-none transition-colors shadow-xs"
          >
            Bước tiếp theo →
          </button>
        </div>
      </div>
    </div>
  );
};
