type Game = {
  id: string;
  name: string;
  description: string;
};

type Props = {
  games: Game[];
  activeGame: string | null;
  onSelectGame: (gameId: string) => void;
};

function gameIcon(id: string) {
  if (id === "tic-tac-toe") return "🎯";
  if (id === "quiz") return "🧠";
  if (id === "prompt-judge") return "✨";
  return "🎮";
}

function GamesHub({ games, activeGame, onSelectGame }: Props) {
  return (
    <section
      className={`games-selector ${!activeGame ? "games-selector-home" : ""}`}
    >
      {games.map((game) => (
        <button
          key={game.id}
          className={activeGame === game.id ? "selected-game" : ""}
          onClick={() => onSelectGame(game.id)}
        >
          <div className="game-icon">{gameIcon(game.id)}</div>

          <div>
            <span>{game.name}</span>
            <small>{game.description}</small>
          </div>
        </button>
      ))}
    </section>
  );
}

export default GamesHub;