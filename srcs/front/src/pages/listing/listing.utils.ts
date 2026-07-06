/* scores, logos, pricing, URLs */

import type { AITool } from "../../components/listing/types";

/* nombre d ias par page 3X6 */
export const TOOLS_PER_PAGE = 18;
//set pour avoir le domain d une ia
export async function getDomain(tool: AITool) {
  try {
    const res = await fetch('/back/ai_domain', {
      method: "GET",
      headers: {
        "X-id": "front",
        "data-type": "ai.domain",
        "slug": tool.slug
      }
    })
    if (!res.ok) throw new Error(`HTTP error: ${res.status}`);
    const data = await res.json() as { message:string; url:string; }
    return (data.url);
  }
  catch(e) {
    return ""
  }
}

/* moyenne des notes de 10 a 5 */
export function getAverageScore(ai: AITool) {
  const values = Object.values(ai.scores);
  const total = values.reduce((sum, value) => sum + value, 0);

  return Number((total / values.length / 2).toFixed(1));
}

/* Prix de l ia  */
export function getPricingLabel(ai: AITool) {
  if (ai.pricing.free && ai.pricing.paid)
    return "Freemium";

  if (ai.pricing.free)
    return "Free";

  return "Paid";
}


