/* btn de pagination */

import { ChevronLeft, ChevronRight } from "lucide-react";

/* props recues par la pagination */
type PaginationProps = {

  /* page actuelle */
  currentPage: number;

  /* nombre total de pages */
  totalPages: number;

  /* change la page */
  onPageChange: (page: number) => void;
};

/* composant pagination */
function Pagination({
  currentPage,
  totalPages,
  onPageChange
}: PaginationProps) {
  return (
    /* barre de pagination */
    <section className="pagination-bar flex items-center justify-center gap-3.5 mt-7">

      {/* bouton page precedente */}
      <button
        /* empeche de descendre sous 1 */
        onClick={() =>
          onPageChange(Math.max(1, currentPage - 1))
        }
        /* desactive sur la premiere page */
        disabled={currentPage === 1}
      >
        <ChevronLeft size={18} />
      </button>
      {/* affichage page actuelle */}
      <span>
        Page {currentPage} / {totalPages}
      </span>
      {/* bouton page suivante */}
      <button

        /* empeche de depasser le nb max de pages */
        onClick={() =>
          onPageChange(
            Math.min(totalPages, currentPage + 1)
          )
        }
        /* desactive sur la derniere page */
        disabled={currentPage === totalPages}
      >
        <ChevronRight size={18} />
      </button>
    </section>
  );
}

export default Pagination;