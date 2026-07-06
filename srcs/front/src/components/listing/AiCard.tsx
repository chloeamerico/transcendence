/* affiche une carte individuelle d’outil IA */
import { ArrowRight, Check, Plus, Star } from "lucide-react";
import type { AITool } from "./types";
import { getAverageScore, getDomain, getPricingLabel } from "../../pages/listing/listing.utils";
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next';

/* outils a affcihe, selectionne ds la comparaison, details */
type AiCardProps = {
  tool: AITool;
  isSelected: boolean;
  onToggleSelected: (id: string) => void;
  onOpenDetails: (tool: AITool) => void;
};

function AiCard({ tool, isSelected, onToggleSelected, onOpenDetails }: AiCardProps) {
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const { t } = useTranslation()

  useEffect(() => {
    const fetchUrl = async () => {
      const domain:string = await getDomain(tool); 
      if (domain.length !== 0)
        setLogoUrl("https://www.google.com/s2/favicons?domain=" + domain + "&sz=128")
      else 
        setLogoUrl(null)
    }
    fetchUrl();
  }, [])

  return (
    <article className="ai-card">
      <div className="grid grid-cols-[58px_1fr_auto] items-center gap-3.5 mb-[18px]">
        <div className="ai-logo">
          {logoUrl ? (
            <img src={logoUrl} alt={`${tool.name} logo`} />
          ) : (
/* si logo pas trouve affiche les deux premieres lettres du site */
            tool.name.slice(0, 2)
          )}
        </div>

        <div className="ai-title">
          <h2>{tool.name}</h2>
          <p>{tool.provider}</p>
        </div>

        <button
          className={isSelected ? "add-button selected" : "add-button"}
          onClick={() => onToggleSelected(tool.id)}
        >
          {isSelected ? <Check size={15} /> : <Plus size={15} />}
          {isSelected ? "Added" : "Add"}
        </button>
      </div>

      <div className="pricing-row flex items-center gap-2 mb-4">
        <span>{getPricingLabel(tool)}</span>

        {tool.pricing.paid && tool.pricing.startingPriceUsdMonthly && (
          <span>${tool.pricing.startingPriceUsdMonthly}/mo</span>
        )}

        <div className="rating">
          <Star size={15} fill="currentColor" />
          {getAverageScore(tool)}
        </div>
      </div>

      <p className="ai-description">{tool.shortDescription}</p>

      <div className="tag-row flex flex-wrap gap-2 pb-[18px]">
        {tool.categories.slice(0, 3).map((cat) => (
          <span key={cat}>{cat}</span>
        ))}

        {tool.categories.length > 3 && (
          <span>+{tool.categories.length - 3}</span>
        )}
      </div>

      <button className="details-button" onClick={() => onOpenDetails(tool)}>
        {t("listing.detail.Details")}
        <ArrowRight size={16} />
      </button>
    </article>
  );
}

export default AiCard;
