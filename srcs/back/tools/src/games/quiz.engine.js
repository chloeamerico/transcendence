// gere le quizz

const quiz = require("../content/quiz.v1.json");
const quizs = [require("../content/quiz.v1.fr.json"), require("../content/quiz.v1.en.json"), require("../content/quiz.v1.it.json")]

function getAllQuestions() {
  return quizs;
}

function getQuestionsByLevel(level) {
  return quiz.filter((q) => q.level === level);
}

function getQuestionsByChapter(chapterId) {
  return quiz.filter((q) => q.chapterId === chapterId);
}

function getQuestionById(id) {
  return quiz.find((q) => q.id === id) || null;
}

function checkAnswer(questionId, userAnswer) {
  const question = getQuestionById(questionId);

  if (!question) {
    return {
      ok: false,
      error: "Question not found"
    };
  }

  const isCorrect = question.correctAnswer === userAnswer;

  return {
    ok: true,
    questionId,
    isCorrect,
    correctAnswer: question.correctAnswer,
    explanation: question.explanation
  };
}

function computeQuizScore(answerPairs) {
  let correct = 0;

  for (const pair of answerPairs) {
    const result = checkAnswer(pair.questionId, pair.userAnswer);
    if (result.ok && result.isCorrect)
      correct++;
  }

  const total = answerPairs.length;
  const percentage = total === 0 ? 0 : (correct / total) * 100;

  return {
    total,
    correct,
    wrong: total - correct,
    percentage: Number(percentage.toFixed(2))
  };
}

module.exports = {
  getAllQuestions,
  getQuestionsByLevel,
  getQuestionsByChapter,
  getQuestionById,
  checkAnswer,
  computeQuizScore
};
