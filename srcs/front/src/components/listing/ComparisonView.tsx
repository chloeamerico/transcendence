/* affiche toute la vue de comparaison entre IA */

import { ArrowLeft, X } from "lucide-react";
import type { AITool } from "./types";
import { getAverageScore, getPricingLabel } from "../../pages/listing/listing.utils";
import { useTranslation } from "react-i18next";
import AiLogo from "./AiLogo";

/* props recues par la page de comparaison */
type ComparisonViewProps = {
  selectedTools: AITool[];
  onBack: () => void;
  onClear: () => void;
  onRemove: (id: string) => void;
};

/* composant principal de comparaison */
function ComparisonView({
  selectedTools,
  onBack,
  onClear,
  onRemove,
}: ComparisonViewProps) {
  const { t } = useTranslation();

  return (
    <main className="listing-page">
      <section className="listing-header flex flex-col items-start gap-6 mb-7 md:flex-row md:items-end md:justify-between">
        <div>
          <h1>{t("comparaisonView.header.title")}</h1>
          <p>{t("comparaisonView.header.sub_title")}</p>
        </div>

        <div className="flex gap-3">
          <button className="back-button" onClick={onBack}>
            <ArrowLeft size={18} />
            {t("comparaisonView.bottons.goBack")}
          </button>

          <button className="clear-button" onClick={onClear}>
            {t("comparaisonView.bottons.free_all")}
          </button>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-[18px] mb-6 md:grid-cols-2 xl:grid-cols-4">
        {selectedTools.map((tool) => (
          <div className="selected-card" key={tool.id}>
            <div className="flex items-center justify-between mb-3.5">
              <AiLogo ai={tool} />

              <button
                className="remove-button"
                onClick={() => onRemove(tool.id)}
              >
                <X size={15} />
              </button>
            </div>

            <h3>{tool.name}</h3>
            <p>{tool.provider}</p>
          </div>
        ))}
      </section>

      <section className="comparison-table-wrapper">
        <table className="comparison-table">
          <tbody>
            <tr>
              <td>{t("comparaisonView.type_note.note_globale")}</td>
              {selectedTools.map((tool) => (
                <td key={tool.id}>⭐ {getAverageScore(tool)}</td>
              ))}
            </tr>

            <tr>
              <td>{t("comparaisonView.type_note.qualite_reponses")}</td>
              {selectedTools.map((tool) => (
                <td key={tool.id}>{tool.scores.quality}/10</td>
              ))}
            </tr>

            <tr>
              <td>{t("comparaisonView.type_note.rapidite")}</td>
              {selectedTools.map((tool) => (
                <td key={tool.id}>{tool.scores.speed}/10</td>
              ))}
            </tr>

            <tr>
              <td>{t("comparaisonView.type_note.facilite_utilisation")}</td>
              {selectedTools.map((tool) => (
                <td key={tool.id}>{tool.scores.easeOfUse}/10</td>
              ))}
            </tr>

            <tr>
              <td>{t("comparaisonView.type_note.qualite_prix")}</td>
              {selectedTools.map((tool) => (
                <td key={tool.id}>{tool.scores.priceValue}/10</td>
              ))}
            </tr>

            <tr>
              <td>{t("comparaisonView.type_note.adaptabilite")}</td>
              {selectedTools.map((tool) => (
                <td key={tool.id}>{tool.scores.versatility}/10</td>
              ))}
            </tr>

            <tr>
              <td>{t("comparaisonView.type_note.prix")}</td>
              {selectedTools.map((tool) => (
                <td key={tool.id}>{getPricingLabel(tool)}</td>
              ))}
            </tr>

            <tr>
              <td>Categories</td>
              {selectedTools.map((tool) => (
                <td key={tool.id}>
                  <div className="table-tags flex flex-wrap gap-2">
                    {tool.categories.slice(0, 3).map((cat) => (
                      <span key={cat}>{cat}</span>
                    ))}
                  </div>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </section>
    </main>
  );
}

export default ComparisonView;