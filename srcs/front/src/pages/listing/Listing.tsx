/* gère toute la logique globale de la page */

import { useMemo, useState } from "react";
// import aiDataset from "../../data/ai.dataset.v2.fr.json";
import type { AITool } from "../../components/listing/types";
import { getAverageScore, TOOLS_PER_PAGE } from "./listing.utils";
import AiCard from "../../components/listing/AiCard";
import ComparisonView from "../../components/listing/ComparisonView";
import DetailsPanel from "../../components/listing/DetailsPanel";
import ListingFilters from "../../components/listing/ListingFilters";
import ListingHeader from "../../components/listing/ListingHeader";
import Pagination from "../../components/listing/Pagination";
import SelectedAiBar from "../../components/listing/SelectedAiBar";
import "./listing.css";
import {useEffect} from 'react'
import { useApp } from "../../context/AppProvider";

function Listing() {
  // const tools = aiDataset as AITool[];
  const [tools, setTools] = useState<AITool[]>([])
  const [detailTool, setDetailTool] = useState<AITool | null>(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [pricing, setPricing] = useState("all");
  const [sort, setSort] = useState("top-rated");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showComparison, setShowComparison] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const { langId, aiDataset} = useApp();

  useEffect(() => {
    if (aiDataset) {
      setTools(aiDataset[langId] ?? [])
    }
  }, [langId, aiDataset])

  // useEffect(() => {
  //   const fetchData = async () => {
  //     const res = await fetch('/back/ai_tool', {
  //       method: "GET",
  //       headers: {
  //         "X-id": "front",
  //         "data-type": "ai.dataset.fr",
  //       }
  //     })
  //     if (!res.ok) return;
  //     const content = await res.json() as { message:string; data:AITool[] }
  //     // return (data.tool);
  //     if (content && content.data)
  //       setTools(content.data);
  //   }
  //   fetchData()
  // }, [])

  const categories = useMemo(() => {
    const allCategories = tools.flatMap((tool) => tool.categories);

    return Array.from(new Set(allCategories)).sort((a, b) =>
      a.localeCompare(b, "fr", { sensitivity: "base" })
    );
  }, [tools]);

  const filteredTools = useMemo(() => {
    let result = [...tools];

    if (search.trim()) {
      const cleanSearch = search.toLowerCase();

      result = result.filter((tool) =>
        tool.name.toLowerCase().includes(cleanSearch) ||
        tool.provider.toLowerCase().includes(cleanSearch) ||
        tool.shortDescription.toLowerCase().includes(cleanSearch) ||
        tool.categories.some((cat) =>
          cat.toLowerCase().includes(cleanSearch)
        ) ||
        tool.tags.some((tag) =>
          tag.toLowerCase().includes(cleanSearch)
        )
      );
    }

    if (category !== "all")
      result = result.filter((tool) => tool.categories.includes(category));

    if (pricing === "free")
      result = result.filter((tool) => tool.pricing.free);

    if (pricing === "paid")
      result = result.filter((tool) => tool.pricing.paid);

    if (sort === "top-rated")
      result.sort((a, b) => getAverageScore(b) - getAverageScore(a));

    if (sort === "name")
      result.sort((a, b) =>
        a.name.localeCompare(b.name, "fr", { sensitivity: "base" })
      );

    return result;
  }, [tools, search, category, pricing, sort]);

  const totalPages = Math.ceil(filteredTools.length / TOOLS_PER_PAGE);

  const visibleTools = filteredTools.slice(
    (currentPage - 1) * TOOLS_PER_PAGE,
    currentPage * TOOLS_PER_PAGE
  );

  const selectedTools = tools.filter((tool) => selectedIds.includes(tool.id));

  function toggleSelected(id: string) {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((selectedId) => selectedId !== id));
      return;
    }

    if (selectedIds.length >= 4)
      return;

    setSelectedIds([...selectedIds, id]);
  }

function removeSelectedAi(id: string) {
  setSelectedIds((prev) => {
    const next = prev.filter((selectedId) => selectedId !== id);

    if (next.length === 0) {
      setShowComparison(false);
    }

    return next;
  });
}

  function updateFilter(setter: (value: string) => void, value: string) {
    setter(value);
    setCurrentPage(1);
  }

  function clearSelection() {
    setSelectedIds([]);
    setShowComparison(false);
  }

  if (showComparison) {
    return (
      <ComparisonView
        selectedTools={selectedTools}
        onBack={() => setShowComparison(false)}
        onClear={clearSelection}
        onRemove={removeSelectedAi}
      />
    );
  }

  return (
    <main className="listing-page">
      <ListingHeader
        selectedCount={selectedIds.length}
        onShowComparison={() => setShowComparison(true)}
      />

      <ListingFilters
        categories={categories}
        category={category}
        pricing={pricing}
        sort={sort}
        search={search}
        onCategoryChange={(value) => updateFilter(setCategory, value)}
        onPricingChange={(value) => updateFilter(setPricing, value)}
        onSortChange={(value) => updateFilter(setSort, value)}
        onSearchChange={(value) => updateFilter(setSearch, value)}
      />
      <SelectedAiBar
        selectedAis={selectedTools}
        onRemove={removeSelectedAi}
      />

      <section className="grid grid-cols-1 gap-[18px] md:grid-cols-2 xl:grid-cols-3">
        {visibleTools.map((tool) => (
          <AiCard
            key={tool.id}
            tool={tool}
            isSelected={selectedIds.includes(tool.id)}
            onToggleSelected={toggleSelected}
            onOpenDetails={setDetailTool}
          />
        ))}
      </section>

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />

      {detailTool && (
        <DetailsPanel
          tool={detailTool}
          onClose={() => setDetailTool(null)}
        />
      )}
    </main>
  );
}

export default Listing;