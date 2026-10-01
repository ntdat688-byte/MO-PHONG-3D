import React, { useState } from 'react';

export const ProblemCard: React.FC = () => {
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <div className="w-full bg-white rounded-2xl border border-stone-200 p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="px-2.5 py-1 bg-blue-100 text-blue-900 rounded-lg text-xs font-bold shrink-0 mt-0.5">
            Câu 3
          </span>
          <div>
            <h2 className="text-sm sm:text-base font-semibold text-stone-900 leading-snug">
              Từ hình vuông có cạnh bằng <span className="font-bold text-red-700">8 cm</span> người ta cắt bỏ các tam giác vuông cân tạo thành hình tô đậm như hình vẽ, biết các tam giác <span className="font-bold text-sky-700">H₁, H₂, H₃, H₄</span> bằng nhau và <span className="font-bold text-red-700">K₁, K₂, K₃, K₄</span> bằng nhau. Sau đó người ta gập thành hình hộp chữ nhật không nắp.
            </h2>
            <p className="mt-1 text-sm font-bold text-emerald-800">
              👉 Yêu cầu: Tính thể tích lớn nhất của khối hộp chữ nhật đó.
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-stone-400 hover:text-stone-600 text-xs px-2 py-1 rounded border border-stone-200 shrink-0"
        >
          {isExpanded ? 'Thu gọn ▲' : 'Chi tiết ▼'}
        </button>
      </div>

      {isExpanded && (
        <div className="mt-3 pt-3 border-t border-stone-100 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          <div className="p-2 bg-stone-50 rounded-lg border border-stone-100">
            <span className="text-stone-500 block text-[11px]">Hình vuông ban đầu</span>
            <span className="font-bold text-stone-800">Cạnh = 8 cm</span>
          </div>
          <div className="p-2 bg-red-50/60 rounded-lg border border-red-100">
            <span className="text-red-700 block text-[11px]">4 tam giác góc K</span>
            <span className="font-bold text-red-900">Cạnh góc vuông = x</span>
          </div>
          <div className="p-2 bg-sky-50/60 rounded-lg border border-sky-100">
            <span className="text-sky-700 block text-[11px]">4 tam giác khía H</span>
            <span className="font-bold text-sky-900">Cạnh huyền = 8 - 2x</span>
          </div>
          <div className="p-2 bg-emerald-50/60 rounded-lg border border-emerald-100">
            <span className="text-emerald-700 block text-[11px]">Kết quả tối ưu</span>
            <span className="font-bold text-emerald-900">V_max = 512√2 / 27 cm³</span>
          </div>
        </div>
      )}
    </div>
  );
};
