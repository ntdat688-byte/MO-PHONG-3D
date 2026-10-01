import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { CalculationResult, OPTIMAL_X, MAX_VOLUME } from '../types';

interface StudentQuizProps {
  calc: CalculationResult;
  onChangeX: (newX: number) => void;
}

interface Question {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const QUESTIONS: Question[] = [
  {
    id: 1,
    question: 'Đáy của khối hộp chữ nhật không nắp này có dạng hình gì?',
    options: [
      'Hình chữ nhật không đều (dài ≠ rộng)',
      'Hình vuông có cạnh b = x√2',
      'Hình thoi có 2 góc 60° và 120°',
      'Hình bình hành',
    ],
    correctIndex: 1,
    explanation:
      'Do tính đối xứng 4 phía của phôi cắt từ hình vuông ban đầu, 4 cạnh đáy có độ dài bằng nhau (x√2) và các góc đều bằng 90°, nên đáy là một hình vuông.',
  },
  {
    id: 2,
    question: 'Công thức tính chiều cao h của hộp theo biến số x là gì?',
    options: [
      'h = 8 - 2x',
      'h = x',
      'h = (4 - x)√2',
      'h = 4 - x',
    ],
    correctIndex: 2,
    explanation:
      'Tam giác khía H là tam giác vuông cân có cạnh huyền bằng 8 - 2x. Chiều cao của hộp chính là cạnh góc vuông của tam giác H, nên h = (8 - 2x)/√2 = (4 - x)√2.',
  },
  {
    id: 3,
    question: 'Thể tích khối hộp đạt giá trị lớn nhất khi x bằng bao nhiêu?',
    options: [
      'x = 2 cm',
      'x = 8/3 cm (≈ 2.67 cm)',
      'x = 3 cm',
      'x = 4/3 cm',
    ],
    correctIndex: 1,
    explanation:
      'Giải phương trình đạo hàm V\'(x) = 2√2·x(8 - 3x) = 0 cho nghiệm dương duy nhất trong khoảng (0; 4) là x = 8/3 cm.',
  },
];

export const StudentQuiz: React.FC<StudentQuizProps> = ({ calc, onChangeX }) => {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [showResults, setShowResults] = useState(false);
  const [celebrated, setCelebrated] = useState(false);

  // Trigger confetti if optimal
  if (calc.isOptimal && !celebrated) {
    setCelebrated(true);
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
    });
  } else if (!calc.isOptimal && celebrated) {
    setCelebrated(false);
  }

  const handleSelect = (qId: number, optIndex: number) => {
    setSelectedAnswers((prev) => ({ ...prev, [qId]: optIndex }));
  };

  const score = Object.entries(selectedAnswers).reduce((acc, [qId, ans]) => {
    const q = QUESTIONS.find((item) => item.id === Number(qId));
    return q && q.correctIndex === ans ? acc + 1 : acc;
  }, 0);

  return (
    <div className="w-full bg-white rounded-2xl border border-stone-200 p-4 shadow-sm space-y-4">
      {/* Interactive Challenge Card */}
      <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 p-4 rounded-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">🏆</span>
            <div>
              <h4 className="text-sm font-bold text-amber-950">
                Thử Thách Dành Cho Học Sinh: Săn Thể Tích Cực Đại
              </h4>
              <p className="text-xs text-amber-800">
                Hãy kéo thanh trượt x để tìm kích thước hộp có thể tích lớn nhất!
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              onChangeX(OPTIMAL_X);
              confetti({ particleCount: 60, spread: 60 });
            }}
            className="text-xs font-semibold px-2.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg transition-colors shadow-xs"
          >
            Xem Vị Trí V_max
          </button>
        </div>

        {/* Volume gauge bar */}
        <div className="mt-3 bg-white/80 p-2.5 rounded-lg border border-amber-200/60">
          <div className="flex justify-between items-center text-xs font-mono mb-1">
            <span className="text-stone-600">Thể tích hiện tại:</span>
            <span className="font-bold text-amber-900 text-sm">
              {calc.volume.toFixed(2)} cm³ / {MAX_VOLUME.toFixed(2)} cm³
            </span>
          </div>
          <div className="w-full h-3 bg-stone-200 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-150 ${
                calc.isOptimal
                  ? 'bg-gradient-to-r from-amber-500 to-emerald-500 animate-pulse'
                  : 'bg-emerald-600'
              }`}
              style={{ width: `${Math.min(100, (calc.volume / MAX_VOLUME) * 100)}%` }}
            />
          </div>

          <div className="flex justify-between items-center mt-2 text-xs">
            <span className="text-stone-500 text-[11px]">
              Hiệu suất: {((calc.volume / MAX_VOLUME) * 100).toFixed(1)}%
            </span>
            {calc.isOptimal ? (
              <span className="font-bold text-emerald-700 flex items-center gap-1 text-xs">
                <span>🎉</span> XUẤT SẮC! ĐÃ ĐẠT THỂ TÍCH TỐI ĐA (x = 8/3)
              </span>
            ) : (
              <span className="text-amber-800 text-[11px]">
                {calc.x < OPTIMAL_X
                  ? `👉 Hãy tăng x thêm ${(OPTIMAL_X - calc.x).toFixed(2)} cm nữa!`
                  : `👈 Hãy giảm x bớt ${(calc.x - OPTIMAL_X).toFixed(2)} cm!`}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Multiple-Choice Questions */}
      <div className="space-y-3 pt-1">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-bold text-stone-900 flex items-center gap-1.5">
            <span>✏️</span> Câu hỏi trắc nghiệm củng cố kiến thức
          </h4>
          <span className="text-xs text-stone-500">
            Đã làm: {Object.keys(selectedAnswers).length}/{QUESTIONS.length}
          </span>
        </div>

        <div className="space-y-3">
          {QUESTIONS.map((q, idx) => {
            const selected = selectedAnswers[q.id];
            const isAnswered = selected !== undefined;
            const isCorrect = selected === q.correctIndex;

            return (
              <div
                key={q.id}
                className="p-3 rounded-xl border border-stone-200 bg-stone-50 text-xs space-y-2"
              >
                <div className="font-semibold text-stone-900">
                  Câu {idx + 1}: {q.question}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5">
                  {q.options.map((opt, optIdx) => {
                    const isSelected = selected === optIdx;
                    let btnStyle = 'bg-white border-stone-200 text-stone-700 hover:bg-stone-100';

                    if (showResults && isSelected) {
                      btnStyle = isCorrect
                        ? 'bg-emerald-100 border-emerald-500 text-emerald-950 font-bold'
                        : 'bg-red-100 border-red-500 text-red-950';
                    } else if (showResults && optIdx === q.correctIndex) {
                      btnStyle = 'bg-emerald-50 border-emerald-400 text-emerald-900 font-bold';
                    } else if (isSelected) {
                      btnStyle = 'bg-emerald-600 text-white font-medium border-emerald-600';
                    }

                    return (
                      <button
                        key={optIdx}
                        onClick={() => handleSelect(q.id, optIdx)}
                        className={`text-left p-2 rounded-lg border transition-all ${btnStyle}`}
                      >
                        <span className="font-mono font-bold mr-1.5">
                          {String.fromCharCode(65 + optIdx)}.
                        </span>
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {showResults && isAnswered && (
                  <div
                    className={`p-2 rounded-lg text-[11px] ${
                      isCorrect ? 'bg-emerald-50 text-emerald-900' : 'bg-red-50 text-red-900'
                    }`}
                  >
                    <strong>{isCorrect ? '✓ Đúng:' : '✗ Chưa đúng:'}</strong> {q.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Action button */}
        <div className="flex items-center justify-between pt-2 border-t border-stone-100">
          <button
            onClick={() => setShowResults(!showResults)}
            disabled={Object.keys(selectedAnswers).length === 0}
            className="px-4 py-2 bg-stone-900 hover:bg-stone-800 disabled:opacity-40 text-white text-xs font-semibold rounded-lg transition-colors"
          >
            {showResults ? 'Ẩn đáp án & giải thích' : 'Kiểm tra kết quả trắc nghiệm'}
          </button>

          {showResults && (
            <div className="text-xs font-bold text-stone-800">
              Điểm số: <span className="text-emerald-600 text-sm">{score}</span> / {QUESTIONS.length}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
