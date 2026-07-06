// cree prf et check lvl pr jouer
function createPlayerProfile(player, stats = {}) {
  return {
    player,
    rating: stats.rating || 1000,
    level: stats.level || 1,
    winRate: stats.winRate || 0,
    isOnline: true,
    inGame: false,
    lastMatchAt: null
  };
}

function canMatch(p1, p2, options = {}) {
  if (p1.player === p2.player)
    return false;

  if (!p1.isOnline || !p2.isOnline)
    return false;

  if (p1.inGame || p2.inGame)
    return false;

  const maxDiff = options.maxRatingDiff || 200;

  return Math.abs(p1.rating - p2.rating) <= maxDiff;
}

function findMatchmakingPairs(players, options = {}) {
  const pairs = [];
  const used = new Set();

  for (let i = 0; i < players.length; i++) {
    const p1 = players[i];

    if (used.has(p1.player))
      continue;

    for (let j = i + 1; j < players.length; j++) {
      const p2 = players[j];

      if (used.has(p2.player))
        continue;

      if (canMatch(p1, p2, options)) {
        pairs.push({
          player1: p1.player,
          player2: p2.player,
          ratingDiff: Math.abs(p1.rating - p2.rating)
        });

        used.add(p1.player);
        used.add(p2.player);
        break;
      }
    }
  }

  return pairs;
}

function computeElo(p1Rating, p2Rating, result) {
  const K = 32;

  const expected1 = 1 / (1 + Math.pow(10, (p2Rating - p1Rating) / 400));
  const expected2 = 1 / (1 + Math.pow(10, (p1Rating - p2Rating) / 400));

  let score1 = 0;
  let score2 = 0;

  if (result === "p1")
    score1 = 1;
  else if (result === "p2")
    score2 = 1;
  else {
    score1 = 0.5;
    score2 = 0.5;
  }

  return {
    p1: Math.round(p1Rating + K * (score1 - expected1)),
    p2: Math.round(p2Rating + K * (score2 - expected2))
  };
}

function updateRatings(p1, p2, winner) {
  let result;

  if (!winner)
    result = "draw";
  else if (winner === p1.player)
    result = "p1";
  else
    result = "p2";

  const updated = computeElo(p1.rating, p2.rating, result);

  return {
    player1: {
      ...p1,
      rating: updated.p1
    },
    player2: {
      ...p2,
      rating: updated.p2
    }
  };
}

module.exports = {
  createPlayerProfile,
  canMatch,
  findMatchmakingPairs,
  computeElo,
  updateRatings
};
