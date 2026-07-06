// genere historique des matchs

function createMatch({
  game = "tic-tac-toe",
  player1,
  player2,
  winner = null,
  moves = [],
  startedAt = new Date().toISOString(),
  finishedAt = new Date().toISOString(),
  metadata = {}
}) {
  return {
    id: buildMatchId(game, player1, player2, startedAt),
    game,
    player1,
    player2,
    winner,
    result: buildResult(player1, player2, winner),
    moves,
    startedAt,
    finishedAt,
    metadata
  };
}

function buildMatchId(game, player1, player2, startedAt) {
  const safeDate = startedAt.replace(/[:.]/g, "-");
  return `${game}_${player1}_vs_${player2}_${safeDate}`;
}

function buildResult(player1, player2, winner) {
  if (!winner) {
    return {
      type: "draw",
      [player1]: "draw",
      [player2]: "draw"
    };
  }

  const loser = winner === player1 ? player2 : player1;

  return {
    type: "win-loss",
    [winner]: "win",
    [loser]: "loss"
  };
}

function getPlayerMatches(matches, playerName) {
  return matches.filter(
    (match) => match.player1 === playerName || match.player2 === playerName
  );
}

function getPlayerRecord(matches, playerName) {
  const playerMatches = getPlayerMatches(matches, playerName);

  const stats = {
    player: playerName,
    played: 0,
    wins: 0,
    losses: 0,
    draws: 0
  };

  for (const match of playerMatches) {
    stats.played += 1;

    const result = match.result[playerName];
    if (result === "win")
      stats.wins += 1;
    else if (result === "loss")
      stats.losses += 1;
    else
      stats.draws += 1;
  }

  return stats;
}

function getHeadToHead(matches, playerA, playerB) {
  const duels = matches.filter(
    (match) =>
      (match.player1 === playerA && match.player2 === playerB) ||
      (match.player1 === playerB && match.player2 === playerA)
  );

  return {
    players: [playerA, playerB],
    totalMatches: duels.length,
    playerA: getPlayerRecord(duels, playerA),
    playerB: getPlayerRecord(duels, playerB),
    matches: duels
  };
}

module.exports = {
  createMatch,
  buildMatchId,
  buildResult,
  getPlayerMatches,
  getPlayerRecord,
  getHeadToHead
};
