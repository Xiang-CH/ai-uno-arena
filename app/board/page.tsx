import type { GameState, Player, Card } from "@/lib/uno-types";
import { GameBoard } from "@/components/game-board";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Game Board | AI Uno Arena",
  description: "A list of all possible Uno card types rendered below.",
};

// Mock data for display purposes
function createMockCard(
  id: string,
  color: Card["color"],
  value: Card["value"],
): Card {
  return { id, color, value };
}

const mockPlayers: Player[] = [
  {
    id: "1",
    name: "GPT-4o",
    hand: [
      createMockCard("1-1", "red", "7"),
      createMockCard("1-2", "blue", "3"),
      createMockCard("1-3", "green", "skip"),
      createMockCard("1-4", "yellow", "2"),
      createMockCard("1-5", "red", "draw2"),
    ],
    isAI: true,
    model: "gpt-4o",
  },
  {
    id: "2",
    name: "Claude 3.5 Sonnet",
    hand: [
      createMockCard("2-1", "blue", "9"),
      createMockCard("2-2", "green", "1"),
      createMockCard("2-3", "wild", "wild"),
      createMockCard("2-4", "yellow", "reverse"),
    ],
    isAI: true,
    model: "claude-3-5-sonnet",
  },
  {
    id: "3",
    name: "Gemini Pro",
    hand: [
      createMockCard("3-1", "yellow", "5"),
      createMockCard("3-2", "red", "0"),
      createMockCard("3-3", "blue", "draw2"),
      createMockCard("3-4", "green", "8"),
      createMockCard("3-5", "wild", "draw4"),
      createMockCard("3-6", "red", "4"),
    ],
    isAI: true,
    model: "gemini-pro",
  },
  {
    id: "4",
    name: "Llama 3",
    hand: [
      createMockCard("4-1", "green", "6"),
      createMockCard("4-2", "blue", "skip"),
      createMockCard("4-3", "yellow", "1"),
    ],
    isAI: true,
    model: "llama-3",
  },
];

const mockGameState: GameState = {
  players: mockPlayers,
  currentPlayerIndex: 0,
  deck: Array(45).fill(null),
  discardPile: [createMockCard("discard-1", "red", "5")],
  gameStatus: "playing",
  winner: null,
  direction: "clockwise",
  drawCount: 0,
  gameHistory: [],
  finishedPlayerIds: [],
};

export default function BoardPage() {
  return <GameBoard initialGameState={mockGameState} />;
}
