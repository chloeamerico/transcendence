import { useEffect, useState } from "react";
import type { AITool } from "./types";
import { getDomain } from "../../pages/listing/listing.utils";

type AiLogoProps = {
  ai: AITool;
};

function AiLogo({ ai }: AiLogoProps) {
  const [logoUrl, setLogoUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadLogo() {
      const domain = await getDomain(ai);

      if (cancelled) return;

      if (domain.length !== 0) {
        setLogoUrl(
          `https://www.google.com/s2/favicons?domain=${domain}&sz=128`
        );
      } else {
        setLogoUrl(null);
      }
    }

    loadLogo();

    return () => {
      cancelled = true;
    };
  }, [ai.id]);

  return (
    <div className="ai-logo">
      {logoUrl ? (
        <img src={logoUrl} alt={`${ai.name} logo`} />
      ) : (
        <span>{ai.name.slice(0, 2).toUpperCase()}</span>
      )}
    </div>
  );
}

export default AiLogo;