
import { CellValue, Player } from './types';

const WIN_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // Cols
  [0, 4, 8], [2, 4, 6]             // Diagonals
];

export const checkWin = (squares: (CellValue | Player | 'DRAW' | null)[]): Player | 'DRAW' | null => {
  for (const [a, b, c] of WIN_LINES) {
    if (squares[a] && squares[a] !== 'DRAW' && squares[a] === squares[b] && squares[a] === squares[c]) {
      return squares[a] as Player;
    }
  }
  if (squares.every(s => s !== null)) {
    return 'DRAW';
  }
  return null;
};

export const getInitialState = () => ({
  boards: Array(9).fill(null).map(() => ({
    cells: Array(9).fill(null),
    winner: null
  })),
  currentPlayer: 'X' as Player,
  nextBoardIndex: null,
  winner: null as Player | 'DRAW' | null
});
