"use client";

import { useState } from "react";
import type { AIModel } from "@/lib/ai-models";
import { AI_MODELS, getProviderFromId } from "@/lib/ai-models";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check } from "lucide-react";

interface ModelSelectorProps {
  onConfirm: (selectedModels: AIModel[]) => void;
}

export function ModelSelector({ onConfirm }: ModelSelectorProps) {
  const [selected, setSelected] = useState<string[]>([]);

  const toggleModel = (modelId: string) => {
    setSelected((prev) => {
      if (prev.includes(modelId)) {
        return prev.filter((id) => id !== modelId);
      } else if (prev.length < 4) {
        return [...prev, modelId];
      }
      return prev;
    });
  };

  const handleConfirm = () => {
    if (selected.length === 4) {
      const selectedModels = selected
        .map((id) => AI_MODELS.find((m) => m.id === id)!)
        .filter(Boolean);
      onConfirm(selectedModels);
    }
  };

  return (
    <div className="h-screen flex items-center justify-center p-4 md:p-6">
      <div className="w-full max-w-2xl space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl md:text-5xl font-bold text-primary tracking-tight">
            AI Uno Arena
          </h1>
          <p className="text-muted-foreground">Select 4 AI models to compete</p>
          <Badge variant="outline" className="text-sm">
            {selected.length} / 4 selected
          </Badge>
        </div>

        {/* Models Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {AI_MODELS.map((model) => {
            const isSelected = selected.includes(model.id);
            const isDisabled = selected.length === 4 && !isSelected;

            return (
              <Card
                key={model.id}
                className={`p-3 cursor-pointer transition-all ${
                  isSelected
                    ? "ring-2 ring-primary bg-primary/10"
                    : isDisabled
                      ? "opacity-40 cursor-not-allowed"
                      : "hover:bg-muted/50"
                }`}
                onClick={() => !isDisabled && toggleModel(model.id)}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-sm truncate">
                      {model.name}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      {getProviderFromId(model.id)}
                    </p>
                  </div>
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                      isSelected
                        ? "border-primary bg-primary"
                        : "border-muted-foreground"
                    }`}
                  >
                    {isSelected && (
                      <Check className="w-3 h-3 text-primary-foreground" />
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Confirm Button */}
        <div className="flex justify-center pt-2">
          <Button
            onClick={handleConfirm}
            disabled={selected.length !== 4}
            size="lg"
            className="px-8"
          >
            Start Battle
          </Button>
        </div>
      </div>
    </div>
  );
}
