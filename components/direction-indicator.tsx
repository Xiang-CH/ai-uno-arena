"use client";

import type { GameState } from "@/lib/uno-types";
import { CornerUpRight, CornerLeftDown } from "lucide-react";

type BoardCorner = "top-left" | "top-right" | "bottom-left" | "bottom-right";

interface CornerDirectionIndicatorProps {
  direction: GameState["direction"];
  corner: BoardCorner;
}

export function CornerDirectionIndicator({
  direction,
  corner,
}: CornerDirectionIndicatorProps) {
  const cornerRotation: Record<BoardCorner, number> = {
    "top-left": 0,
    "top-right": 90,
    "bottom-right": 180,
    "bottom-left": 270,
  };

  return (
    <div className="flex items-center justify-center pointer-events-none w-full h-full animate-all duration-300 ease-in-out">
      {direction === "clockwise" ? (
        <CornerUpRight
          size={64}
          style={{ transform: `rotate(${cornerRotation[corner]}deg)` }}
          color="#555"
        />
      ) : (
        <CornerLeftDown
          size={64}
          style={{ transform: `rotate(${cornerRotation[corner]}deg)` }}
          color="#555"
        />
      )}
    </div>
  );
}
