
export type Player = 'X' | 'O';
export type CellValue = Player | null;
export type GameStatus = 'playing' | 'X_WINS' | 'O_WINS' | 'DRAW';

export interface MatchResult {
  id: string;
  winner: Player | 'DRAW';
  timestamp: number;
}

export interface SmallBoardState {
  cells: CellValue[]; // 9 cells
  winner: Player | 'DRAW' | null;
}

export interface GameState {
  boards: SmallBoardState[]; // 9 small boards
  currentPlayer: Player;
  nextBoardIndex: number | null; // index 0-8, or null if player can go anywhere
  winner: Player | 'DRAW' | null;
}
