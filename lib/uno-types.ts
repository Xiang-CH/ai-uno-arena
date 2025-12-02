export type CardColor = "red" | "yellow" | "blue" | "green" | "wild";
export type CardValue =
  | "0"
  | "1"
  | "2"
  | "3"
  | "4"
  | "5"
  | "6"
  | "7"
  | "8"
  | "9"
  | "skip"
  | "reverse"
  | "draw2"
  | "wild"
  | "draw4";

export interface Card {
  id: string;
  color: CardColor;
  value: CardValue;
}

export interface Player {
  id: string;
  name: string;
  hand: Card[];
  isAI: boolean;
  model: string;
}

export interface GameState {
  players: Player[];
  currentPlayerIndex: number;
  deck: Card[];
  discardPile: Card[];
  gameStatus: "waiting" | "playing" | "finished";
  winner: Player | null;
  direction: "clockwise" | "counterclockwise";
  drawCount: number;
  gameHistory: GameAction[];
  /**
   * Player IDs in the order they finished (emptied their hand).
   * Used to determine placements/medals.
   */
  finishedPlayerIds: string[];
}

export interface GameAction {
  playerId: string;
  playerName: string;
  action:
    | "play"
    | "draw"
    | "uno"
    | "skip"
    | "reverse"
    | "draw2"
    | "draw4"
    | "color-change";
  card?: Card;
  color?: CardColor;
  reason?: string;
  timestamp: number;
}

export interface MoveValidation {
  valid: boolean;
  reason?: string;
}
