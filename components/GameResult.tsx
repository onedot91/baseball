import React from 'react';

interface GameResultProps {
  strikes: number;
  balls: number;
}

const GameResult: React.FC<GameResultProps> = ({ strikes, balls }) => {
  if (strikes === 0 && balls === 0) {
    return <span className="inline-block px-3 py-1 bg-slate-400 text-white rounded-full text-sm font-bold">아웃</span>;
  }

  return (
    <div className="flex gap-2">
      {strikes > 0 && (
        <span className="inline-block px-3 py-1 bg-green-500 text-white rounded-full text-sm font-bold">
          {strikes} 스트라이크
        </span>
      )}
      {balls > 0 && (
        <span className="inline-block px-3 py-1 bg-amber-400 text-white rounded-full text-sm font-bold">
          {balls} 볼
        </span>
      )}
    </div>
  );
};

export default GameResult;