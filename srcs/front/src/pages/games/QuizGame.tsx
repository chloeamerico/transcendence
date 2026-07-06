import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useUser } from "../../context/UserContext";

type Props = {
  quizIndex: number;
  filteredQuiz: any[];
  currentQuestion: any;
  selectedAnswer: number | null;
  levelFilter: string;
  chapterFilter: string;
  chapters: string[];
  onAnswer: (answerIndex: number) => void;
  onNextQuestion: () => void;
  onLevelFilterChange: (value: string) => void;
  onChapterFilterChange: (value: string) => void;
};

function QuizGame({
  quizIndex,
  filteredQuiz,
  currentQuestion,
  selectedAnswer,
  levelFilter,
  chapterFilter,
  chapters,
  onAnswer,
  onNextQuestion,
  onLevelFilterChange,
  onChapterFilterChange,
}: Props) {
  const { user, setUser } = useUser();
  const { t } = useTranslation();

  const correctAnswerIndex = currentQuestion
    ? currentQuestion.answers.findIndex(
        (answer: string) => answer === currentQuestion.correctAnswer
      )
    : -1;

  useEffect(() => {
    const fetchData = async () => {
      const isCorrect = selectedAnswer === correctAnswerIndex;

      if (user) {
        setUser({
          ...user,
          gamesXP: isCorrect
            ? (user?.gamesXP ?? 0) + 15
            : (user?.gamesXP ?? 0) > 5
            ? (user?.gamesXP ?? 0) - 5
            : 1,
        });
      }

      await fetch("/back/update_gameXP", {
        method: "POST",
        headers: {
          "X-id": "front",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          earnXP: isCorrect ? 15 : -5,
        }),
      });
    };

    if (selectedAnswer !== null && currentQuestion) fetchData();
  }, [selectedAnswer]);

  return (
    <section className="game-panel">
      <div className="game-panel-header">
        <div>
          <h2>AI Quiz</h2>
          <p>
            Question {filteredQuiz.length ? quizIndex + 1 : 0} /{" "}
            {filteredQuiz.length}
          </p>
        </div>

        <div className="quiz-filters">
          <select
            value={levelFilter}
            onChange={(e) => onLevelFilterChange(e.target.value)}
          >
            <option value="all">{t("games.quiz.levels.all")}</option>
            <option value="easy">{t("games.quiz.levels.Easy")}</option>
            <option value="medium">{t("games.quiz.levels.Medium")}</option>
            <option value="hard">{t("games.quiz.levels.Hard")}</option>
          </select>

          <select
            value={chapterFilter}
            onChange={(e) => onChapterFilterChange(e.target.value)}
          >
            <option value="all">{t("games.quiz.chapters")}</option>
            {chapters.map((chapter) => (
              <option key={chapter} value={chapter}>
                {chapter}
              </option>
            ))}
          </select>
        </div>
      </div>

      {!currentQuestion ? (
        <p>No question found.</p>
      ) : (
        <article className="quiz-one-card">
        <span className="quiz-level">
          {currentQuestion.level}
        </span>          
        <span className="quiz-chapter">{currentQuestion.chapterId}</span>

          <h3>{currentQuestion.question}</h3>

          <div className="answers-grid">
            {currentQuestion.answers.map((answer: string, index: number) => (
              <button
                key={index}
                disabled={selectedAnswer !== null}
                onClick={() => onAnswer(index)}
                className={
                  selectedAnswer === index
                    ? index === correctAnswerIndex
                      ? "correct"
                      : "wrong"
                    : selectedAnswer !== null && index === correctAnswerIndex
                    ? "correct"
                    : ""
                }
              >
                {answer}
              </button>
            ))}
          </div>

          {selectedAnswer !== null && (
            <div className="quiz-answer-box">
              <h3>
                {selectedAnswer === correctAnswerIndex
                  ? t("games.quiz.answer.Correct") + " ✅"
                  : t("games.quiz.answer.Wrong") + " ❌"}
              </h3>

              <p>
                <strong>{t("games.quiz.Answer")}:</strong>{" "}
                {currentQuestion.correctAnswer}
              </p>

              <p>{currentQuestion.explanation}</p>

              <button className="primary-btn" onClick={onNextQuestion}>
                {t("games.quiz.Next_question")}
              </button>
            </div>
          )}
        </article>
      )}
    </section>
  );
}

export default QuizGame;