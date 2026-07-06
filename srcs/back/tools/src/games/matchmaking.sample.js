//exemple

const { createPlayerProfile } = require("./matchmaking.logic");

const players = [
  createPlayerProfile("laurent", { rating: 1100, level: 5, winRate: 60 }),
  createPlayerProfile("arthur", { rating: 1080, level: 4, winRate: 55 }),
  createPlayerProfile("marie", { rating: 950, level: 3, winRate: 45 }),
  createPlayerProfile("paul", { rating: 970, level: 3, winRate: 48 }),
  createPlayerProfile("sarah", { rating: 1300, level: 7, winRate: 70 }),
  createPlayerProfile("leo", { rating: 1290, level: 6, winRate: 68 })
];

module.exports = players;
