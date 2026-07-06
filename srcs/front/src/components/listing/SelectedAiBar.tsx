import { Plus, X } from "lucide-react";
import type { AITool } from "./types";
import AiLogo from "./AiLogo";

type SelectedAiBarProps = {
  selectedAis: AITool[];
  onRemove: (id: string) => void;
};

function SelectedAiBar({ selectedAis, onRemove }: SelectedAiBarProps) {
  const slots = Array.from({ length: 4 });

  return (
    <section className="selected-ai-bar">
      {slots.map((_, index) => {
        const ai = selectedAis[index];

        if (!ai) {
          return (
            <div key={index} className="selected-slot empty">
              <Plus size={18} />
            </div>
          );
        }

        return (
          <div key={ai.id} className="selected-slot">
            <div className="selected-slot-content">
            <div className="selected-slot-content">
              <AiLogo ai={ai} />
              {/* <span>{ai.name}</span> useless*/}
            </div>

              <span>{ai.name}</span>
            </div>

            <button
              type="button"
              className="selected-remove"
              onClick={() => onRemove(ai.id)}
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
    </section>
  );
}

export default SelectedAiBar;