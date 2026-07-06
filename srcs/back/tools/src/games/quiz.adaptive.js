const questions = require("../content/quiz.v1.json");

function createUserProfile() {
  return {
    level: "easy",
    correctAnswers: 0,
    wrongAnswers: 0,
    streak: 0,
    history: []
  };
}

function getNextLevel(level, performance) {
  if (
    level === "easy" &&
    performance >= 80
  ) {
    return "medium";
  }

  if (
    level === "medium" &&
    performance >= 80
  ) {
    return "hard";
  }

  if (
    level === "hard" &&
    performance < 50
  ) {
    return "medium";
  }

  if (
    level === "medium" &&
    performance < 50
  ) {
    return "easy";
  }

  return level;
}

function getQuestionsByLevel(level) {
  return questions.filter(
    (q) => q.level === level
  );
}

function pickRandomQuestion(pool, history) {
  const unseen = pool.filter(
    (q) => !history.includes(q.id)
  );

  const list =
    unseen.length > 0
      ? unseen
      : pool;

  return list[
    Math.floor(Math.random() * list.length)
  ];
}

function getNextQuestion(userProfile) {
  const pool =
    getQuestionsByLevel(
      userProfile.level
    );

  return pickRandomQuestion(
    pool,
    userProfile.history
  );
}

function updateUserProfile(
  user,
  questionId,
  isCorrect
) {
  const next = {
    ...user
  };

  next.history.push(questionId);

  if (isCorrect) {
    next.correctAnswers += 1;
    next.streak += 1;
  } else {
    next.wrongAnswers += 1;
    next.streak = 0;
  }

  const total =
    next.correctAnswers +
    next.wrongAnswers;

  const performance =
    total === 0
      ? 0
      : (
          next.correctAnswers /
          total
        ) * 100;

  next.level = getNextLevel(
    next.level,
    performance
  );

  return next;
}

function getProgress(user) {
  const total =
    user.correctAnswers +
    user.wrongAnswers;

  return {
    level: user.level,
    totalQuestions: total,
    correct: user.correctAnswers,
    wrong: user.wrongAnswers,
    accuracy:
      total === 0
        ? 0
        : Number(
            (
              user.correctAnswers /
              total *
              100
            ).toFixed(2)
          ),
    streak: user.streak
  };
}

module.exports = {
  createUserProfile,
  getNextQuestion,
  updateUserProfile,
  getProgress
};
