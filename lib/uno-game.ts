import type {
  Card,
  CardColor,
  CardValue,
  GameAction,
  GameState,
  Player,
  MoveValidation,
} from "./uno-types";

const COLORS: CardColor[] = ["red", "yellow", "blue", "green"];
const VALUES: CardValue[] = [
  "0",
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "skip",
  "reverse",
  "draw2",
];
const WILD_VALUES: CardValue[] = ["wild", "draw4"];

export class UnoGame {
  private gameState: GameState;
  private startingHandSize = 7;

  constructor(players: Player[]) {
    this.gameState = {
      players,
      currentPlayerIndex: 0,
      deck: this.createDeck(),
      discardPile: [],
      gameStatus: "waiting",
      winner: null,
      direction: "clockwise",
      drawCount: 0,
      gameHistory: [],
      finishedPlayerIds: [],
    };
    this.initializeGame();
  }

  private createDeck(): Card[] {
    const deck: Card[] = [];
    let id = 0;

    // Number cards (0-9)
    COLORS.forEach((color) => {
      VALUES.slice(0, 10).forEach((value) => {
        deck.push({ id: `${id++}`, color, value });
        if (value !== "0") {
          deck.push({ id: `${id++}`, color, value });
        }
      });
    });

    // Action cards (skip, reverse, draw2)
    COLORS.forEach((color) => {
      ["skip", "reverse", "draw2"].forEach((value) => {
        deck.push({ id: `${id++}`, color, value: value as CardValue });
        deck.push({ id: `${id++}`, color, value: value as CardValue });
      });
    });

    // Wild and Draw 4
    for (let i = 0; i < 4; i++) {
      deck.push({ id: `${id++}`, color: "wild", value: "wild" });
      deck.push({ id: `${id++}`, color: "wild", value: "draw4" });
    }

    return this.shuffleDeck(deck);
  }

  private shuffleDeck(deck: Card[]): Card[] {
    const shuffled = [...deck];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  private initializeGame() {
    for (let i = 0; i < this.startingHandSize; i++) {
      this.gameState.players.forEach((player) => {
        player.hand.push(this.drawCard());
      });
    }

    let topCard = this.gameState.deck.pop()!;
    while (topCard.color === "wild") {
      this.gameState.deck.push(topCard);
      topCard = this.gameState.deck.pop()!;
    }

    this.gameState.discardPile.push(topCard);
    this.gameState.gameStatus = "playing";
  }

  private drawCard(): Card {
    if (this.gameState.deck.length === 0) {
      if (this.gameState.discardPile.length <= 1) {
        throw new Error("No cards left");
      }
      const lastCard = this.gameState.discardPile.pop()!;
      this.gameState.deck = this.shuffleDeck(this.gameState.discardPile);
      this.gameState.discardPile = [lastCard];
    }
    return this.gameState.deck.pop()!;
  }

  canPlayCard(card: Card, topCard: Card): boolean {
    if (card.color === "wild") return true;
    if (card.color === topCard.color) return true;
    if (card.value === topCard.value) return true;
    return false;
  }

  playCard(
    cardId: string,
    newColor?: CardColor,
    reason?: string,
  ): MoveValidation {
    const player = this.getCurrentPlayer();
    const cardIndex = player.hand.findIndex((c) => c.id === cardId);

    if (cardIndex === -1) {
      return { valid: false, reason: "Card not in hand" };
    }

    const card = player.hand[cardIndex];
    const topCard =
      this.gameState.discardPile[this.gameState.discardPile.length - 1];

    if (!this.canPlayCard(card, topCard)) {
      return { valid: false, reason: "Cannot play this card" };
    }

    if ((card.value === "wild" || card.value === "draw4") && !newColor) {
      return { valid: false, reason: "Must specify color for wild card" };
    }

    // Remove card from hand
    player.hand.splice(cardIndex, 1);

    // Handle wild color change
    if (card.value === "wild" || card.value === "draw4") {
      card.color = newColor!;
    }

    // Add to discard pile
    this.gameState.discardPile.push(card);

    // Record action
    const recordedAction: GameAction["action"] =
      card.value === "skip"
        ? "skip"
        : card.value === "reverse"
          ? "reverse"
          : card.value === "draw2"
            ? "draw2"
            : card.value === "draw4"
              ? "draw4"
              : card.value === "wild"
                ? "color-change"
                : "play";

    this.gameState.gameHistory.push({
      playerId: player.id,
      playerName: player.name,
      action: recordedAction,
      card,
      color: newColor,
      reason,
      timestamp: Date.now(),
    });

    // Handle card effects
    this.handleCardEffect(card);

    // Check for Uno
    if (player.hand.length === 1) {
      this.gameState.gameHistory.push({
        playerId: player.id,
        playerName: player.name,
        action: "uno",
        timestamp: Date.now(),
      });
    }

    // Check for player finishing (no cards left)
    if (player.hand.length === 0) {
      this.handlePlayerFinished(player);
      return { valid: true };
    }

    this.nextTurn();
    return { valid: true };
  }

  private handleCardEffect(card: Card) {
    switch (card.value) {
      case "skip":
        this.nextTurn();
        break;
      case "reverse":
        this.gameState.direction =
          this.gameState.direction === "clockwise"
            ? "counterclockwise"
            : "clockwise";
        if (this.gameState.players.length === 2) {
          this.nextTurn();
        }
        break;
      case "draw2":
        this.gameState.drawCount = 2;
        this.nextTurn();
        break;
      case "draw4":
        this.gameState.drawCount = 4;
        this.nextTurn();
        break;
    }
  }

  drawCards(count: number) {
    const player = this.getCurrentPlayer();
    for (let i = 0; i < count; i++) {
      player.hand.push(this.drawCard());
    }

    this.gameState.gameHistory.push({
      playerId: player.id,
      playerName: player.name,
      action: "draw",
      timestamp: Date.now(),
    });

    this.gameState.drawCount = 0;
    this.nextTurn();
  }

  private nextTurn() {
    const { players, finishedPlayerIds } = this.gameState;

    if (players.length === 0) return;

    let attempts = 0;
    const maxAttempts = players.length;

    do {
      if (this.gameState.direction === "clockwise") {
        this.gameState.currentPlayerIndex =
          (this.gameState.currentPlayerIndex + 1) % players.length;
      } else {
        this.gameState.currentPlayerIndex =
          (this.gameState.currentPlayerIndex - 1 + players.length) %
          players.length;
      }

      const candidate = players[this.gameState.currentPlayerIndex];
      if (!finishedPlayerIds.includes(candidate.id)) {
        break;
      }

      attempts++;
    } while (attempts < maxAttempts);
  }

  private handlePlayerFinished(player: Player) {
    // Record this player in the finishing order if not already present
    if (!this.gameState.finishedPlayerIds.includes(player.id)) {
      this.gameState.finishedPlayerIds.push(player.id);

      // First player to finish is the overall winner
      if (!this.gameState.winner) {
        this.gameState.winner = player;
      }
    }

    const activePlayers = this.gameState.players.filter(
      (p) => !this.gameState.finishedPlayerIds.includes(p.id),
    );

    // If one or zero active players remain, the game is over.
    if (activePlayers.length <= 1) {
      if (activePlayers.length === 1) {
        const lastPlayer = activePlayers[0];
        if (!this.gameState.finishedPlayerIds.includes(lastPlayer.id)) {
          this.gameState.finishedPlayerIds.push(lastPlayer.id);
        }
      }

      this.gameState.gameStatus = "finished";
      return;
    }

    // Otherwise, continue with the next active player.
    this.nextTurn();
  }

  getCurrentPlayer(): Player {
    return this.gameState.players[this.gameState.currentPlayerIndex];
  }

  getGameState(): GameState {
    // Return a cloned game state so consumers like React state see a new
    // reference whenever the game mutates internally. If we returned the
    // same object reference, setting it into React state would not trigger
    // re-renders or effects that depend on `gameState`.
    return {
      ...this.gameState,
      players: this.gameState.players.map((player) => ({
        ...player,
        hand: [...player.hand],
      })),
      deck: [...this.gameState.deck],
      discardPile: [...this.gameState.discardPile],
      gameHistory: [...this.gameState.gameHistory],
      finishedPlayerIds: [...this.gameState.finishedPlayerIds],
    };
  }

  getValidMoves(): Card[] {
    const player = this.getCurrentPlayer();
    const topCard =
      this.gameState.discardPile[this.gameState.discardPile.length - 1];
    return player.hand.filter((card) => this.canPlayCard(card, topCard));
  }
}
