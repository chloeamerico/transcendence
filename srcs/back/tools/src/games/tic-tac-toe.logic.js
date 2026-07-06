// logique du tic tac toe

const WINNING_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6]
];

function createBoard() {
  return Array(9).fill(null);
}

function getAvailableMoves(board) {
  return board
    .map((cell, index) => (cell === null ? index : null))
    .filter((v) => v !== null);
}

function checkWinner(board) {
  for (const [a, b, c] of WINNING_LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a];
    }
  }
  return null;
}

function isDraw(board) {
  return !checkWinner(board) && board.every((cell) => cell !== null);
}

function playMove(board, index, player) {
  if (board[index] !== null)
    return null;

  const next = [...board];
  next[index] = player;
  return next;
}

module.exports = {
  WINNING_LINES,
  createBoard,
  getAvailableMoves,
  checkWinner,
  isDraw,
  playMove
};
