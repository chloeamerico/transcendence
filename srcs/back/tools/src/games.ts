import { FastifyInstance } from 'fastify';
import { promises as fs } from 'fs';
import { createRequire } from 'module';
import { prisma } from './prisma';

const require = createRequire(import.meta.url);

const ttt = require('./games/tic-tac-toe.logic.js');
const tttAi = require('./games/tic-tac-toe.ai.js');
const leaderboard = require('./games/leaderboard.logic.js');
const history = require('./games/match-history.logic.js');
const matchmaking = require('./games/matchmaking.logic.js');
const promptJudge = require('./games/prompt-judge.logic.js');
const quiz = require('./games/quiz.engine.js');

const MATCHES_PATH = './data/games.matches.json';

async function readJson(path: string, fallback: any) {
  try {
    const raw = await fs.readFile(path, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

async function writeJson(path: string, data: any) {
  await fs.writeFile(path, JSON.stringify(data, null, 2));
}

function checkFront(req: any, rep: any) {
  const xId = req.headers['x-id'];
  if (xId !== 'front') {
    rep.status(400).send({ error: 'Wrong Header' });
    return false;
  }
  return true;
}

export async function gamesManager(app: FastifyInstance) {
  app.get('/back/games', async (req, rep) => {
    if (!checkFront(req, rep))
      return;

    return rep.status(200).send({
      message: 'success',
      data: [[
      //francais 
        {
          id: 'tic-tac-toe',
          name: 'Tic Tac Toe',
          description: 'Jouez au Tic Tac Toe contre un autre joueur ou une IA.'
        },
        {
          id: 'quiz',
          name: 'AI Quiz',
          description: 'Répondez aux questions et améliorez vos connaissances en IA.'
        },
        {
          id: 'prompt-judge',
          name: 'Prompt Judge',
          description: 'Apprenez à reconnaître les bons et les mauvais prompts IA.'
        }
      ],
      //english
      [
        {
          id: 'tic-tac-toe',
          name: 'Tic Tac Toe',
          description: 'Play Tic Tac Toe against another player or an AI.'
        },
        {
          id: 'quiz',
          name: 'AI Quiz',
          description: 'Answer questions and improve your AI knowledge.'
        },
        {
          id: 'prompt-judge',
          name: 'Prompt Judge',
          description: 'Learn to recognize good and bad AI prompts.'
        }
      ],
      //italian 
      [
        {
          id: 'tic-tac-toe',
          name: 'Tic Tac Toe',
          description: 'Gioca a Tic Tac Toe contro un altro giocatore o un’IA.'
        },
        {
          id: 'quiz',
          name: 'AI Quiz',
          description: 'Rispondi alle domande e migliora le tue conoscenze sull’IA.'
        },
        {
          id: 'prompt-judge',
          name: 'Prompt Judge',
          description: 'Impara a riconoscere i prompt IA buoni e cattivi.'
        }
      ]]

    });
  });

  app.get('/back/games/players', async (req, rep) => {
    if (!checkFront(req, rep))
      return;

    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        first_name: true,
        last_name: true,
        sessionId: true
      }
    });

    const players = users.map((user) => ({
      id: user.id,
      player:
        user.username ||
        `${user.first_name || ''} ${user.last_name || ''}`.trim() ||
        user.email,
      rating: 1000,
      level: 1,
      winRate: 0,
      isOnline: !!user.sessionId,
      inGame: false,
      lastMatchAt: null
    }));

    return rep.status(200).send({
      message: 'success',
      data: players
    });
  });

  app.get('/back/games/matchmaking', async (req, rep) => {
    if (!checkFront(req, rep))
      return;

    const users = await prisma.user.findMany({
      select: {
        username: true,
        email: true,
        first_name: true,
        last_name: true,
        sessionId: true
      }
    });

    const players = users.map((user) =>
      matchmaking.createPlayerProfile(
        user.username ||
        `${user.first_name || ''} ${user.last_name || ''}`.trim() ||
        user.email
      )
    );

    const pairs = matchmaking.findMatchmakingPairs(players);

    return rep.status(200).send({
      message: 'success',
      data: pairs
    });
  });

  app.get('/back/games/leaderboard', async (req, rep) => {
    if (!checkFront(req, rep))
      return;

    const matches = await readJson(MATCHES_PATH, []);
    const data = leaderboard.buildLeaderboardFromMatches(matches);

    return rep.status(200).send({
      message: 'success',
      data
    });
  });

  app.get('/back/games/history/:player', async (req, rep) => {
    if (!checkFront(req, rep))
      return;

    const { player } = req.params as { player: string };
    const matches = await readJson(MATCHES_PATH, []);

    return rep.status(200).send({
      message: 'success',
      data: {
        matches: history.getPlayerMatches(matches, player),
        record: history.getPlayerRecord(matches, player)
      }
    });
  });

  app.post('/back/games/tic-tac-toe/new', async (req, rep) => {
    if (!checkFront(req, rep))
      return;

    return rep.status(200).send({
      message: 'success',
      data: {
        board: ttt.createBoard(),
        currentPlayer: 'X',
        winner: null,
        draw: false
      }
    });
  });

  app.post('/back/games/tic-tac-toe/move', async (req, rep) => {
    if (!checkFront(req, rep))
      return;

    const body = req.body as {
      board: Array<string | null>;
      index: number;
      player: 'X' | 'O';
    };

    const nextBoard = ttt.playMove(body.board, body.index, body.player);

    if (!nextBoard) {
      return rep.status(400).send({
        error: 'Invalid move'
      });
    }

    return rep.status(200).send({
      message: 'success',
      data: {
        board: nextBoard,
        winner: ttt.checkWinner(nextBoard),
        draw: ttt.isDraw(nextBoard)
      }
    });
  });

  app.post('/back/games/tic-tac-toe/ai-move', async (req, rep) => {
    if (!checkFront(req, rep))
      return;

    const body = req.body as {
      board: Array<string | null>;
      difficulty?: 'easy' | 'medium' | 'hard';
    };

    const move = tttAi.getAIMove(body.board, body.difficulty || 'medium');

    if (move === null || move === undefined) {
      return rep.status(400).send({
        error: 'No move available'
      });
    }

    const nextBoard = ttt.playMove(body.board, move, 'O');

    return rep.status(200).send({
      message: 'success',
      data: {
        move,
        board: nextBoard,
        winner: ttt.checkWinner(nextBoard),
        draw: ttt.isDraw(nextBoard)
      }
    });
  });

  app.post('/back/games/matches', async (req, rep) => {
    if (!checkFront(req, rep))
      return;

    const body = req.body as {
      game: string;
      player1: string;
      player2: string;
      winner: string | null;
      moves?: any[];
      metadata?: any;
    };

    const matches = await readJson(MATCHES_PATH, []);

    const match = history.createMatch({
      game: body.game,
      player1: body.player1,
      player2: body.player2,
      winner: body.winner,
      moves: body.moves || [],
      metadata: body.metadata || {}
    });

    matches.push(match);
    await writeJson(MATCHES_PATH, matches);

    return rep.status(200).send({
      message: 'success',
      data: match
    });
  });

  app.get('/back/games/quiz', async (req, rep) => {
    if (!checkFront(req, rep))
      return;

    const questions = quiz.getAllQuestions();

    return rep.status(200).send({
      message: 'success',
      data: questions
    });
  });

  app.post('/back/games/quiz/check', async (req, rep) => {
    if (!checkFront(req, rep))
      return;

    const body = req.body as {
      questionId: string;
      answer: string;
    };

    const result = quiz.checkAnswer(body.questionId, body.answer);

    return rep.status(result.ok ? 200 : 404).send({
      message: result.ok ? 'success' : 'error',
      data: result
    });
  });

  app.get('/back/games/prompt-judge', async (req, rep) => {
    if (!checkFront(req, rep))
      return;

    const card = promptJudge.getRandomPromptJudgeCard();

    return rep.status(200).send({
      message: 'success',
      data: promptJudge.publicCard(card)
    });
  });

  app.post('/back/games/prompt-judge/check', async (req, rep) => {
    if (!checkFront(req, rep))
      return;

    const body = req.body as {
      cardId: string;
      userSaysGood: boolean;
      selectedReason?: string;
    };

    const result = promptJudge.judgePrompt(
      body.cardId,
      body.userSaysGood,
      body.selectedReason || null
    );

    return rep.status(result.ok ? 200 : 404).send({
      message: result.ok ? 'success' : 'error',
      data: result
    });
  });
}
