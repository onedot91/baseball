export enum GameState {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  PLAYING = 'PLAYING',
  WON = 'WON',
  LOST = 'LOST',
  ERROR = 'ERROR'
}

export interface GuessResult {
  word: string;
  strikes: number;
  balls: number;
}

export interface KeyboardKey {
  char: string;
  type: 'consonant' | 'vowel';
}

export const KOREAN_CONSONANTS = ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅅ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
export const KOREAN_VOWELS = ['ㅏ', 'ㅑ', 'ㅓ', 'ㅕ', 'ㅗ', 'ㅛ', 'ㅜ', 'ㅠ', 'ㅡ', 'ㅣ'];
// Double consonants/vowels could be added, but for elementary simplicity/input, we focus on basic keys or let user type complex ones.
// In this app, we will allow standard typing but visualize the basic alphabet.