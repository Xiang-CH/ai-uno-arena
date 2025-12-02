"use client";

import { useEffect, useMemo, useState } from "react";
import type { GameState, Player } from "@/lib/uno-types";
import { CardDisplay } from "./card-display";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Play, Pause, RotateCcw, RotateCw } from "lucide-react";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";

type AnimationKind = "play" | "draw" | "reverse" | "skip";

interface ActionAnimation {
  key: number;
  type: AnimationKind;
  label: string;
  playerName?: string;
  card?: GameState["discardPile"][number];
}

const getShortName = (name?: string) => name?.split(" ")[0] ?? "Player";

const buildAnimationFromHistory = (
  entry: GameState["gameHistory"][number] | undefined,
): ActionAnimation | null => {
  if (!entry) {
    return null;
  }

  switch (entry.action) {
    case "play":
      return {
        key: entry.timestamp,
        type: "play",
        label: `${getShortName(entry.playerName)} plays`,
        playerName: entry.playerName,
        card: entry.card,
      };
    case "draw":
      return {
        key: entry.timestamp,
        type: "draw",
        label: "Drawing cards",
        playerName: entry.playerName,
        card: entry.card,
      };
    case "reverse":
      return {
        key: entry.timestamp,
        type: "reverse",
        label: "Direction reversed",
        playerName: entry.playerName,
        card: entry.card,
      };
    default:
      return null;
  }
};

interface GameTableProps {
  gameState: GameState;
  currentPlayer: Player;
  topCard: GameState["discardPile"][number] | undefined;
  isStaticMode: boolean;
  isPlaying: boolean;
  onTogglePlaying: () => void;
  onReset: () => void;
}

export function GameTable({
  gameState,
  currentPlayer,
  topCard,
  isStaticMode,
  isPlaying,
  onTogglePlaying,
  onReset,
}: GameTableProps) {
  const historyMoves = useMemo(
    () => gameState.gameHistory.slice().reverse(),
    [gameState.gameHistory],
  );
  const [activeAnimation, setActiveAnimation] =
    useState<ActionAnimation | null>(null);
  const latestHistoryEntry =
    gameState.gameHistory[gameState.gameHistory.length - 1];

  useEffect(() => {
    const animation = buildAnimationFromHistory(latestHistoryEntry);
    if (!animation) {
      return;
    }

    const frame = requestAnimationFrame(() => {
      setActiveAnimation(animation);
    });
    const timeout = setTimeout(
      () => setActiveAnimation(null),
      animation.type === "play" ? 600 : 2500,
    );

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timeout);
    };
  }, [latestHistoryEntry]);

  const shouldAnimateCard =
    !!latestHistoryEntry?.card &&
    activeAnimation?.key === latestHistoryEntry.timestamp;
  const shouldAnimateDeck = activeAnimation?.type === "draw";
  const directionAnimationClass =
    activeAnimation?.type === "reverse" ? "reverse-spin-animation" : "";
  const overlay =
    activeAnimation && activeAnimation.type !== "play" ? activeAnimation : null;

  const feltColor = "var(--game-table-felt)";
  const colorVariableMap: Record<string, string> = {
    red: "var(--game-card-red)",
    yellow: "var(--game-card-yellow)",
    blue: "var(--game-card-blue)",
    green: "var(--game-card-green)",
    wild: "var(--game-card-black)",
  };

  const activeColor = (topCard && colorVariableMap[topCard.color]) ?? feltColor;

  return (
    <div
      className="rounded-2xl p-4 md:p-6 flex flex-col min-h-0 overflow-hidden mx-8 relative"
      style={{
        backgroundImage: `radial-gradient(circle at 20% 0%, ${activeColor} 0%, ${feltColor} 55%, ${feltColor} 100%)`,
        border: "3px solid var(--game-table-border)",
      }}
    >
      {/* Top section - current player and game status */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-primary animate-pulse" />
          <span className="font-semibold text-sm">{currentPlayer.name}</span>
          <Badge variant="secondary" className="text-xs">
            {currentPlayer.hand.length} cards
          </Badge>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="font-medium">Direction:</span>
          <div className={`inline-flex ${directionAnimationClass}`}>
            {gameState.direction === "clockwise" ? (
              <RotateCw className="inline-block w-4 h-4" />
            ) : (
              <RotateCcw className="inline-block w-4 h-4" />
            )}
          </div>
          {gameState.drawCount > 0 && (
            <Badge variant="destructive" className="text-xs">
              +{gameState.drawCount}
            </Badge>
          )}
        </div>
      </div>

      {/* Middle section - deck and discard pile */}
      <div className="relative h-full w-full flex flex-col justify-center items-center gap-4 min-h-6">
        <div className="text-sm text-muted-foreground">
          {historyMoves[0]?.action === "draw" ? (
            <div>{historyMoves[0]?.playerName} draws a card</div>
          ) : (
            <>
              <div>{historyMoves[0]?.playerName} played:</div>
              <div>{historyMoves[0]?.reason}</div>
            </>
          )}
        </div>
        <div className="flex items-start justify-center gap-8 md:gap-12">
          {/* Draw Pile */}
          <div
            className={`text-center ${
              shouldAnimateDeck ? "deck-draw-animation" : ""
            }`}
          >
            <CardDisplay faceDown={true} size="large" />
            <p className="text-[10px] text-muted-foreground mt-1 text-center">
              DECK{" "}
              <span className="text-xl md:text-3xl font-bold text-primary">
                {gameState.deck.length}
              </span>
            </p>
          </div>

          {/* Discard Pile */}
          <div className="relative text-center">
            {topCard && (
              <div
                className={
                  shouldAnimateCard
                    ? "card-play-animation inline-block"
                    : "inline-block"
                }
              >
                <CardDisplay card={topCard} size="large" />
              </div>
            )}
            {overlay && (
              <div
                className={`action-callout ${
                  overlay.type === "skip"
                    ? "action-callout-block"
                    : overlay.type === "draw"
                      ? "action-callout-draw"
                      : overlay.type === "reverse"
                        ? "action-callout-reverse"
                        : ""
                }`}
              >
                <span className="action-callout-title">{overlay.label}</span>
                {overlay.playerName && (
                  <span className="action-callout-subtitle">
                    {getShortName(overlay.playerName)}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom section - controls and history side by side */}
      <div className="flex gap-6 pt-4 border-t border-border/30">
        {/* Controls */}
        <div className="space-y-2">
          {!isStaticMode ? (
            <>
              <div className="flex gap-2">
                <Button size="sm" onClick={onTogglePlaying}>
                  {isPlaying ? (
                    <Pause className="w-4 h-4" />
                  ) : (
                    <Play className="w-4 h-4" />
                  )}
                </Button>
                <Button size="sm" variant="outline" onClick={onReset}>
                  <RotateCcw className="w-4 h-4" />
                </Button>
              </div>
              <div className="text-xs text-muted-foreground">
                <span>Moves: {gameState.gameHistory.length}</span>
              </div>
              {gameState.gameStatus === "finished" && (
                <Badge className="w-full justify-center">
                  {gameState.winner?.name} Wins!
                </Badge>
              )}
            </>
          ) : (
            <div className="text-xs text-muted-foreground">
              <span>Board Preview</span>
            </div>
          )}
        </div>

        {/* Mini History - Card Row */}
        <div className="flex flex-col gap-1 flex-1">
          {historyMoves.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              {isStaticMode ? "Static Mode" : "Starting..."}
            </p>
          ) : (
            <div className="flex flex-1 flex-col w-full max-w-full overflow-hidden">
              <div className="flex items-center gap-1">
                {historyMoves
                  .filter((move) => move.card)
                  .map((move, i) => (
                    <Tooltip key={i}>
                      <TooltipTrigger asChild>
                        <div className="shrink-0 opacity-70 hover:opacity-100 transition-opacity">
                          <CardDisplay card={move.card!} size="small" />
                        </div>
                      </TooltipTrigger>
                      <TooltipContent>
                        {move.playerName.split(" ")[0] +
                          (move.reason ? ` - ${move.reason}` : "")}
                      </TooltipContent>
                    </Tooltip>
                  ))}
              </div>
              <p className="text-[10px] text-muted-foreground mt-1">
                {gameState.discardPile.length} played
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
