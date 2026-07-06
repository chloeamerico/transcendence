import { useTranslation } from "react-i18next";

type Props = {
  promptCard: any;
  promptResult: string;
  onCheckPrompt: (answer: boolean) => void;
  onNextPrompt: () => void;
};

function PromptJudgeGame({
  promptCard,
  promptResult,
  onCheckPrompt,
  onNextPrompt,
}: Props) {
  const { t } = useTranslation();
  return (
    <section className="game-panel">
      <h2>{t('games.prompts.title')}</h2>

      {promptCard && (
        <article className="prompt-card">
          <p>{promptCard.prompt}</p>

          <div className="answers-grid">
            <button onClick={() => onCheckPrompt(true)}>{t('games.prompts.good')}</button>
            <button onClick={() => onCheckPrompt(false)}>{t('games.prompts.bad')}</button>
          </div>
        </article>
      )}

      {promptResult && <p className="game-result">{promptResult}</p>}

      <button className="primary-btn" onClick={onNextPrompt}>
        {t('games.prompts.next')}
      </button>
    </section>
  );
}

export default PromptJudgeGame;