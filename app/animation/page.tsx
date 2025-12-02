"use client";

import { useMemo, useState } from "react";
import type { CardColor, GameState } from "@/lib/uno-types";
import { GameBoard } from "@/components/game-board";
import { Button } from "@/components/ui/button";

type DemoMode = "play" | "draw" | "skip" | "reverse";

const basePlayers = [
  { id: "1", name: "Red Bot", model: "red", isAI: true },
  { id: "2", name: "Yellow Bot", model: "yellow", isAI: true },
  { id: "3", name: "Blue Bot", model: "blue", isAI: true },
  { id: "4", name: "Green Bot", model: "green", isAI: true },
] as const;

const makeCard = (id: string, color: CardColor, value: any) => ({
  id,
  color,
  value,
});

function createBaseState(): GameState {
  return {
    players: basePlayers.map((p, index) => ({
      id: p.id,
      name: p.name,
      model: p.model,
      isAI: p.isAI,
      hand: [
        makeCard(`${p.id}-1`, "red", "3"),
        makeCard(`${p.id}-2`, "yellow", "7"),
        makeCard(`${p.id}-3`, "blue", "9"),
      ],
    })),
    currentPlayerIndex: 0,
    deck: [makeCard("d1", "green", "5"), makeCard("d2", "blue", "2")],
    discardPile: [makeCard("top", "red", "5")],
    gameStatus: "playing",
    winner: null,
    direction: "clockwise",
    drawCount: 0,
    gameHistory: [],
    finishedPlayerIds: [],
  };
}

function buildStateForMode(mode: DemoMode): GameState {
  const base = createBaseState();
  const now = Date.now();

  switch (mode) {
    case "play": {
      const card = makeCard("play-1", "yellow", "9");
      base.discardPile = [card];
      base.currentPlayerIndex = 1;
      base.gameHistory = [
        {
          playerId: base.players[1].id,
          playerName: base.players[1].name,
          action: "play",
          card,
          color: card.color,
          reason: "Regular play demo",
          timestamp: now,
        },
      ];
      return base;
    }
    case "draw": {
      const card = base.discardPile[0];
      base.currentPlayerIndex = 2;
      base.drawCount = 2;
      base.gameHistory = [
        {
          playerId: base.players[2].id,
          playerName: base.players[2].name,
          action: "draw",
          card,
          color: card.color,
          reason: "Draw animation demo",
          timestamp: now,
        },
      ];
      return base;
    }
    case "skip": {
      // Simulate: player 1 (index 0) just skipped player 2 (index 1),
      // so the current player is player 3 (index 2) after the skip.
      const card = makeCard("skip-1", "blue", "skip");
      base.discardPile = [card];
      base.currentPlayerIndex = 2;
      base.gameHistory = [
        {
          playerId: base.players[0].id,
          playerName: base.players[0].name,
          action: "skip",
          card,
          color: card.color,
          reason: "Skip animation demo",
          timestamp: now,
        },
      ];
      return base;
    }
    case "reverse": {
      const card = makeCard("rev-1", "green", "reverse");
      base.discardPile = [card];
      base.currentPlayerIndex = 1;
      base.direction = "counterclockwise";
      base.gameHistory = [
        {
          playerId: base.players[3].id,
          playerName: base.players[3].name,
          action: "reverse",
          card,
          color: card.color,
          reason: "Reverse animation demo",
          timestamp: now,
        },
      ];
      return base;
    }
    default:
      return base;
  }
}

export default function AnimationPage() {
  const [mode, setMode] = useState<DemoMode>("play");

  const previewState = useMemo(() => buildStateForMode(mode), [mode]);

  return (
    <div className="h-screen flex flex-col gap-4 p-4">
      <div className="flex flex-wrap gap-2 items-center justify-center">
        <Button
          size="sm"
          variant={mode === "play" ? "default" : "outline"}
          onClick={() => setMode("play")}
        >
          Test Play
        </Button>
        <Button
          size="sm"
          variant={mode === "draw" ? "default" : "outline"}
          onClick={() => setMode("draw")}
        >
          Test Draw
        </Button>
        <Button
          size="sm"
          variant={mode === "skip" ? "default" : "outline"}
          onClick={() => setMode("skip")}
        >
          Test Block / Skip
        </Button>
        <Button
          size="sm"
          variant={mode === "reverse" ? "default" : "outline"}
          onClick={() => setMode("reverse")}
        >
          Test Reverse
        </Button>
      </div>
      <div className="flex-1 min-h-0">
        {/* Key forces a fresh mount so animations re-trigger for each mode */}
        <GameBoard key={mode} initialGameState={previewState} />
      </div>
    </div>
  );
}
