function checkWinner(board) {
  const lines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6],
  ];

  for (const [a, b, c] of lines) {
    if (board[a] && board[a] === board[b] && board[a] === board[c])
      return board[a];
  }
  return null;
}

function getAvailableMoves(board) {
  return board
    .map((cell, index) => (cell === null ? index : null))
    .filter((index) => index !== null);
}

function minimax(board, isMaximizing) {
  const winner = checkWinner(board);

  if (winner === "O") return 10;
  if (winner === "X") return -10;
  if (getAvailableMoves(board).length === 0) return 0;

  if (isMaximizing) {
    let bestScore = -Infinity;

    for (const move of getAvailableMoves(board)) {
      board[move] = "O";
      const score = minimax(board, false);
      board[move] = null;
      bestScore = Math.max(score, bestScore);
    }

    return bestScore;
  }

  let bestScore = Infinity;

  for (const move of getAvailableMoves(board)) {
    board[move] = "X";
    const score = minimax(board, true);
    board[move] = null;
    bestScore = Math.min(score, bestScore);
  }

  return bestScore;
}

function getBestMove(board) {
  let bestScore = -Infinity;
  let bestMove = null;

  for (const move of getAvailableMoves(board)) {
    board[move] = "O";
    const score = minimax(board, false);
    board[move] = null;

    if (score > bestScore) {
      bestScore = score;
      bestMove = move;
    }
  }

  return bestMove;
}

function getRandomMove(board) {
  const moves = getAvailableMoves(board);
  if (moves.length === 0) return null;
  return moves[Math.floor(Math.random() * moves.length)];
}

function getMediumMove(board) {
  const moves = getAvailableMoves(board);

  for (const move of moves) {
    const copy = [...board];
    copy[move] = "O";
    if (checkWinner(copy) === "O") return move;
  }

  for (const move of moves) {
    const copy = [...board];
    copy[move] = "X";
    if (checkWinner(copy) === "X") return move;
  }

  if (board[4] === null) return 4;

  const corners = [0, 2, 6, 8].filter((i) => board[i] === null);
  if (corners.length > 0)
    return corners[Math.floor(Math.random() * corners.length)];

  return getRandomMove(board);
}

function getAIMove(board, difficulty = "medium") {
  if (difficulty === "easy")
    return getRandomMove(board);

  if (difficulty === "medium")
    return getMediumMove(board);

  if (difficulty === "hard")
    return getBestMove([...board]);

  return getMediumMove(board);
}

module.exports = {
  getAIMove,
};