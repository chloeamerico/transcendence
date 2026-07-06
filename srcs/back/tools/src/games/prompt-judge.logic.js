const {
  promptJudgeDataset
} = require("./prompt-judge.dataset");

function getAllPromptJudgeCards() {
  return promptJudgeDataset;
}

function getPromptJudgeCardById(id) {
  return promptJudgeDataset.find((card) => card.id === id) || null;
}

function getRandomPromptJudgeCard() {
  const index = Math.floor(Math.random() * promptJudgeDataset.length);
  return promptJudgeDataset[index];
}

function publicCard(card) {
  if (!card)
    return null;

  return {
    id: card.id,
    prompt: card.prompt,
    reasonOptions: card.isGood ? [] : card.reasonOptions
  };
}

function judgePrompt(cardId, userSaysGood, selectedReason = null) {
  const card = getPromptJudgeCardById(cardId);

  if (!card) {
    return {
      ok: false,
      error: "Prompt card not found"
    };
  }

  if (card.isGood) {
    return judgeGoodPrompt(card, userSaysGood);
  }

  return judgeBadPrompt(card, userSaysGood, selectedReason);
}

function judgeGoodPrompt(card, userSaysGood) {
  const isCorrect = userSaysGood === true;

  return {
    ok: true,
    cardId: card.id,
    isCorrect,
    expectedAnswer: "good",
    userAnswer: userSaysGood ? "good" : "bad",
    reasonRequired: false,
    explanation: card.explanation,
    improvedPrompt: card.improvedPrompt,
    scoreDelta: isCorrect ? 10 : 0
  };
}

function judgeBadPrompt(card, userSaysGood, selectedReason) {
  if (userSaysGood === true) {
    return {
      ok: true,
      cardId: card.id,
      isCorrect: false,
      expectedAnswer: "bad",
      userAnswer: "good",
      reasonRequired: false,
      correctReason: card.reason,
      explanation: card.explanation,
      improvedPrompt: card.improvedPrompt,
      scoreDelta: 0
    };
  }

  const reasonIsCorrect = selectedReason === card.reason;

  return {
    ok: true,
    cardId: card.id,
    isCorrect: reasonIsCorrect,
    expectedAnswer: "bad",
    userAnswer: "bad",
    reasonRequired: true,
    selectedReason,
    correctReason: card.reason,
    explanation: card.explanation,
    improvedPrompt: card.improvedPrompt,
    scoreDelta: reasonIsCorrect ? 15 : 5
  };
}

function createPromptJudgeSession(player = "guest") {
  return {
    player,
    score: 0,
    totalAnswered: 0,
    correctAnswers: 0,
    wrongAnswers: 0,
    history: []
  };
}

function applyPromptJudgeAnswer(session, result) {
  if (!result || result.ok === false)
    return session;

  const updatedSession = {
    ...session,
    score: session.score + result.scoreDelta,
    totalAnswered: session.totalAnswered + 1,
    correctAnswers: session.correctAnswers + (result.isCorrect ? 1 : 0),
    wrongAnswers: session.wrongAnswers + (result.isCorrect ? 0 : 1),
    history: session.history.concat({
      cardId: result.cardId,
      isCorrect: result.isCorrect,
      scoreDelta: result.scoreDelta
    })
  };

  return {
    ...updatedSession,
    accuracy: computePromptJudgeAccuracy(updatedSession)
  };
}

function computePromptJudgeAccuracy(session) {
  if (!session.totalAnswered)
    return 0;

  return Number(
    ((session.correctAnswers / session.totalAnswered) * 100).toFixed(2)
  );
}

function getPromptJudgeSummary(session) {
  return {
    player: session.player,
    score: session.score,
    totalAnswered: session.totalAnswered,
    correctAnswers: session.correctAnswers,
    wrongAnswers: session.wrongAnswers,
    accuracy: computePromptJudgeAccuracy(session)
  };
}

module.exports = {
  getAllPromptJudgeCards,
  getPromptJudgeCardById,
  getRandomPromptJudgeCard,
  publicCard,
  judgePrompt,
  createPromptJudgeSession,
  applyPromptJudgeAnswer,
  computePromptJudgeAccuracy,
  getPromptJudgeSummary
};
