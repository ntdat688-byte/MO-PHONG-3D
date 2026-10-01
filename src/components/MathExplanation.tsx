import React, { useState } from 'react';
import { OPTIMAL_X, MAX_VOLUME } from '../types';

export const MathExplanation: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'derivative' | 'amgm' | 'geometry'>('derivative');

  return (
    <div className="w-full bg-white rounded-2xl border border-stone-200 p-4 shadow-sm text-stone-800">
      {/* Header and Method Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-200">
        <div>
          <h3 className="text-base font-bold text-stone-900 flex items-center gap-2">
            <span>📐</span> Lời giải chi tiết & Bảng biến thiên
          </h3>
          <p className="text-xs text-stone-500 mt-0.5">
            Chuẩn phương pháp thi tốt nghiệp THPT & Đánh giá năng lực
          </p>
        </div>

        {/* Tab buttons */}
        <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-lg">
          <button
            onClick={() => setActiveTab('derivative')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              activeTab === 'derivative'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Cách 1: Đạo hàm (Khảo sát)
          </button>
          <button
            onClick={() => setActiveTab('amgm')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              activeTab === 'amgm'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Cách 2: BĐT AM-GM (Cauchy)
          </button>
          <button
            onClick={() => setActiveTab('geometry')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              activeTab === 'geometry'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Phân tích hình học
          </button>
        </div>
      </div>

      {/* Tab Content: DERIVATIVE */}
      {activeTab === 'derivative' && (
        <div className="mt-3.5 space-y-3.5 text-xs leading-relaxed">
          <div className="bg-emerald-50/60 border border-emerald-200 p-3 rounded-xl text-emerald-950">
            <div className="font-bold text-sm text-emerald-900 mb-1">
              1. Thiết lập hàm thể tích V(x)
            </div>
            <p>
              Gọi cạnh góc vuông của các tam giác <span className="font-semibold text-red-700">K₁, K₂, K₃, K₄</span> là{' '}
              <span className="font-bold text-red-700 font-mono">x</span> (điều kiện: 0 &lt; x &lt; 4).
            </p>
            <ul className="list-disc list-inside mt-1.5 space-y-1 font-mono text-[11px] text-emerald-900">
              <li>
                Cạnh đáy hình hộp: <strong>b = x√2</strong> (bằng cạnh huyền tam giác K)
              </li>
              <li>
                Diện tích đáy: <strong>S = b² = (x√2)² = 2x²</strong>
              </li>
              <li>
                Cạnh huyền của tam giác H: <strong>8 - 2x</strong>
              </li>
              <li>
                Chiều cao hình hộp: <strong>h = (8 - 2x) / √2 = (4 - x)√2</strong>
              </li>
              <li className="font-bold text-emerald-800 text-xs">
                Thể tích: V(x) = S · h = 2x² · (4 - x)√2 = 2√2·(4x² - x³)
              </li>
            </ul>
          </div>

          <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl">
            <div className="font-bold text-sm text-slate-900 mb-1">
              2. Tính đạo hàm và tìm điểm dừng
            </div>
            <div className="space-y-1 font-mono text-slate-800">
              <p>V'(x) = 2√2 · (8x - 3x²) = 2√2 · x · (8 - 3x)</p>
              <p>
                Cho V'(x) = 0 ⇔ 2√2·x(8 - 3x) = 0 ⇔{' '}
                <span className="bg-amber-100 text-amber-900 px-1.5 py-0.5 rounded font-bold">
                  x = 8/3 (cm)
                </span>{' '}
                (do x ∈ (0; 4)).
              </p>
            </div>
          </div>

          {/* Bảng biến thiên */}
          <div className="border border-stone-300 rounded-xl overflow-hidden">
            <div className="bg-stone-100 px-3 py-1.5 font-bold text-xs text-stone-800 border-b border-stone-200">
              Bảng biến thiên hàm số V(x) trên khoảng (0; 4)
            </div>
            <div className="p-3 bg-white font-mono text-xs">
              <div className="grid grid-cols-5 text-center items-center py-1 border-b border-stone-100">
                <div className="font-bold text-stone-600">x</div>
                <div className="text-stone-400">0</div>
                <div className="text-stone-400"></div>
                <div className="font-bold text-amber-600 bg-amber-50 rounded py-0.5">8/3</div>
                <div className="text-stone-400">4</div>
              </div>

              <div className="grid grid-cols-5 text-center items-center py-2 border-b border-stone-100">
                <div className="font-bold text-stone-600">V'(x)</div>
                <div className="text-stone-400">|</div>
                <div className="font-bold text-emerald-600">+</div>
                <div className="font-bold text-stone-800">0</div>
                <div className="font-bold text-red-600">-</div>
              </div>

              <div className="grid grid-cols-5 text-center items-center py-3">
                <div className="font-bold text-stone-600">V(x)</div>
                <div className="text-stone-400 text-[11px] self-end">0</div>
                <div className="text-emerald-600 font-bold">↗</div>
                <div className="font-bold text-amber-800 bg-amber-100/80 px-2 py-1 rounded text-sm shadow-xs">
                  512√2 / 27
                  <div className="text-[10px] font-normal text-amber-900">≈ 26.82 cm³</div>
                </div>
                <div className="text-stone-400 text-[11px] self-end">0</div>
              </div>
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-200 p-3 rounded-xl flex items-center justify-between text-amber-900 font-medium">
            <div>
              <strong>Kết luận:</strong> Thể tích lớn nhất của khối hộp là{' '}
              <span className="font-bold font-mono text-amber-800 text-sm">
                V_max = 512√2 / 27 cm³
              </span>{' '}
              khi <span className="font-bold font-mono text-amber-800">x = 8/3 cm</span>.
            </div>
            <div className="text-xs bg-amber-200/60 px-2.5 py-1 rounded-lg font-bold">
              ≈ 26.82 cm³
            </div>
          </div>
        </div>
      )}

      {/* Tab Content: AM-GM (CAUCHY) */}
      {activeTab === 'amgm' && (
        <div className="mt-3.5 space-y-3.5 text-xs leading-relaxed">
          <div className="bg-sky-50/70 border border-sky-200 p-3.5 rounded-xl text-sky-950">
            <div className="font-bold text-sm text-sky-900 mb-1">
              Kỹ thuật cân bằng hệ số trong Bất đẳng thức AM-GM
            </div>
            <p>
              Thể tích cần tối ưu hóa:{' '}
              <span className="font-bold font-mono text-sky-900">
                V(x) = 2√2 · [x²(4 - x)]
              </span>{' '}
              với x ∈ (0; 4).
            </p>
            <p className="mt-1.5">
              Để áp dụng BĐT Cauchy cho 3 số dương triệt tiêu ẩn x ở tổng, ta tách x thành{' '}
              <span className="font-mono font-bold text-sky-800">x/2 + x/2 + (4 - x) = 4</span> (hằng số)!
            </p>
          </div>

          <div className="bg-white border border-stone-200 p-3.5 rounded-xl space-y-2 font-mono text-stone-800">
            <p className="text-stone-600 text-[11px]">Biến đổi biểu thức trong ngoặc:</p>
            <div className="p-2 bg-stone-50 rounded-lg text-center font-bold text-sm text-stone-900">
              x²(4 - x) = 4 · (x/2) · (x/2) · (4 - x)
            </div>
            <p className="mt-2 text-stone-600 text-[11px]">
              Áp dụng BĐT AM-GM cho 3 số dương (x/2), (x/2) và (4 - x):
            </p>
            <div className="p-2.5 bg-emerald-50 text-emerald-900 rounded-lg text-center font-bold">
              (x/2) · (x/2) · (4 - x) ≤ [ (x/2 + x/2 + 4 - x) / 3 ]³ = (4/3)³ = 64 / 27
            </div>
            <p className="text-stone-600 text-[11px] mt-2">Nhân cả 2 vế với 4 và 2√2:</p>
            <div className="p-2.5 bg-amber-50 text-amber-900 rounded-lg text-center font-bold text-sm">
              V(x) ≤ 2√2 · 4 · (64 / 27) = 512√2 / 27 (cm³)
            </div>
          </div>

          <div className="bg-amber-50/80 border border-amber-200 p-3 rounded-xl text-amber-950 font-medium">
            <div className="font-bold mb-1">Dấu bằng xảy ra khi và chỉ khi:</div>
            <div className="font-mono font-bold text-amber-800">
              x/2 = 4 - x ⇔ 3x/2 = 4 ⇔ x = 8/3 (cm) (thỏa mãn 0 &lt; x &lt; 4).
            </div>
            <p className="mt-1 text-[11px] text-amber-800">
              💡 Đây là bí quyết giải siêu nhanh bài toán trong các đề thi trắc nghiệm (chỉ mất ~20 giây)!
            </p>
          </div>
        </div>
      )}

      {/* Tab Content: GEOMETRIC PROOF */}
      {activeTab === 'geometry' && (
        <div className="mt-3.5 space-y-3 text-xs leading-relaxed">
          <div className="bg-stone-50 border border-stone-200 p-3 rounded-xl space-y-2">
            <div className="font-bold text-sm text-stone-900">
              Vì sao lại cắt 8 tam giác và các kích thước được tính như thế nào?
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
              <div className="bg-white p-2.5 rounded-lg border border-stone-200">
                <span className="font-bold text-red-700">4 tam giác góc K:</span>
                <p className="mt-1 text-stone-600">
                  Nằm tại 4 góc của hình vuông ban đầu. Mỗi góc hình vuông là 90° nên tam giác K là vuông cân tại góc vuông này.
                </p>
                <p className="mt-1 font-mono text-[11px] text-stone-800">
                  Cạnh góc vuông = x ⇒ Cạnh huyền = x√2.
                </p>
              </div>

              <div className="bg-white p-2.5 rounded-lg border border-stone-200">
                <span className="font-bold text-sky-700">4 tam giác khía H:</span>
                <p className="mt-1 text-stone-600">
                  Khi gập 2 mặt bên kế cận vuông góc với đáy, mép của 2 mặt bên phải giáp sát nhau ở góc đứng, tạo thành khe góc 90°.
                </p>
                <p className="mt-1 font-mono text-[11px] text-stone-800">
                  Cạnh huyền H = 8 - 2x ⇒ Cạnh góc vuông h = (4 - x)√2.
                </p>
              </div>
            </div>
          </div>

          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-950">
            <div className="font-bold text-xs text-emerald-900">Tỉ lệ vàng của hình hộp tối ưu:</div>
            <div className="mt-1 font-mono text-xs">
              Tại điểm cực đại x = 8/3:
              <br />
              • Cạnh đáy: <strong>b = 8√2 / 3 ≈ 3.77 cm</strong>
              <br />
              • Chiều cao: <strong>h = 4√2 / 3 ≈ 1.89 cm</strong>
              <br />
              • Nhận xét thú vị: <strong>b = 2h</strong> (Cạnh đáy gấp đúng 2 lần chiều cao)!
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
