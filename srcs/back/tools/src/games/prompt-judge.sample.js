const {
  getAllPromptJudgeCards,
  publicCard,
  judgePrompt,
  createPromptJudgeSession,
  applyPromptJudgeAnswer,
  getPromptJudgeSummary
} = require("./prompt-judge.logic");

function runPromptJudgeSample() {
  let session = createPromptJudgeSession("laurent");

  const cards = getAllPromptJudgeCards().slice(0, 4);

  const simulatedAnswers = [
    { cardId: cards[0].id, userSaysGood: false, selectedReason: "too-vague" },
    { cardId: cards[1].id, userSaysGood: true, selectedReason: null },
    { cardId: cards[2].id, userSaysGood: false, selectedReason: "missing-context" },
    { cardId: cards[3].id, userSaysGood: true, selectedReason: null }
  ];

  const results = [];

  for (const answer of simulatedAnswers) {
    const result = judgePrompt(
      answer.cardId,
      answer.userSaysGood,
      answer.selectedReason
    );

    session = applyPromptJudgeAnswer(session, result);

    results.push({
      card: publicCard(
        cards.find((card) => card.id === answer.cardId)
      ),
      result
    });
  }

  return {
    results,
    summary: getPromptJudgeSummary(session)
  };
}

module.exports = {
  runPromptJudgeSample
};
