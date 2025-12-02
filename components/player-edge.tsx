"use client";

import type { Player } from "@/lib/uno-types";
import { CardDisplay } from "./card-display";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface PlayerEdgeProps {
  player: Player;
  isActive: boolean;
  position: "top" | "bottom" | "left" | "right";
  /**
   * 1-based finishing placement for this player (1 = gold, 2 = silver, 3 = bronze, etc.)
   * Undefined while the player is still in the game.
   */
  placement?: number;
  /** Temporarily blocked by a skip card */
  isBlocked?: boolean;
}

export function PlayerEdge({
  player,
  isActive,
  position,
  placement,
  isBlocked,
}: PlayerEdgeProps) {
  const isVertical = position === "left" || position === "right";
  const displayCards = player.hand.slice(0, isVertical ? 10 : 10);
  const remainingCards = player.hand.length - displayCards.length;

  const placementLabel = (() => {
    if (!placement) return null;
    if (placement === 1) return "🥇 1st";
    if (placement === 2) return "🥈 2nd";
    if (placement === 3) return "🥉 3rd";
    return `${placement}th`;
  })();

  return (
    <div className="relative">
      <div
        className={cn(
          "rounded-xl p-2 transition-colors duration-300 overflow-hidden",
          "min-h-[92px] md:min-h-[110px]",
          isVertical
            ? "w-full min-w-[120px] md:min-w-[160px] md:py-4 md:px-2"
            : "w-full max-w-[520px] md:py-3 md:px-6",
          isActive
            ? "bg-primary/15 shadow-lg player-edge-active player-ring-glow"
            : "bg-card/60",
        )}
      >
        <div
          className={cn(
            "flex gap-2",
            isVertical ? "flex-col items-center" : "items-center",
            position === "top" && "flex-col",
            position === "bottom" && "flex-col-reverse",
          )}
        >
          {/* Player Info */}
          <div
            className={cn(
              "flex items-center gap-2",
              isVertical && "flex-col gap-1",
            )}
          >
            <p
              className={cn(
                "font-semibold truncate",
                isVertical ? "text-xs max-w-[155px] text-center" : "text-sm",
                isActive && "text-primary",
              )}
            >
              {player.name}
            </p>
            {placementLabel && (
              <Badge variant="outline" className="text-xl px-1.5 py-0">
                {placementLabel}
              </Badge>
            )}
            {player.hand.length > 0 && (
              <Badge
                variant={isActive ? "default" : "secondary"}
                className="text-[10px] px-1.5 py-0"
              >
                {player.hand.length}
              </Badge>
            )}
            {player.hand.length === 1 && (
              <Badge
                variant="destructive"
                className="text-[10px] px-1.5 py-0 animate-pulse"
              >
                UNO!
              </Badge>
            )}
          </div>

          {/* Cards Fan */}
          {isVertical ? (
            <div className="flex gap-1">
              {/* Two stacks for vertical edges */}
              {[0, 1].map((stackIndex) => {
                const stackCards = displayCards.filter(
                  (_, i) => i % 2 === stackIndex,
                );
                return (
                  <div key={stackIndex} className="flex flex-col -space-y-8">
                    {stackCards.map((card, index) => (
                      <div key={card.id} style={{ zIndex: index }}>
                        <span className="hidden md:block">
                          <CardDisplay card={card} size="medium" />
                        </span>
                        <span className="block md:hidden">
                          <CardDisplay card={card} size="small" />
                        </span>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex -space-x-5 min-h-[100px]">
              {displayCards.map((card, index) => (
                <div
                  key={card.id}
                  className="transition-transform"
                  style={{
                    zIndex: index,
                    transform: isActive
                      ? `rotate(${(index - displayCards.length / 2) * 4}deg)`
                      : "none",
                  }}
                >
                  <span className="hidden md:block">
                    <CardDisplay card={card} size="medium" />
                  </span>
                  <span className="block md:hidden">
                    <CardDisplay card={card} size="small" />
                  </span>
                </div>
              ))}
            </div>
          )}
          {remainingCards > 0 && (
            <div
              className={cn(
                "flex items-center justify-center bg-muted rounded text-[10px] text-muted-foreground font-medium",
                isVertical ? "w-full h-6 mt-1" : "w-8 h-12",
              )}
            >
              +{remainingCards}
            </div>
          )}
        </div>
        {isBlocked && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="player-blocked-overlay">
              <p className="player-blocked-title">BLOCKED</p>
              <p className="text-2xl">🚫</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
