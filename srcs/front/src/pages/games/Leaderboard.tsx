type Props = {
  leaderboard: any[];
};

function Leaderboard({ leaderboard }: Props) {
  return (
    <section className="leaderboard-card">
      <div>
        <h2>Leaderboard</h2>
        <p>Scores will appear here after played matches.</p>
      </div>

      {leaderboard.length === 0 ? (
        <div className="leaderboard-empty">
          <span>🏆</span>
          <p>No scores yet</p>
        </div>
      ) : (
        <ul>
          {leaderboard.map((player) => (
            <li key={player.player}>
              <span>{player.player}</span>
              <strong>{player.points} pts</strong>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default Leaderboard;