import React from 'react';
import { KOREAN_CONSONANTS, KOREAN_VOWELS } from '../types';

interface VirtualKeyboardProps {
  onKeyPress: (char: string) => void;
  onDelete: () => void;
  onSubmit: () => void;
  disabled: boolean;
}

const VirtualKeyboard: React.FC<VirtualKeyboardProps> = ({ onKeyPress, onDelete, onSubmit, disabled }) => {
  return (
    <div className="w-full max-w-2xl mx-auto p-2 bg-slate-200 rounded-xl shadow-inner select-none">
      {/* Consonants */}
      <div className="flex flex-wrap justify-center gap-1 mb-2">
        {KOREAN_CONSONANTS.map((char) => (
          <button
            key={char}
            onClick={() => onKeyPress(char)}
            disabled={disabled}
            className="w-8 h-10 sm:w-10 sm:h-12 bg-white rounded shadow text-sm sm:text-lg font-bold text-slate-700 hover:bg-indigo-50 active:bg-indigo-100 active:scale-95 transition-all disabled:opacity-50"
          >
            {char}
          </button>
        ))}
      </div>

      {/* Vowels */}
      <div className="flex flex-wrap justify-center gap-1 mb-3">
        {KOREAN_VOWELS.map((char) => (
          <button
            key={char}
            onClick={() => onKeyPress(char)}
            disabled={disabled}
            className="w-8 h-10 sm:w-10 sm:h-12 bg-white rounded shadow text-sm sm:text-lg font-bold text-slate-700 hover:bg-rose-50 active:bg-rose-100 active:scale-95 transition-all disabled:opacity-50"
          >
            {char}
          </button>
        ))}
      </div>

      {/* Controls */}
      <div className="flex justify-center gap-4">
        <button
          onClick={onDelete}
          disabled={disabled}
          className="px-6 py-2 bg-slate-300 rounded-lg shadow font-bold text-slate-700 hover:bg-slate-400 active:scale-95 transition-all disabled:opacity-50"
        >
          지우기
        </button>
        <button
          onClick={onSubmit}
          disabled={disabled}
          className="px-8 py-2 bg-indigo-500 rounded-lg shadow font-bold text-white hover:bg-indigo-600 active:scale-95 transition-all disabled:opacity-50"
        >
          제출하기
        </button>
      </div>
      <p className="text-center text-xs text-slate-500 mt-2">
        * 키보드로 직접 입력할 수도 있어요!
      </p>
    </div>
  );
};

export default VirtualKeyboard;