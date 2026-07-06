import { useEffect, useMemo, useState } from "react";
import "./games.css";
import GamesHub from "./GamesHub";
import TicTacToeGame from "./TicTacToeGame";
import QuizGame from "./QuizGame";
import PromptJudgeGame from "./PromptJudgeGame";
// import Leaderboard from "./Leaderboard";
import { useTranslation } from "react-i18next";
import { useApp } from '../../context/AppProvider'
import { useUser } from "../../context/UserContext";

type Game = {
  id: string;
  name: string;
  description: string;
};

type Cell = "X" | "O" | null;
type Difficulty = "easy" | "medium" | "hard";
type StartingPlayer = "player" | "ai" | "random";
type GameMode = "ai" | "pvp";

function Games() {
  const [games, setGames] = useState<Game[]>([]);
  const [quizsData, setQuizsData] = useState<any[][]>([]);
  const [gamesData, setGamesData] = useState<Game[][]>([]);
  const [activeGame, setActiveGame] = useState<string | null>(null);

  const [board, setBoard] = useState<Cell[]>(Array(9).fill(null));
  const [winner, setWinner] = useState<string | null>(null);
  const [draw, setDraw] = useState(false);
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [startingPlayer, setStartingPlayer] = useState<StartingPlayer>("player");
  const [gameMode, setGameMode] = useState<GameMode>("ai");
  const [currentPlayer, setCurrentPlayer] = useState<"X" | "O">("X");

  const [quiz, setQuiz] = useState<any[]>([]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [levelFilter, setLevelFilter] = useState("all");
  const [chapterFilter, setChapterFilter] = useState("all");

  const [promptCard, setPromptCard] = useState<any>(null);
  const [promptResult, setPromptResult] = useState("");

  const { t } = useTranslation()
  const { langId } = useApp()
  const { user, setUser } = useUser()

  async function api(path: string, options: RequestInit = {}) {
    const res = await fetch(path, {
      ...options,
      headers: {
        "x-id": "front",
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
    });
    return res.json();
  }

  async function loadGames() {
    const data = await api("/back/games");
    setGames(data.data[langId] || []);
    setGamesData(data.data);
  }

  useEffect(() => {
    setGames(gamesData[langId] ?? []);
    setQuiz(quizsData[langId] || []);
  }, [langId]);

  function checkLocalWinner(nextBoard: Cell[]) {
    const lines = [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8],
      [0, 3, 6],
      [1, 4, 7],
      [2, 5, 8],
      [0, 4, 8],
      [2, 4, 6],
    ];

    for (const [a, b, c] of lines) {
      if (
        nextBoard[a] &&
        nextBoard[a] === nextBoard[b] &&
        nextBoard[a] === nextBoard[c]
      ) {
        return nextBoard[a];
      }
    }

    return null;
  }

  function checkLocalDraw(nextBoard: Cell[]) {
    return !checkLocalWinner(nextBoard) && nextBoard.every((cell) => cell !== null);
  }

  async function resetTicTacToe(
    nextDifficulty = difficulty,
    nextStarter = startingPlayer,
    nextGameMode = gameMode
  ) {
    const emptyBoard = Array(9).fill(null);
    setBoard(emptyBoard);
    setWinner(null);
    setDraw(false);
    setCurrentPlayer("X");

    if (nextGameMode === "pvp") return;

    const first =
      nextStarter === "random"
        ? Math.random() < 0.5
          ? "player"
          : "ai"
        : nextStarter;

    if (first === "ai") {
      const aiMove = await api("/back/games/tic-tac-toe/ai-move", {
        method: "POST",
        body: JSON.stringify({
          board: emptyBoard,
          difficulty: nextDifficulty,
        }),
      });

      if (aiMove.data?.board) setBoard(aiMove.data.board);
    }
  }

  async function playMove(index: number) {
    if (board[index] || winner || draw) return;

    if (gameMode === "pvp") {
      const nextBoard = [...board];
      nextBoard[index] = currentPlayer;

      const nextWinner = checkLocalWinner(nextBoard);
      const nextDraw = checkLocalDraw(nextBoard);

      setBoard(nextBoard);
      setWinner(nextWinner);
      setDraw(nextDraw);

      if (!nextWinner && !nextDraw) {
        setCurrentPlayer(currentPlayer === "X" ? "O" : "X");
      }

      return;
    }

    const playerMove = await api("/back/games/tic-tac-toe/move", {
      method: "POST",
      body: JSON.stringify({ board, index, player: "X" }),
    });

    if (!playerMove.data) return;

    setBoard(playerMove.data.board);
    setWinner(playerMove.data.winner);
    setDraw(playerMove.data.draw);

    if (playerMove.data.winner || playerMove.data.draw) return;

    const aiMove = await api("/back/games/tic-tac-toe/ai-move", {
      method: "POST",
      body: JSON.stringify({
        board: playerMove.data.board,
        difficulty,
      }),
    });

    if (!aiMove.data) return;

    setBoard(aiMove.data.board);
    setWinner(aiMove.data.winner);
    setDraw(aiMove.data.draw);
  }

  async function loadQuiz() {
    const data = await api("/back/games/quiz");
    setQuizsData(data.data);
    setQuiz(data.data[langId] || []);
    setQuizIndex(0);
    setSelectedAnswer(null);
  }

  const chapters = useMemo(() => {
    return Array.from(new Set(quiz.map((q) => q.chapterId))).sort();
  }, [quiz]);

function normalizeLevel(level: string) {
  if (level === "facile") return "easy";
  if (level === "moyen") return "medium";
  if (level === "difficile") return "hard";

  if (level === "medio") return "medium";

  return level;
}

const filteredQuiz = useMemo(() => {
  return quiz.filter((q) => {
    const levelOk =
      levelFilter === "all" ||
      normalizeLevel(q.level) === normalizeLevel(levelFilter);

    const chapterOk =
      chapterFilter === "all" ||
      q.chapterId === chapterFilter;

    return levelOk && chapterOk;
  });
}, [quiz, levelFilter, chapterFilter]);

  const currentQuestion = filteredQuiz[quizIndex];

  function chooseQuizAnswer(answerIndex: number) {
    if (selectedAnswer === null) setSelectedAnswer(answerIndex);
  }

  function nextQuizQuestion() {
    setSelectedAnswer(null);
    setQuizIndex((prev) => (prev + 1 >= filteredQuiz.length ? 0 : prev + 1));
  }

  function updateLevelFilter(value: string) {
    setLevelFilter(value);
    setQuizIndex(0);
    setSelectedAnswer(null);
  }

  function updateChapterFilter(value: string) {
    setChapterFilter(value);
    setQuizIndex(0);
    setSelectedAnswer(null);
  }

  async function loadPromptJudge() {
    const data = await api("/back/games/prompt-judge");
    setPromptCard(data.data);
    setPromptResult("");
  }

  async function checkPromptJudge(answer: boolean) {
    if (!promptCard) return;

    const data = await api("/back/games/prompt-judge/check", {
      method: "POST",
      body: JSON.stringify({
        cardId: promptCard.id,
        userSaysGood: answer,
      }),
    });

    const result = data.data;
    const expected = result?.expectedAnswer;
    const isGood =
      expected === true || expected === "good" || expected === "true";
    const userWasRight = answer === isGood;
    if (user) {
      setUser({ ...user, gamesXP: userWasRight === true
          ? (user?.gamesXP) + 15
          : user.gamesXP > 5 ? (user?.gamesXP) - 5 : 1,
      });
    }
    await fetch('/back/update_gameXP', {
      method: "POST",
      headers: {
        "X-id": "front",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        earnXP: userWasRight ? 15 : -5,
      }),
    });
    setPromptResult(
      `${userWasRight ? `${t('games.prompts.bad_a')} ✅ ` : `${t('games.prompts.bad_a')} ❌ `}${
        result?.explanation || ""
      }`
    );
  }

  function selectGame(gameId: string) {
    setActiveGame(gameId);
    setSelectedAnswer(null);
    setPromptResult("");

    if (gameId === "tic-tac-toe") resetTicTacToe();
    if (gameId === "quiz") loadQuiz();
    if (gameId === "prompt-judge") loadPromptJudge();
  }

  useEffect(() => {
    loadGames();
  }, []);

  return (
    <main className="games-page">
      <section className="games-hero">
        <p className="games-kicker">{t("games.over_title")}</p>
        <h1>{t("games.title")}</h1>
      </section>

      <GamesHub
        games={games}
        activeGame={activeGame}
        onSelectGame={selectGame}
      />

      {activeGame === "tic-tac-toe" && (
        <TicTacToeGame
          board={board}
          winner={winner}
          draw={draw}
          difficulty={difficulty}
          startingPlayer={startingPlayer}
          gameMode={gameMode}
          currentPlayer={currentPlayer}
          onGameModeChange={(value) => {
            setGameMode(value);
            resetTicTacToe(difficulty, startingPlayer, value);
          }}
          onPlayMove={playMove}
          onRestart={() => resetTicTacToe()}
          onDifficultyChange={(value) => {
            setDifficulty(value);
            resetTicTacToe(value, startingPlayer, gameMode);
          }}
          onStartingPlayerChange={(value) => {
            setStartingPlayer(value);
            resetTicTacToe(difficulty, value, gameMode);
          }}
        />
      )}

      {activeGame === "quiz" && (
        <QuizGame
          quizIndex={quizIndex}
          filteredQuiz={filteredQuiz}
          currentQuestion={currentQuestion}
          selectedAnswer={selectedAnswer}
          levelFilter={levelFilter}
          chapterFilter={chapterFilter}
          chapters={chapters}
          onAnswer={chooseQuizAnswer}
          onNextQuestion={nextQuizQuestion}
          onLevelFilterChange={updateLevelFilter}
          onChapterFilterChange={updateChapterFilter}
        />
      )}

      {activeGame === "prompt-judge" && (
        <PromptJudgeGame
          promptCard={promptCard}
          promptResult={promptResult}
          onCheckPrompt={checkPromptJudge}
          onNextPrompt={loadPromptJudge}
        />
      )}

      {/* <Leaderboard leaderboard={leaderboard} /> */}
    </main>
  );
}

export default Games;