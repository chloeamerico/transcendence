import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useUser } from "../../context/UserContext";

type Cell = "X" | "O" | null;
type Difficulty = "easy" | "medium" | "hard";
type StartingPlayer = "player" | "ai" | "random";
type GameMode = "ai" | "pvp";

type Props = {
  board: Cell[];
  winner: string | null;
  draw: boolean;
  difficulty: Difficulty;
  startingPlayer: StartingPlayer;
  gameMode: GameMode;
  currentPlayer: "X" | "O";
  onPlayMove: (index: number) => void;
  onRestart: () => void;
  onDifficultyChange: (value: Difficulty) => void;
  onStartingPlayerChange: (value: StartingPlayer) => void;
  onGameModeChange: (value: GameMode) => void;
};

function TicTacToeGame({
  board,
  winner,
  draw,
  difficulty,
  startingPlayer,
  gameMode,
  currentPlayer,
  onPlayMove,
  onRestart,
  onDifficultyChange,
  onStartingPlayerChange,
  onGameModeChange,
}: Props) {
  const { t } = useTranslation();
  const { user, setUser } = useUser();
  useEffect(() => {
    const fetchData = async () => {
      let buf = 1;

      if (difficulty === "medium")
        buf = 1.2;
      else if (difficulty === "hard")
        buf = 1.5;
      if (user) {
        setUser({ ...user, gamesXP: winner === 'X'
            ? (user?.gamesXP ?? 0) + 25*buf
            : user.gamesXP > 5*buf ? (user?.gamesXP ?? 0) - 5*buf : 1,
        });
      }
      const res = await fetch("/back/update_gameXP", {
        method: "POST",
        headers: {
          "X-id": "front",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          earnXP: winner === "X" ? 25 * buf : -5 * buf,
        }),
      });

      if (!res.ok)
        return;
    };

    if (gameMode === "ai" && winner && (winner === "X" || winner === "O"))
      fetchData();
  }, [winner, difficulty, gameMode]);

  return (
    <section className="game-panel">
      <div className="game-panel-header">
        <div>
          <h2>Tic Tac Toe</h2>
          <p>
            {gameMode === "ai"
              ? t("games.tic_tac.dire")
              : "Player X plays against Player O."}
          </p>
        </div>

        <div className="quiz-filters">
          <select
            className="difficulty-select"
            value={gameMode}
            onChange={(e) => onGameModeChange(e.target.value as GameMode)}
          >
            <option value="ai">Player vs AI</option>
            <option value="pvp">Player vs Player</option>
          </select>

          {gameMode === "ai" && (
            <>
              <select
                className="difficulty-select"
                value={difficulty}
                onChange={(e) =>
                  onDifficultyChange(e.target.value as Difficulty)
                }
              >
                <option value="easy">{t("games.tic_tac.lvl.easy")}</option>
                <option value="medium">{t("games.tic_tac.lvl.mid")}</option>
                <option value="hard">{t("games.tic_tac.lvl.hard")}</option>
              </select>

              <select
                className="difficulty-select"
                value={startingPlayer}
                onChange={(e) =>
                  onStartingPlayerChange(e.target.value as StartingPlayer)
                }
              >
                <option value="player">{t("games.tic_tac.start.you")}</option>
                <option value="ai">{t("games.tic_tac.start.ai")}</option>
                <option value="random">{t("games.tic_tac.start.ran")}</option>
              </select>
            </>
          )}
        </div>
      </div>

      <div className="ttt-board">
        {board.map((cell, index) => (
          <button
            key={index}
            onClick={() => onPlayMove(index)}
            disabled={!!cell || !!winner || draw}
          >
            {cell}
          </button>
        ))}
      </div>

      {!winner && !draw && (
        <p className="game-result">
          Current player: {currentPlayer}
        </p>
      )}

      {winner && (
        <p className="game-result">
          {t("games.tic_tac.end.win")}: {winner}
        </p>
      )}

      {draw && (
        <p className="game-result">
          {t("games.tic_tac.end.draw")}
        </p>
      )}

      <button className="primary-btn" onClick={onRestart}>
        {t("games.tic_tac.restart_btn")}
      </button>
    </section>
  );
}

export default TicTacToeGame;