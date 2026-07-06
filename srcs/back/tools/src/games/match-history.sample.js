// exemple

const { createMatch } = require("./match-history.logic");

const matches = [
  createMatch({
    player1: "laurent",
    player2: "arthur",
    winner: "laurent",
    moves: [0, 4, 1, 5, 2]
  }),
  createMatch({
    player1: "laurent",
    player2: "marie",
    winner: null,
    moves: [0, 4, 8, 2, 6, 3, 5, 7, 1]
  }),
  createMatch({
    player1: "arthur",
    player2: "marie",
    winner: "marie",
    moves: [0, 4, 8, 1, 3, 7]
  }),
  createMatch({
    player1: "laurent",
    player2: "arthur",
    winner: "arthur",
    moves: [4, 0, 8, 1, 7, 2]
  }),
  createMatch({
    player1: "laurent",
    player2: "marie",
    winner: "laurent",
    moves: [0, 4, 1, 3, 2]
  })
];

module.exports = matches;
