// classement depuis liste de match

function computePoints(result) {
  if (result === "win")
    return 3;
  if (result === "draw")
    return 1;
  return 0;
}

function createEmptyStats(player) {
  return {
    player,
    played: 0,
    wins: 0,
    losses: 0,
    draws: 0,
    points: 0,
    winRate: 0,
    level: 1,
    xp: 0,
    achievements: []
  };
}

function updateStats(playerStats, result) {
  const next = { ...playerStats };

  next.played += 1;

  if (result === "win")
    next.wins += 1;
  else if (result === "loss")
    next.losses += 1;
  else
    next.draws += 1;

  next.points += computePoints(result);
  next.xp += computeXp(result);
  next.level = computeLevel(next.xp);
  next.winRate = next.played === 0
    ? 0
    : Number(((next.wins / next.played) * 100).toFixed(2));
  next.achievements = computeAchievements(next);

  return next;
}

// systeme de nv
function computeXp(result) {
  if (result === "win")
    return 50;
  if (result === "draw")
    return 20;
  return 10;
}

function computeLevel(xp) {
  return Math.floor(xp / 100) + 1;
}

function computeAchievements(stats) {
  const achievements = [];

  if (stats.wins >= 1)
    achievements.push("First win");
  if (stats.wins >= 5)
    achievements.push("5 wins");
  if (stats.wins >= 10)
    achievements.push("10 wins");
  if (stats.played >= 10)
    achievements.push("Veteran");
  if (stats.winRate >= 70 && stats.played >= 5)
    achievements.push("High win rate");

  return achievements;
}

// cree map init stats
function buildLeaderboardFromMatches(matches) {
  const map = new Map();

  for (const match of matches) {
    const players = [match.player1, match.player2];

    for (const player of players) {
      if (!map.has(player)) {
        map.set(player, createEmptyStats(player));
      }

      const current = map.get(player);
      const result = match.result[player];
      map.set(player, updateStats(current, result));
    }
  }

  return sortLeaderboard(Array.from(map.values()));
}

// trie les joueurqs pt win wrate def
function sortLeaderboard(players) {
  return [...players].sort((a, b) => {
    if (b.points !== a.points)
      return b.points - a.points;
    if (b.wins !== a.wins)
      return b.wins - a.wins;
    if (b.winRate !== a.winRate)
      return b.winRate - a.winRate;
    return a.losses - b.losses;
  });
}

module.exports = {
  computePoints,
  computeXp,
  computeLevel,
  computeAchievements,
  createEmptyStats,
  updateStats,
  buildLeaderboardFromMatches,
  sortLeaderboard
};
