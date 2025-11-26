import React, { useState, useEffect, useRef } from 'react';
import { GameState, GuessResult } from './types';
import { generateTargetWord } from './services/geminiService';
import VirtualKeyboard from './components/VirtualKeyboard';
import GameResult from './components/GameResult';
import { RefreshCcw, HelpCircle, Trophy, Frown, Keyboard as KeyboardIcon, Sparkles } from 'lucide-react';

const MAX_ROUNDS = 10;

// Utility to get Initial Consonants (Choseong)
const getChoseong = (word: string): string[] => {
  const CHOSEONG = [
    'ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ',
    'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'
  ];
  
  return word.split('').map(char => {
    const code = char.charCodeAt(0);
    // Check if Hangul Syllable
    if (code >= 0xAC00 && code <= 0xD7A3) {
      const choseongIdx = Math.floor((code - 0xAC00) / 588); // (21 * 28)
      return CHOSEONG[choseongIdx];
    }
    return char;
  });
};

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.IDLE);
  const [wordLength, setWordLength] = useState<number>(3);
  const [targetWord, setTargetWord] = useState<{ word: string; hint: string } | null>(null);
  const [targetChoseong, setTargetChoseong] = useState<string[]>([]);
  const [guesses, setGuesses] = useState<GuessResult[]>([]);
  const [currentInput, setCurrentInput] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const inputRef = useRef<HTMLInputElement>(null);

  // Initialize Game with Random Length
  const startGame = async () => {
    setLoading(true);
    setGameState(GameState.LOADING);
    setGuesses([]);
    setCurrentInput('');
    setErrorMsg('');
    
    // Random length between 2 and 4
    const randomLength = Math.floor(Math.random() * 3) + 2; // 2, 3, or 4
    setWordLength(randomLength);

    try {
      const data = await generateTargetWord(randomLength);
      setTargetWord(data);
      setTargetChoseong(getChoseong(data.word));
      setGameState(GameState.PLAYING);
      // Auto focus input
      setTimeout(() => inputRef.current?.focus(), 100);
    } catch (e) {
      setGameState(GameState.ERROR);
    } finally {
      setLoading(false);
    }
  };

  // Comparison Logic (Standard Baseball: Check Syllables)
  const calculateResult = (guess: string, target: string): GuessResult => {
    let strikes = 0;
    let balls = 0;
    const targetArr = target.split('');
    const guessArr = guess.split('');
    const targetUsed = new Array(target.length).fill(false);
    const guessUsed = new Array(guess.length).fill(false);

    // 1. Check Strikes (Position & Character match)
    for (let i = 0; i < target.length; i++) {
      if (guessArr[i] === targetArr[i]) {
        strikes++;
        targetUsed[i] = true;
        guessUsed[i] = true;
      }
    }

    // 2. Check Balls (Character exists elsewhere)
    for (let i = 0; i < guess.length; i++) {
      if (!guessUsed[i]) {
        for (let j = 0; j < target.length; j++) {
          if (!targetUsed[j] && guessArr[i] === targetArr[j]) {
            balls++;
            targetUsed[j] = true;
            break;
          }
        }
      }
    }

    return { word: guess, strikes, balls };
  };

  const handleSubmit = () => {
    if (gameState !== GameState.PLAYING || !targetWord) return;

    const trimmedInput = currentInput.trim();

    // Validation
    if (trimmedInput.length !== wordLength) {
      setErrorMsg(`${wordLength}글자 단어를 입력해주세요!`);
      return;
    }

    // Check if input contains only Hangul
    if (!/^[가-힣]+$/.test(trimmedInput)) {
      setErrorMsg("완전한 한글 단어만 입력 가능해요!");
      return;
    }

    // Check duplicate guess
    if (guesses.some(g => g.word === trimmedInput)) {
      setErrorMsg("이미 입력한 단어예요.");
      return;
    }

    setErrorMsg('');
    const result = calculateResult(trimmedInput, targetWord.word);
    const newGuesses = [...guesses, result];
    setGuesses(newGuesses);
    setCurrentInput('');

    // Check Win/Loss
    if (result.strikes === wordLength) {
      setGameState(GameState.WON);
    } else if (newGuesses.length >= MAX_ROUNDS) {
      setGameState(GameState.LOST);
    }
    
    // Keep focus
    inputRef.current?.focus();
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center py-6 px-4 font-sans select-none">
      
      {/* Header */}
      <header className="mb-6 text-center">
        <h1 className="text-3xl md:text-5xl font-jua text-indigo-600 mb-2 drop-shadow-sm flex items-center justify-center gap-2">
          <span>⚾</span>
          <span>우리말 글자야구</span>
        </h1>
        <p className="text-slate-600 text-sm md:text-base">
          초성을 보고 단어를 맞춰보세요! (스트라이크 = 자리 일치)
        </p>
      </header>

      {/* Main Game Container */}
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100 flex flex-col h-[700px]">
        
        {/* State: IDLE - Selection Screen */}
        {gameState === GameState.IDLE && (
          <div className="flex-1 flex flex-col items-center justify-center p-8 gap-8">
            <div className="text-center">
              <Sparkles className="mx-auto text-amber-400 mb-4" size={64} />
              <h2 className="text-2xl font-bold text-slate-700 mb-2">오늘의 퀴즈 도전!</h2>
              <p className="text-slate-500">랜덤한 글자 수의 단어가 출제됩니다.</p>
            </div>
            
            <button 
              onClick={startGame} 
              className="w-full max-w-xs py-4 bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white rounded-2xl text-2xl font-bold shadow-lg shadow-indigo-200 transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              게임 시작 <span className="text-3xl">▶</span>
            </button>

            <div className="w-full bg-slate-50 p-6 rounded-xl text-sm text-slate-500 border border-slate-100">
              <h3 className="font-bold text-slate-700 mb-2 text-lg">💡 게임 방법</h3>
              <ul className="list-disc list-inside space-y-1">
                <li>제시된 <span className="text-indigo-600 font-bold">초성</span>(예: ㄱㄹ)을 보고 단어를 추리해요.</li>
                <li>단어를 입력하면 <span className="text-green-600 font-bold">스트라이크</span>와 <span className="text-amber-500 font-bold">볼</span>로 힌트를 줘요.</li>
                <li><strong>스트라이크</strong>: 글자와 위치가 모두 정확함</li>
                <li><strong>볼</strong>: 글자는 맞지만 위치가 다름</li>
                <li>총 {MAX_ROUNDS}번 안에 정답을 맞춰야 해요!</li>
              </ul>
            </div>
          </div>
        )}

        {/* State: PLAYING / WON / LOST */}
        {(gameState === GameState.PLAYING || gameState === GameState.WON || gameState === GameState.LOST) && (
          <>
            {/* Top Bar: Round & Length */}
            <div className="bg-slate-800 text-white p-3 flex justify-between items-center shadow-md z-10 shrink-0">
              <div className="font-bold flex items-center gap-2">
                <span className="bg-indigo-500 px-2 py-0.5 rounded text-xs">ROUND {guesses.length}/{MAX_ROUNDS}</span>
                <span>{wordLength}글자 퀴즈</span>
              </div>
              <button onClick={() => setGameState(GameState.IDLE)} className="text-slate-300 hover:text-white p-1">
                <RefreshCcw size={18} />
              </button>
            </div>

            {/* Choseong Hint Section - Prominent Display */}
            <div className="bg-indigo-600 p-6 text-center shrink-0">
               <div className="text-indigo-200 text-sm mb-2 font-medium uppercase tracking-wider">Target Initial Consonants</div>
               <div className="flex justify-center gap-3">
                 {targetChoseong.map((char, i) => (
                   <div key={i} className="w-12 h-12 md:w-14 md:h-14 bg-white rounded-xl shadow-lg flex items-center justify-center text-3xl md:text-4xl font-black text-indigo-600 font-jua animate-bounce-short">
                     {char}
                   </div>
                 ))}
               </div>
               {/* Additional Text Hint */}
               {targetWord?.hint && (
                  <div className="mt-4 inline-flex items-center gap-1 bg-indigo-700/50 px-3 py-1 rounded-full text-indigo-100 text-xs md:text-sm">
                    <HelpCircle size={12} /> {targetWord.hint}
                  </div>
               )}
            </div>

            {/* Game Board (Scrollable) */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-slate-50">
              {guesses.length === 0 && gameState === GameState.PLAYING && (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-60">
                   <KeyboardIcon size={48} className="mb-2 text-indigo-300" />
                   <p>초성에 맞는 단어를 입력해보세요!</p>
                </div>
              )}
              {guesses.map((guess, idx) => (
                <div key={idx} className="flex items-center justify-between bg-white p-3 rounded-lg shadow-sm border border-slate-200">
                  <div className="flex gap-3 items-center">
                    <span className="text-slate-400 font-mono text-sm w-5 text-right">{idx + 1}</span>
                    <span className="font-bold text-xl tracking-widest text-slate-800">{guess.word}</span>
                  </div>
                  <GameResult strikes={guess.strikes} balls={guess.balls} />
                </div>
              ))}
              
              {/* Won State Banner */}
              {gameState === GameState.WON && (
                <div className="mt-4 p-6 bg-green-100 rounded-xl text-center border-2 border-green-400 animate-in fade-in zoom-in duration-300">
                  <Trophy className="mx-auto text-green-600 mb-2" size={48} />
                  <h2 className="text-2xl font-bold text-green-800 font-jua">정답입니다!</h2>
                  <p className="text-green-700 text-lg mt-1">단어: <strong>{targetWord?.word}</strong></p>
                  <button onClick={startGame} className="mt-4 w-full py-3 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700 shadow-md">
                    다음 문제 풀기
                  </button>
                </div>
              )}

              {/* Lost State Banner */}
              {gameState === GameState.LOST && (
                <div className="mt-4 p-6 bg-rose-100 rounded-xl text-center border-2 border-rose-400 animate-in fade-in zoom-in duration-300">
                  <Frown className="mx-auto text-rose-600 mb-2" size={48} />
                  <h2 className="text-2xl font-bold text-rose-800 font-jua">아쉽네요...</h2>
                  <p className="text-rose-700 text-lg mt-1">정답은 <strong>"{targetWord?.word}"</strong> 였습니다.</p>
                  <button onClick={startGame} className="mt-4 w-full py-3 bg-rose-600 text-white rounded-lg font-bold hover:bg-rose-700 shadow-md">
                    다시 도전하기
                  </button>
                </div>
              )}
              <div ref={(el) => el?.scrollIntoView({ behavior: 'smooth' })} />
            </div>

            {/* Input Area */}
            {gameState === GameState.PLAYING && (
              <div className="bg-white border-t border-slate-200 shrink-0">
                <div className="p-4 pb-2">
                  <div className="relative">
                    <input
                      ref={inputRef}
                      type="text"
                      value={currentInput}
                      onChange={(e) => setCurrentInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                      maxLength={wordLength}
                      className="w-full text-center text-3xl font-bold tracking-[0.5em] py-3 border-2 border-indigo-200 rounded-xl focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-100 transition-all placeholder:tracking-normal placeholder:font-normal placeholder:text-base text-slate-800"
                      placeholder="단어 입력"
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-mono">
                      {currentInput.length}/{wordLength}
                    </div>
                  </div>
                  
                  {errorMsg ? (
                    <div className="text-rose-500 text-center text-sm font-bold mt-2 h-5">
                      {errorMsg}
                    </div>
                  ) : (
                    <div className="h-7"></div>
                  )}
                </div>
                
                {/* Virtual Keyboard */}
                <div className="pb-4 px-2">
                   <VirtualKeyboard 
                      onKeyPress={(char) => {
                         inputRef.current?.focus();
                      }}
                      onDelete={() => {
                        setCurrentInput(prev => prev.slice(0, -1));
                        inputRef.current?.focus();
                      }}
                      onSubmit={handleSubmit}
                      disabled={false}
                   />
                </div>
              </div>
            )}
          </>
        )}

        {/* Loading State */}
        {gameState === GameState.LOADING && (
          <div className="flex-1 flex flex-col items-center justify-center space-y-6 bg-slate-50">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-2xl">🤔</div>
            </div>
            <p className="text-slate-600 font-medium text-lg animate-pulse">재미있는 단어를 생각하고 있어요...</p>
          </div>
        )}

        {/* Error State */}
        {gameState === GameState.ERROR && (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-slate-50">
            <div className="text-rose-500 text-6xl mb-4">⚠️</div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">오류가 발생했어요</h2>
            <p className="text-slate-500 mb-8">단어를 불러오지 못했습니다.<br/>잠시 후 다시 시도해주세요.</p>
            <button onClick={() => setGameState(GameState.IDLE)} className="px-8 py-3 bg-slate-800 text-white rounded-xl font-bold hover:bg-slate-700 shadow-lg">
              처음으로 돌아가기
            </button>
          </div>
        )}
      </div>
      
      <style>{`
        .animate-bounce-short {
          animation: bounce-short 1s infinite;
        }
        @keyframes bounce-short {
          0%, 100% { transform: translateY(-5%); }
          50% { transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};

export default App;