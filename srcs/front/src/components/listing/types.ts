/* Structure de chaque ia liee a la dataset */
export type AITool = {
  id: string;
  name: string;
  slug: string;
  provider: string;

  shortDescription: string;
  longDescription: string;

  categories: string[];
  tags: string[];

  strengths: string[];
  weaknesses: string[];

  modalities: string[];
  useCases: string[];

  pricing: {
    free: boolean;
    paid: boolean;
    startingPriceUsdMonthly: number | null;
  };

  difficulty?: "beginner" | "intermediate" | "advanced";

  scores: {
    quality: number;
    speed: number;
    easeOfUse: number;
    priceValue: number;
    versatility: number;
  };

  lastUpdated?: string;
};

