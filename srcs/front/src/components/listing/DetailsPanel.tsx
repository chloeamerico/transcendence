/* affiche le panneau latéral avec les détails complets d’une IA */

import { ArrowRight, X } from "lucide-react";
import type { AITool } from "./types";
import { getDomain } from "../../pages/listing/listing.utils";
import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react'

/* props recues par le panneau de details */
type DetailsPanelProps = {
  tool: AITool;
  onClose: () => void;
};

/* composant principal du panneau details */
function DetailsPanel({ tool, onClose }: DetailsPanelProps) {
  const [websiteUrl, setwebsiteUrl] = useState<string | null>(null)
  const [logoUrl, setLogoUrl] = useState<string | null>(null)
  
  /* recup le lien du site officiel et du logo*/
  useEffect(() => {
    const fetchUrl = async () => {
      const domain:string = await getDomain(tool);
      if (domain.length !== 0) {
        setwebsiteUrl("https://" + domain)
        setLogoUrl("https://www.google.com/s2/favicons?domain=" + domain + "&sz=128")
      }
      else {
        setwebsiteUrl(null)
        setLogoUrl(null)
      }
    }
    fetchUrl();
  }, [])

  const { t } = useTranslation()
  return (
    /* overlay sombre autour du panneau, clic dessus = fermeture */
    <section className="details-overlay" onClick={onClose}>
      {/* panneau details, stopPropagation evite de fermer quand on clique dedans */}
      <article
        className="details-panel"
        onClick={(event) => event.stopPropagation()}
      >
        {/* bouton pour fermer le panneau */}
        <button className="details-close" onClick={onClose}>
          <X size={18} />
        </button>

        {/* en-tete avec logo nom et provider */}
        <div className="details-main flex items-center gap-4 pr-[46px] mb-6">
          <div className="ai-logo detail-logo">
            {logoUrl ? (
              <img src={logoUrl} alt={`${tool.name} logo`} />
            ) : (
              tool.name.slice(0, 2)
            )}
          </div>

          {/* nom de l ia et entreprise */}
          <div>
            <h2>{tool.name}</h2>
            <p>{tool.provider}</p>
          </div>
        </div>

        {/* description complete de l ia */}
        <p className="details-long-description">{tool.longDescription}</p>

        {/* liste des points forts */}
        <div className="details-section">
          <h3>{t("listing.detail.Forces")}</h3>
          <ul>
            {tool.strengths.map((strength) => (
              <li key={strength}>{strength}</li>
            ))}
          </ul>
        </div>

        {/* liste des points faibles */}
        <div className="details-section">
          <h3>{t("listing.detail.Faiblesses")}</h3>
          <ul>
            {tool.weaknesses.map((weakness) => (
              <li key={weakness}>{weakness}</li>
            ))}
          </ul>
        </div>

        {/* cas d usage principaux */}
        <div className="details-section">
          <h3>{t("listing.detail.Utilisation")}</h3>
          <div className="details-tags flex flex-wrap gap-2">
            {tool.useCases.slice(0, 8).map((useCase) => (
              <span key={useCase}>{useCase}</span>
            ))}
          </div>
        </div>

        {/* types de contenus supportes texte image audio etc */}
        <div className="details-section">
          <h3>{t("listing.detail.Modalites")}</h3>
          <div className="details-tags flex flex-wrap gap-2">
            {tool.modalities.map((modality) => (
              <span key={modality}>{modality}</span>
            ))}
          </div>
        </div>

        {/* bouton vers le site officiel si le lien existe */}
        {websiteUrl && (
          <a
            className="website-button"
            href={websiteUrl}
            target="_blank"
            rel="noreferrer"
          >
            {t("listing.detail.go_to_site")}
            <ArrowRight size={16} />
          </a>
        )}
      </article>
    </section>
  );
}

export default DetailsPanel;