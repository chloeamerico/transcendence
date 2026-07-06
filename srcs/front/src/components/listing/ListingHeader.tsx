/* affiche le header principal et le bouton de comparaison */

import { ArrowRight } from "lucide-react";
import { useTranslation } from 'react-i18next';

/* props recues par le header */
type ListingHeaderProps = {
  /* nombre d ia selectionnees */
  selectedCount: number;
  /* ouvre la page de comparaison */
  onShowComparison: () => void;
};

/* composant header principal du listing */
function ListingHeader({
  selectedCount,
  onShowComparison
}: ListingHeaderProps) {
  const { t } = useTranslation()
  return (
    /* section du haut avec titre et bouton comparaison */
    <section className="listing-header flex flex-col items-start gap-6 mb-7 md:flex-row md:items-end md:justify-between">

      {/* texte principal */}
      <div>
        <h1>{t("listing.header.title")}</h1>
        {/* sous titre explicatif */}
        <p>{t("listing.header.sub_title")}</p>
      </div>

      {/* bouton vers la comparaison */}
      <button
        className="comparison-button"

        /* ouvre la page comparaison */
        onClick={onShowComparison}

        /* desactive si moins de 2 ia selectionnees */
        disabled={selectedCount < 2}
      >
        {/* affiche le nombre d ia choisies */}
        {t("listing.bottons.go_to")} ({selectedCount})

        {/* icone fleche */}
        <ArrowRight size={18} />
      </button>
    </section>
  );
}

export default ListingHeader;