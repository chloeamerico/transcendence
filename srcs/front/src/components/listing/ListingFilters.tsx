/* affiche les filtres, le tri et la recherche */

import { Search } from "lucide-react";
import { useTranslation } from 'react-i18next';

/* props recues par les filtres */
type ListingFiltersProps = {
  categories: string[];
  category: string;
  pricing: string;
  sort: string;
  search: string;

  /* fonctions pour modifier les filtres */
  onCategoryChange: (value: string) => void;
  onPricingChange: (value: string) => void;
  onSortChange: (value: string) => void;
  onSearchChange: (value: string) => void;
};

/* composant des filtres de la page listing */
function ListingFilters({
  categories,
  category,
  pricing,
  sort,
  search,
  onCategoryChange,
  onPricingChange,
  onSortChange,
  onSearchChange
}: ListingFiltersProps) {
  const { t } = useTranslation()
  return (
    /* grille responsive contenant filtres et recherche */
    <section className="listing-filters grid grid-cols-1 gap-4 mb-[26px] md:grid-cols-2 xl:grid-cols-[1.2fr_1fr_0.8fr_1.4fr]">

      {/* filtre des categories */}
      <select
        value={category}
        onChange={(event) => onCategoryChange(event.target.value)}
      >
        <option value="all">{t("listing.bottons.categories")}</option>

        {/* boucle sur toutes les categories */}
        {[...categories]
          .sort((a, b) => a.localeCompare(b, "fr", { sensitivity: "base" }))
          .map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
        ))}
      </select>

      {/* tri des IA */}
      <select
        value={sort}
        onChange={(event) => onSortChange(event.target.value)}
      >
        <option value="top-rated">{t("listing.bottons.tri_0")}</option>
        <option value="name">{t("listing.bottons.tri_1")}</option>
      </select>

      {/* filtre du prix */}
      <select
        value={pricing}
        onChange={(event) => onPricingChange(event.target.value)}
      >
        <option value="all">{t("listing.bottons.Prix")}</option>
        <option value="free">{t("listing.bottons.Gratuit")}</option>
        <option value="paid">{t("listing.bottons.Payant")}</option>
      </select>

      {/* barre de recherche */}
      <div className="search-box flex items-center gap-2.5">

        {/* icone loupe */}
        <Search size={18} />

        {/* champ texte de recherche */}
        <input
          value={search}

          /* update la recherche a chaque frappe */
          onChange={(event) => onSearchChange(event.target.value)}

          placeholder={t("listing.search")}
        />
      </div>
    </section>
  );
}

export default ListingFilters;